import { describe, expect, it } from "vitest";
import { closestNames, fetchById, getComponent, getGuidelines, installCommand, listComponents, resolveName, search } from "@/lib/ai/content";
import { docs } from "@/lib/docs/components";

describe("names", () => {
  it("builds the install command on the main address", () => {
    expect(installCommand("kpi-tile")).toBe("npx shadcn@latest add https://opalui.sikasio.com/r/kpi-tile.json");
  });
  it("resolves exports, titles and loose spellings", () => {
    for (const x of ["KpiTile", "KPI tile", "kpi_tile", "kpi-tile"]) expect(resolveName(x)).toBe("kpi-tile");
    expect(resolveName("OpalToaster")).toBe("toast");
    expect(resolveName("nope")).toBeNull();
  });
  it("suggests close names", () => {
    expect(closestNames("kpi")[0]).toBe("kpi-tile");
  });
});

describe("components", () => {
  it("lists every docs entry and filters by group", () => {
    expect(listComponents()).toHaveLength(docs.length);
    expect(listComponents("Charts").every((c) => c.group === "Charts")).toBe(true);
    expect(listComponents()[0].url).toMatch(/^https:\/\/opalui\.sikasio\.com\/components\//);
  });
  it("returns the guide and only adds source when asked", () => {
    const t = getComponent("toast");
    expect(t?.guide).toContain("OpalToaster");
    expect(t?.source).toBeUndefined();
    expect(getComponent("toast", { includeSource: true })?.source?.some((f) => f.path.endsWith("toast.tsx"))).toBe(true);
    expect(getComponent("nope")).toBeNull();
  });
});

describe("guidelines", () => {
  it("setup installs the theme first", () => {
    const s = getGuidelines("setup");
    expect(s).toContain(installCommand("opal-theme"));
    expect(s).toContain("data-palette");
  });
  it("returns every section when no topic is given", () => {
    const all = getGuidelines();
    for (const t of ["setup", "colors", "surfaces", "motion", "rtl", "layout"]) expect(all).toContain(`## ${t}`);
  });
});

describe("search and fetch", () => {
  it("returns nothing for empty or unknown queries", () => {
    expect(search("")).toEqual([]);
    expect(search("   ")).toEqual([]);
    expect(search("zzqqxx")).toEqual([]);
  });
  it("ranks a component name first", () => {
    expect(search("toast")[0].id).toBe("component:toast");
  });
  it("fetches by id", () => {
    expect(fetchById("guideline:rtl")?.text).toBe(getGuidelines("rtl"));
    expect(fetchById("component:nope")).toBeNull();
    expect(fetchById("garbage")).toBeNull();
  });
});
