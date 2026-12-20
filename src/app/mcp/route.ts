import { createMcpHandler } from "mcp-handler";
import { OPAL_INSTRUCTIONS, registerOpalTools } from "@/lib/ai/mcp";
import pkg from "../../../package.json";

const handler = createMcpHandler(registerOpalTools, {
  serverInfo: { name: "opal-ui", version: pkg.version },
  instructions: OPAL_INSTRUCTIONS,
});

/** People who open /mcp in a browser get the setup page; AI clients get the server. */
export function GET(req: Request) {
  const accept = req.headers.get("accept") ?? "";
  if (accept.includes("text/html") && !accept.includes("text/event-stream")) {
    return Response.redirect(new URL("/components/mcp", req.url), 307);
  }
  return handler(req);
}

export { handler as POST, handler as DELETE };
