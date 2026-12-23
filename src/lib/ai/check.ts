// Checks code written with Opal against what the components really accept.
// The code is only parsed: it is never run, stored or sent anywhere.
import { parse } from "@babel/parser";
import { distance } from "./content";
import { rules } from "./generated";
import type { PropRule } from "./types";

export const MAX_CODE = 100_000;

export interface CodeProblem {
  line: number;
  message: string;
}
export interface CodeCheck {
  problems: CodeProblem[];
  /** Styles and props that break on a right to left page. */
  rtl: CodeProblem[];
  /** The Opal components found in the code. */
  checked: string[];
}

interface Node {
  type: string;
  loc?: { start: { line: number } };
  [key: string]: unknown;
}

const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && typeof (v as Node).type === "string";
const code = (s: string) => `\`${s}\``;
const list = (items: string[], word: string) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${word} ${items[items.length - 1]}`);

/** Words other kits use for the same idea. A suggestion is only made when the component has the prop. */
const SAME_IDEA = [
  ["delta", "trend", "change", "growth", "diff"],
  ["label", "title", "heading", "header", "name", "text"],
  ["value", "amount", "number", "count", "percent", "percentage"],
  ["tone", "color", "colour", "variant", "intent", "status", "type"],
  ["items", "data", "rows", "points", "series", "options", "segments", "cards", "names", "entries"],
  ["onChange", "onValueChange", "onSelect", "onClick", "onMove"],
  ["onClose", "onOpenChange", "onDismiss"],
  ["open", "isOpen", "visible", "show"],
  ["src", "image", "photo", "avatar", "url"],
  ["description", "subtitle", "caption", "note", "hint", "helperText"],
  ["action", "actions", "footer", "cta"],
  ["side", "position", "placement", "align"],
  ["max", "limit"],
  ["format", "formatter", "formatValue", "valueFormatter"],
];

function closest(name: string, options: string[]): string | undefined {
  const near = options
    .map((o) => ({ o, d: distance(name.toLowerCase(), o.toLowerCase()) }))
    .sort((a, b) => a.d - b.d)[0];
  if (near && near.d <= Math.max(1, Math.floor(name.length / 4))) return near.o;
  const group = SAME_IDEA.find((g) => g.includes(name));
  return group?.find((g) => options.includes(g));
}

/** Every node, without recursion, so deeply nested code cannot overflow the stack. */
function* walk(root: Node): Generator<Node> {
  const stack: Node[] = [root];
  while (stack.length) {
    const n = stack.pop()!;
    yield n;
    for (const [k, v] of Object.entries(n)) {
      if (k === "loc" || k.endsWith("Comments") || k === "tokens") continue;
      if (Array.isArray(v)) {
        for (const c of v) if (isNode(c)) stack.push(c);
      } else if (isNode(v)) stack.push(v);
    }
  }
}

type Value = { kind: "string" | "number" | "boolean" | "function" | "object" | "element"; text?: string };

/** What an expression is certain to be. Anything unsure is left out. */
function valuesOf(n: Node | null | undefined): Value[] {
  if (!n) return [];
  switch (n.type) {
    case "StringLiteral":
      return [{ kind: "string", text: n.value as string }];
    case "TemplateLiteral": {
      const quasis = n.quasis as { value: { cooked?: string } }[];
      return [{ kind: "string", text: quasis.length === 1 ? quasis[0].value.cooked : undefined }];
    }
    case "NumericLiteral":
      return [{ kind: "number" }];
    case "UnaryExpression":
      return n.operator === "-" || n.operator === "+" ? [{ kind: "number" }] : n.operator === "!" ? [{ kind: "boolean" }] : [];
    case "BooleanLiteral":
      return [{ kind: "boolean" }];
    case "ArrowFunctionExpression":
    case "FunctionExpression":
      return [{ kind: "function" }];
    case "ObjectExpression":
    case "ArrayExpression":
      return [{ kind: "object" }];
    case "JSXElement":
    case "JSXFragment":
      return [{ kind: "element" }];
    case "ConditionalExpression":
      return [...valuesOf(n.consequent as Node), ...valuesOf(n.alternate as Node)];
    case "TSAsExpression":
    case "TSSatisfiesExpression":
    case "TSNonNullExpression":
    case "ParenthesizedExpression":
      return valuesOf(n.expression as Node);
    default:
      return [];
  }
}

const KIND_WORDS = { string: "a string", number: "a number", boolean: "true or false", function: "a function" } as const;

function wrongValue(component: string, prop: string, rule: PropRule, value: Value): string | null {
  if (!rule.kind) return null;
  if (rule.kind === "enum") {
    const values = rule.values ?? [];
    if (value.kind === "string" && (value.text === undefined || values.includes(value.text))) return null;
    const got = value.kind === "string" ? `${code(JSON.stringify(value.text))} is not allowed for` : "Wrong value for";
    return `${got} ${code(prop)} on ${code(component)}. Use ${list(values.map((v) => JSON.stringify(v)), "or")}.`;
  }
  if (rule.kind === value.kind) return null;
  if (rule.kind === "function" && value.kind === "element") return `${code(prop)} on ${code(component)} should be the component itself, such as ${code(`${prop}={Icon}`)}, not an element.`;
  const fix = rule.kind === "number" && value.kind === "string" && value.text?.trim() && Number.isFinite(Number(value.text)) ? ` Write ${code(`${prop}={${Number(value.text)}}`)}.` : "";
  return `${code(prop)} should be ${KIND_WORDS[rule.kind]} on ${code(component)}.${fix}`;
}

const LOGICAL: [RegExp, string][] = [
  [/^(-?)ml-/, "$1ms-"], [/^(-?)mr-/, "$1me-"], [/^pl-/, "ps-"], [/^pr-/, "pe-"],
  [/^(-?)left-/, "$1start-"], [/^(-?)right-/, "$1end-"],
  [/^text-left$/, "text-start"], [/^text-right$/, "text-end"],
  [/^border-l(?=-|$)/, "border-s"], [/^border-r(?=-|$)/, "border-e"],
  [/^rounded-l(?=-|$)/, "rounded-s"], [/^rounded-r(?=-|$)/, "rounded-e"],
  [/^rounded-tl(?=-|$)/, "rounded-ss"], [/^rounded-tr(?=-|$)/, "rounded-se"], [/^rounded-bl(?=-|$)/, "rounded-es"], [/^rounded-br(?=-|$)/, "rounded-ee"],
  [/^float-left$/, "float-start"], [/^float-right$/, "float-end"],
];

/** Classes that name a side, with the one that follows the reading direction. */
function sidedClasses(text: string): [string, string][] {
  const all = text.split(/\s+/).filter(Boolean);
  // Someone who writes rtl: or ltr: has already thought about it.
  if (all.some((c) => /(^|:)(rtl|ltr):/.test(c))) return [];
  const bare = all.map((c) => c.slice(c.lastIndexOf(":", c.includes("[") ? c.indexOf("[") : undefined) + 1).replace(/^!/, ""));
  const spans = bare.some((c) => /^-?left-/.test(c)) && bare.some((c) => /^-?right-/.test(c));
  return bare.flatMap((c, i): [string, string][] => {
    if (/^-?(left|right)-(1\/2|\[50%\])$/.test(c) || (spans && /^-?(left|right)-/.test(c))) return [];
    const rule = LOGICAL.find(([from]) => from.test(c));
    return rule ? [[all[i], all[i].replace(c, c.replace(rule[0], rule[1]))]] : [];
  });
}

const ARABIC = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/;

/** React drops blank text that contains a line break, and empty {} blocks. */
function hasChildren(el: Node): boolean {
  return (el.children as Node[]).some((c) => {
    if (c.type === "JSXText") return Boolean((c.value as string).trim()) || !(c.value as string).includes("\n");
    return !(c.type === "JSXExpressionContainer" && (c.expression as Node).type === "JSXEmptyExpression");
  });
}

export function checkCode(source: string): CodeCheck {
  const problems: CodeProblem[] = [];
  const checked = new Set<string>();
  const rtl: CodeProblem[] = [];
  const add = (n: Node, message: string) => problems.push({ line: n.loc?.start.line ?? 1, message });

  let nodes: Node[];
  try {
    const file = parse(source, { sourceType: "module", plugins: ["typescript", "jsx"], allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });
    nodes = [...walk(file.program as unknown as Node)];
  } catch (e) {
    const err = e as { loc?: { line: number }; message?: string };
    const why = e instanceof RangeError ? "it is nested too deeply" : (err.message ?? "unknown error").replace(/\s*\(\d+:\d+\)$/, "");
    return { problems: [{ line: err.loc?.line ?? 1, message: `The code could not be read: ${why}. Send one whole TSX file.` }], rtl: [], checked: [] };
  }

  /** Local name to the Opal component it stands for. */
  const known = new Map<string, { slug: string; name: string }>();
  const namespaces = new Map<string, string>();
  const declared = new Set<string>();

  for (const n of nodes) {
    if (n.type === "ImportDeclaration") {
      const slug = /(?:^|\/)(?:ui|opal)\/([a-z0-9-]+)(?:\.[jt]sx?)?$/.exec((n.source as unknown as { value: string }).value)?.[1];
      const file = slug && has(rules, slug) ? rules[slug] : null;
      for (const s of n.specifiers as Node[]) {
        const local = (s.local as unknown as { name: string }).name;
        declared.add(local);
        if (!slug || !file) continue;
        if (s.type === "ImportNamespaceSpecifier") {
          namespaces.set(local, slug);
          continue;
        }
        const from = s.imported as unknown as { name?: string; value?: string } | undefined;
        const name = s.type === "ImportDefaultSpecifier" ? "default" : (from?.name ?? from?.value ?? local);
        if (file.exports.includes(name)) {
          if (has(file.components, name)) known.set(local, { slug, name });
        } else if (!file.types.includes(name)) {
          const all = [...file.exports, ...file.types];
          const near = name === "default" ? file.exports[0] : closest(name, all);
          add(s, `Opal's ${code(slug)} has no ${name === "default" ? "default export" : `export called ${code(name)}`}. ${near ? `Did you mean ${code(near)}?` : `It exports ${list(all.map(code), "and")}.`}`);
        }
      }
    } else if (n.type === "Identifier" || n.type === "FunctionDeclaration" || n.type === "ClassDeclaration" || n.type === "VariableDeclarator") {
      // Any mention outside JSX tags counts as "theirs": better to miss an import than to blame a local component.
      const id = n.type === "Identifier" ? n : (n.id as Node | null);
      if (id?.type === "Identifier") declared.add(id.name as string);
    }
  }

  for (const n of nodes) {
    if (n.type !== "JSXAttribute" || !/^(class|className)$/.test(String((n.name as unknown as { name: unknown }).name))) continue;
    for (const s of walk(n)) {
      const text = s.type === "StringLiteral" ? (s.value as string) : s.type === "TemplateElement" ? (s.value as unknown as { raw: string }).raw : "";
      for (const [from, to] of sidedClasses(text)) rtl.push({ line: s.loc?.start.line ?? 1, message: `${code(from)} stays on one side in Arabic. Use ${code(to)}.` });
    }
  }
  /** The file is written for a right to left page. */
  const rtlPage = ARABIC.test(source) || /\bdir=\{?["']rtl/.test(source);

  for (const n of nodes) {
    if (n.type !== "JSXElement") continue;
    const open = n.openingElement as Node;
    const tag = open.name as Node;
    let target: { slug: string; name: string } | undefined;
    if (tag.type === "JSXIdentifier") {
      const name = tag.name as string;
      target = known.get(name);
      if (!target && !declared.has(name)) {
        const slug = Object.keys(rules).find((s) => has(rules[s].components, name));
        if (slug) {
          target = { slug, name };
          add(open, `${code(name)} is used but not imported. Add ${code(`import { ${name} } from "@/components/ui/${slug}"`)}.`);
          declared.add(name);
          known.set(name, target);
        }
      }
    } else if (tag.type === "JSXMemberExpression" && (tag.object as Node).type === "JSXIdentifier") {
      const slug = namespaces.get((tag.object as unknown as { name: string }).name);
      const name = (tag.property as unknown as { name: string }).name;
      if (slug && has(rules[slug].components, name)) target = { slug, name };
    }
    if (!target) continue;

    const { slug, name } = target;
    const props = rules[slug].components[name];
    const names = Object.keys(props);
    const attrs = open.attributes as Node[];
    const spread = attrs.some((a) => a.type === "JSXSpreadAttribute");
    const given = new Set<string>();
    checked.add(name);

    for (const a of attrs) {
      // A name with a dash or a colon is an HTML attribute, which TypeScript lets through as well.
      if (a.type !== "JSXAttribute" || (a.name as Node).type !== "JSXIdentifier") continue;
      const prop = (a.name as unknown as { name: string }).name;
      if (prop === "key" || prop === "ref" || prop.includes("-")) continue;
      given.add(prop);
      if (!has(props, prop)) {
        const near = closest(prop, names);
        add(a, `${code(name)} has no prop called ${code(prop)}. ${near ? `Did you mean ${code(near)}?` : `It accepts ${list(names.map(code), "and")}.`}`);
        continue;
      }
      const v = a.value as Node | null;
      const values: Value[] = !v ? [{ kind: "boolean" }] : valuesOf(v.type === "JSXExpressionContainer" ? (v.expression as Node) : v);
      for (const value of values) {
        const wrong = wrongValue(name, prop, props[prop], value);
        if (wrong) {
          add(a, wrong);
          break;
        }
      }
    }

    if (hasChildren(n)) {
      if (has(props, "children")) given.add("children");
      else add(open, `${code(name)} does not take children. Use its props: ${list(names.map(code), "and")}.`);
    }
    if (name === "FlowDiagram" && rtlPage && !spread && !given.has("dir")) rtl.push({ line: open.loc?.start.line ?? 1, message: `${code(name)} does not follow the page. Pass ${code('dir="rtl"')} so the steps run right to left.` });
    const missing = spread ? [] : names.filter((p) => props[p].required && !given.has(p));
    if (missing.length) add(open, `${code(name)} needs ${list(missing.map(code), "and")}.`);
  }

  problems.sort((a, b) => a.line - b.line);
  rtl.sort((a, b) => a.line - b.line);
  return { problems, rtl, checked: [...checked].sort() };
}
