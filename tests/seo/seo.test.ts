import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { docPath, docs } from "@/lib/docs/components";
import { DEMO_ROUTES } from "@/lib/site";

describe("sitemap", () => {
  const urls = sitemap().map((e) => e.url);
  it("uses only the main address", () => {
    for (const u of urls) expect(u.startsWith("https://opalui.sikasio.com/")).toBe(true);
  });
  it("lists every component page and the landing page", () => {
    expect(urls).toContain("https://opalui.sikasio.com/");
    for (const d of docs) expect(urls).toContain(`https://opalui.sikasio.com${docPath(d)}`);
  });
  it("never lists demo screens", () => {
    for (const u of urls) for (const r of DEMO_ROUTES) expect(new URL(u).pathname.startsWith(r)).toBe(false);
  });
});

describe("robots", () => {
  const r = robots();
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
  it("hides demo screens and the MCP endpoint from every crawler", () => {
    for (const rule of rules) for (const p of [...DEMO_ROUTES, "/mcp"]) expect(rule.disallow).toContain(p);
  });
  it("welcomes AI crawlers and points at the sitemap", () => {
    const agents = rules.map((x) => x.userAgent);
    expect(agents).toContain("GPTBot");
    expect(agents).toContain("ClaudeBot");
    expect(r.sitemap).toBe("https://opalui.sikasio.com/sitemap.xml");
  });
});
