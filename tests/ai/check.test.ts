import { describe, expect, it } from "vitest";
import { checkCode } from "@/lib/ai/check";
import { guides, rules } from "@/lib/ai/generated";

const kpi = (jsx: string) => `import { KpiTile } from "@/components/ui/kpi-tile";\nexport const A = () => (\n  ${jsx}\n);`;
const messages = (code: string) => checkCode(code).problems.map((p) => p.message);

describe("check_code", () => {
  it("accepts correct code", () => {
    const r = checkCode(kpi(`<KpiTile tone="mint" label="Leads" value={48} delta={-0.2} deltaPoints />`));
    expect(r.problems).toEqual([]);
    expect(r.checked).toEqual(["KpiTile"]);
  });

  it("finds a prop that does not exist, with its line and a suggestion", () => {
    const r = checkCode(kpi(`<KpiTile label="Leads" value={48} trend={0.2} />`));
    expect(r.problems).toHaveLength(1);
    expect(r.problems[0].line).toBe(3);
    expect(r.problems[0].message).toContain("no prop called `trend`");
    expect(r.problems[0].message).toContain("Did you mean `delta`?");
  });

  it("suggests the right spelling", () => {
    expect(messages(kpi(`<KpiTile label="Leads" value={48} classname="x" />`))[0]).toContain("`className`");
  });

  it("finds a missing required prop", () => {
    expect(messages(kpi(`<KpiTile label="Leads" />`))).toEqual([expect.stringContaining("needs `value`")]);
  });

  it("finds a value that is not allowed", () => {
    for (const v of [`"purple"`, `{"purple"}`, "{`purple`}", `{on ? "mint" : "purple"}`]) {
      const m = messages(kpi(`<KpiTile label="Leads" value={48} tone=${v} />`));
      expect(m, v).toHaveLength(1);
      expect(m[0]).toContain('"sky", "mint", "lemon" or "coral"');
    }
  });

  it("finds the wrong kind of value", () => {
    expect(messages(kpi(`<KpiTile label="Leads" value="48" />`))[0]).toContain("`value` should be a number");
    expect(messages(kpi(`<KpiTile label={48} value={48} />`))[0]).toContain("`label` should be a string");
    expect(messages(kpi(`<KpiTile label="Leads" value />`))[0]).toContain("`value` should be a number");
    expect(messages(kpi(`<KpiTile label="Leads" value={48} deltaPoints="true" />`))[0]).toContain("`deltaPoints` should be true or false");
    expect(messages(kpi(`<KpiTile label="Leads" value={48} format="usd" />`))[0]).toContain("`format` should be a function");
  });

  it("stays quiet about what it cannot know", () => {
    expect(messages(kpi(`<KpiTile {...props} />`))).toEqual([]);
    expect(messages(kpi(`<KpiTile label={t("x")} value={n} tone={tone} format={money} key="a" data-id="1" aria-label="x" />`))).toEqual([]);
    expect(messages(kpi(`<KpiTile label="Leads" value={48} hint={undefined} />`))).toEqual([]);
    expect(messages(`import { Button } from "@/components/ui/button";\nexport const A = () => <Button whatever />;`)).toEqual([]);
    expect(messages(`const KpiTile = (p: any) => null;\nexport const A = () => <KpiTile whatever />;`)).toEqual([]);
    expect(messages(`import { Panel } from "./my-panel";\nexport const A = () => <Panel whatever />;`)).toEqual([]);
  });

  it("counts children between the tags", () => {
    const pill = (jsx: string) => messages(`import { StatusPill } from "@/components/ui/status-pill";\nexport const A = () => ${jsx};`);
    expect(pill(`<StatusPill tone="success">Won</StatusPill>`)).toEqual([]);
    expect(pill(`<StatusPill tone="success" />`)[0]).toContain("needs `children`");
    expect(pill(`<StatusPill tone="success">\n</StatusPill>`)[0]).toContain("needs `children`");
    expect(messages(kpi(`<KpiTile label="Leads" value={48}>Hi</KpiTile>`))[0]).toContain("does not take children");
  });

  it("checks renamed, namespace and other import paths", () => {
    expect(messages(`import { KpiTile as K } from "../ui/kpi-tile";\nexport const A = () => <K label="x" value={1} nope />;`)[0]).toContain("`nope`");
    expect(messages(`import * as Kpi from "@/components/ui/kpi-tile";\nexport const A = () => <Kpi.KpiTile label="x" value={1} nope />;`)[0]).toContain("`nope`");
  });

  it("finds a wrong import name and a missing import", () => {
    expect(messages(`import { KPITile } from "@/components/ui/kpi-tile";`)[0]).toContain("Did you mean `KpiTile`?");
    expect(messages(`import { type Column, DataTable } from "@/components/ui/data-table";`)).toEqual([]);
    expect(messages(`export const A = () => <Gauge value={3} label="x" />;`)).toEqual([expect.stringContaining('from "@/components/ui/gauge"')]);
  });

  it("names that every object has are still unknown props", () => {
    expect(messages(kpi(`<KpiTile label="Leads" value={48} constructor="x" toString="y" />`))).toHaveLength(2);
    expect(() => checkCode(`import { constructor } from "@/components/ui/kpi-tile"; export const A = () => <constructor.x />;`)).not.toThrow();
  });

  it("reports code it cannot read instead of failing", () => {
    const r = checkCode("export const A = () => <KpiTile");
    expect(r.problems).toHaveLength(1);
    expect(r.problems[0].message).toContain("could not be read");
    expect(checkCode("").checked).toEqual([]);
    expect(() => checkCode(`const a = ${"(".repeat(20_000)}`)).not.toThrow();
  });

  for (const [name, g] of Object.entries(guides)) {
    it(`finds nothing wrong in our own ${name} example`, () => {
      const code = [...g.body.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1]);
      expect(code.length).toBeGreaterThan(0);
      for (const c of code) {
        const r = checkCode(c);
        expect(r.problems).toEqual([]);
        expect(r.checked.length).toBeGreaterThan(0);
      }
    });
  }

  it("has rules for every documented component and prop", () => {
    for (const [name, g] of Object.entries(guides)) {
      for (const [exp, props] of Object.entries(g.meta.exports)) for (const p of props) expect(rules[name].components[exp], `${name} ${exp}`).toHaveProperty(p);
    }
  });

  const rtl = (code: string) => checkCode(code).rtl.map((p) => p.message);
  it("finds classes that name a side and gives the logical one", () => {
    expect(rtl(kpi(`<div className="ml-4 hover:-mr-2 text-left md:rounded-l-xl border-r">x</div>`))).toEqual([
      expect.stringContaining("`ms-4`"),
      expect.stringContaining("`hover:-me-2`"),
      expect.stringContaining("`text-start`"),
      expect.stringContaining("`md:rounded-s-xl`"),
      expect.stringContaining("`border-e`"),
    ]);
    expect(rtl(kpi(`<div className={cn("p-2", on && "pl-[calc(1px+2px)]")}>x</div>`))[0]).toContain("`ps-[calc(1px+2px)]`");
  });
  it("leaves centring, full width and deliberate classes alone", () => {
    for (const c of ["left-1/2 -translate-x-1/2", "left-0 right-0", "ltr:ml-2 rtl:mr-2", "ms-4 pe-2 start-0 rounded-lg border-line text-ink", "leading-tight"]) expect(rtl(kpi(`<div className="${c}">x</div>`)), c).toEqual([]);
  });
  it("asks for dir on a flow in an Arabic file only", () => {
    const flow = (label: string, extra = "") => `import { FlowDiagram } from "@/components/ui/flow-diagram";\nexport const A = () => <FlowDiagram ${extra} nodes={[{ id: "a", x: 1, y: 1, label: "${label}" }]} edges={[]} />;`;
    expect(rtl(flow("طلب"))[0]).toContain('dir="rtl"');
    expect(rtl(flow("طلب", 'dir="rtl"'))).toEqual([]);
    expect(rtl(flow("Request"))).toEqual([]);
  });
});
