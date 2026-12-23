// Reads what each Opal component really accepts, with the TypeScript checker.
import path from "node:path";
import ts from "typescript";
import type { ComponentRules, PropRule } from "../src/lib/ai/types.ts";


function ruleFor(checker: ts.TypeChecker, prop: ts.Symbol, at: ts.Node): PropRule {
  const bare = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, at));
  // The type as its author wrote it reads best ("ReactNode", not everything a ReactNode can be).
  const decl = prop.valueDeclaration;
  const written = decl && ts.isPropertySignature(decl) && decl.type ? decl.type.getText().replace(/\s+/g, " ") : checker.typeToString(bare, at);
  const rule: PropRule = { type: written, required: !(prop.flags & ts.SymbolFlags.Optional) };
  // An alias such as KpiTone says little on its own, so spell out its values.
  const parts = bare.isUnion() ? bare.types : [bare];
  const all = (flag: ts.TypeFlags) => parts.every((t) => t.flags & flag);
  if (all(ts.TypeFlags.StringLiteral)) {
    rule.kind = "enum";
    rule.values = parts.map((t) => (t as ts.StringLiteralType).value);
    rule.type = rule.values.map((v) => JSON.stringify(v)).join(" | ");
  } else if (all(ts.TypeFlags.StringLike)) rule.kind = "string";
  else if (all(ts.TypeFlags.NumberLike)) rule.kind = "number";
  else if (all(ts.TypeFlags.BooleanLike)) rule.kind = "boolean";
  else if (parts.every((t) => t.getCallSignatures().length > 0)) rule.kind = "function";
  return rule;
}

/** Rules for each file, keyed the way the caller keys them. One program, so it stays quick. */
export function readRules(files: Record<string, string>): Record<string, ComponentRules> {
  const root = process.cwd();
  const abs = Object.values(files).map((f) => path.resolve(root, f));
  const program = ts.createProgram(abs, {
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    esModuleInterop: true,
    paths: { "@/*": [path.resolve(root, "src/*")] },
  });
  const checker = program.getTypeChecker();
  const out: Record<string, ComponentRules> = {};
  for (const [name, file] of Object.entries(files)) {
    const source = program.getSourceFile(path.resolve(root, file));
    const mod = source && checker.getSymbolAtLocation(source);
    if (!source || !mod) throw new Error(`Cannot read ${file}`);
    // Unresolved imports turn types into "any", which would make the rules wrong without a warning.
    const broken = program.getSemanticDiagnostics(source).filter((d) => d.category === ts.DiagnosticCategory.Error);
    if (broken.length) throw new Error(`${file}: ${ts.flattenDiagnosticMessageText(broken[0].messageText, " ")}`);
    const rules: ComponentRules = { exports: [], types: [], components: {} };
    for (const exported of checker.getExportsOfModule(mod)) {
      const sym = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      if (!(sym.flags & ts.SymbolFlags.Value)) {
        rules.types.push(exported.name);
        continue;
      }
      rules.exports.push(exported.name);
      const type = checker.getTypeOfSymbolAtLocation(sym, source);
      const sig = type.getCallSignatures()[0];
      if (!sig || !/^[A-Z]/.test(exported.name)) continue;
      const props: Record<string, PropRule> = {};
      const param = sig.getParameters()[0];
      if (param) {
        for (const p of checker.getTypeOfSymbolAtLocation(param, source).getApparentProperties()) {
          if (p.name === "key" || p.name === "ref") continue;
          props[p.name] = ruleFor(checker, p, source);
        }
      }
      rules.components[exported.name] = props;
    }
    out[name] = rules;
  }
  return out;
}
