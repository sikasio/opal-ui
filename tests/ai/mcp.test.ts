import { describe, expect, it } from "vitest";
import { POST } from "@/app/mcp/route";
import { installCommand } from "@/lib/ai/content";
import { OPAL_INSTRUCTIONS } from "@/lib/ai/mcp";

let id = 0;
async function rpc(method: string, params: object = {}) {
  const res = await POST(
    new Request("http://localhost/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
    }),
  );
  const raw = await res.text();
  const json = raw.trim().startsWith("{") ? raw : raw.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5)).pop()!;
  const msg = JSON.parse(json);
  if (msg.error) throw new Error(JSON.stringify(msg.error));
  return msg.result;
}
const init = { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } };
const call = (name: string, args: object) => rpc("tools/call", { name, arguments: args });
const text = (r: { content: { text: string }[] }) => r.content.map((c) => c.text).join("\n");

describe("opal mcp", () => {
  it("initializes with Opal's name and instructions", async () => {
    const r = await rpc("initialize", init);
    expect(r.serverInfo.name).toBe("opal-ui");
    expect(r.instructions).toBe(OPAL_INSTRUCTIONS);
  });
  it("lists the seven tools", async () => {
    const r = await rpc("tools/list");
    expect(r.tools.map((t: { name: string }) => t.name).sort()).toEqual(["check_code", "fetch", "get_component", "get_guidelines", "get_template", "list_components", "search"]);
  });
  it("get_component resolves export names", async () => {
    expect(text(await call("get_component", { name: "KpiTile" }))).toContain(installCommand("kpi-tile"));
  });
  it("get_component explains unknown names", async () => {
    const r = await call("get_component", { name: "nope" });
    expect(r.isError).toBe(true);
    expect(text(r)).toMatch(/^Unknown component "nope"\. Did you mean: /);
  });
  it("keeps source output small enough", async () => {
    expect(text(await call("get_component", { name: "pipeline-board", include_source: true })).length).toBeLessThan(80_000);
  });
  it("get_component returns a schema when asked", async () => {
    const t = text(await call("get_component", { name: "kpi-tile", include_schema: true }));
    const schema = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(t)![1]);
    expect(schema.KpiTile.tone.values).toEqual(["sky", "mint", "lemon", "coral"]);
    expect(schema.KpiTile.footer.type).toBe("ReactNode");
    expect(text(await call("get_component", { name: "kpi-tile" }))).not.toContain("## Schema");
  });
  it("check_code reports problems with their line", async () => {
    const t = text(await call("check_code", { code: 'import { KpiTile } from "@/components/ui/kpi-tile";\nexport const A = () => <KpiTile label="Leads" value={4} trend={0.2} />;' }));
    expect(t).toContain("1 problem found");
    expect(t).toContain("- Line 2: `KpiTile` has no prop called `trend`. Did you mean `delta`?");
  });
  it("check_code says when the code is right, and when there is nothing to check", async () => {
    expect(text(await call("check_code", { code: 'import { LivePill } from "@/components/ui/live-pill";\nexport const A = () => <LivePill value={4} label="Online" />;' }))).toContain("No problems found. Checked: LivePill.");
    expect(text(await call("check_code", { code: "export const a = 1;" }))).toBe("No Opal components were found in this code.");
  });
  it("search uses the ChatGPT shape", async () => {
    const r = JSON.parse(text(await call("search", { query: "drawer" })));
    expect(r.results[0].id).toBe("component:detail-drawer");
  });
  it("fetch returns the document", async () => {
    const r = JSON.parse(text(await call("fetch", { id: "guideline:rtl" })));
    expect(r.metadata.kind).toBe("guideline");
  });
  it("offers the build-with-opal prompt", async () => {
    const r = await rpc("prompts/list");
    expect(r.prompts.map((p: { name: string }) => p.name)).toEqual(["build-with-opal", "make-right-to-left"]);
  });
});

describe("browsers", () => {
  it("sends people who open /mcp to the setup page", async () => {
    const { GET } = await import("@/app/mcp/route");
    const res = await GET(new Request("https://opalui.sikasio.com/mcp", { headers: { accept: "text/html,application/xhtml+xml" } }));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://opalui.sikasio.com/components/mcp");
  });
});
