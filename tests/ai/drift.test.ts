import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { dosAndDonts, rtlNote } from "@/lib/ai/content";
import { guides } from "@/lib/ai/generated";
import { readExports } from "./props";

const registry = JSON.parse(fs.readFileSync("registry.json", "utf8")) as { items: { name: string; files: { path: string }[] }[] };
const items = registry.items.filter((i) => !["opal-theme", "opal-font"].includes(i.name));
const SECTIONS = ["## Use it for", "## Not for", "## Props", "## Example", "## Right to left", "## Do and don't"];

/** Props a guide lists that the component does not accept. */
export function unknownProps(meta: { exports: Record<string, string[]> }, real: Record<string, string[]>): string[] {
  return Object.entries(meta.exports).flatMap(([exp, props]) => props.filter((p) => !(real[exp] ?? []).includes(p)).map((p) => `${exp}.${p}`));
}

describe("guides match the registry", () => {
  it("every component has a guide and every guide is a component", () => {
    expect(Object.keys(guides).sort()).toEqual(items.map((i) => i.name).sort());
  });

  for (const item of items) {
    const g = guides[item.name];
    if (!g) continue;
    const file = item.files.find((f) => f.path.endsWith(`${item.name}.tsx`))?.path ?? item.files[0].path;
    const real = readExports(file);

    it(`${item.name}: exports and props exist`, () => {
      for (const exp of Object.keys(g.meta.exports)) expect(Object.keys(real), `${exp} is not exported`).toContain(exp);
      expect(unknownProps(g.meta, real)).toEqual([]);
    });

    it(`${item.name}: has the six sections in order and a correct import`, () => {
      const at = SECTIONS.map((s) => g.body.indexOf(s));
      expect(at.every((i) => i >= 0)).toBe(true);
      expect([...at].sort((a, b) => a - b)).toEqual(at);
      expect(g.body).toContain(`from "@/components/ui/${item.name}"`);
    });

    it(`${item.name}: has at least one do and one don't, and no other lines`, () => {
      const { dos, donts } = dosAndDonts(item.name);
      expect(dos.length).toBeGreaterThan(0);
      expect(donts.length).toBeGreaterThan(0);
      const lines = g.body.split("## Do and don't")[1].split("\n").filter((l) => l.trim());
      expect(lines).toHaveLength(dos.length + donts.length);
    });

    it(`${item.name}: says what it does right to left`, () => {
      const note = rtlNote(item.name);
      expect(note?.what.length).toBeGreaterThan(10);
      expect(note?.todo.length).toBeGreaterThan(10);
    });

    it(`${item.name}: related names are components`, () => {
      for (const r of g.meta.related) expect(items.map((i) => i.name)).toContain(r);
    });
  }

  it("catches a prop that does not exist", () => {
    const real = readExports("src/registry/opal/kpi-tile.tsx");
    expect(unknownProps({ exports: { KpiTile: ["tone", "notAProp"] } }, real)).toEqual(["KpiTile.notAProp"]);
  });
});
