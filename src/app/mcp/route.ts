import { createMcpHandler } from "mcp-handler";
import { OPAL_INSTRUCTIONS, registerOpalTools } from "@/lib/ai/mcp";
import pkg from "../../../package.json";

const handler = createMcpHandler(registerOpalTools, {
  serverInfo: { name: "opal-ui", version: pkg.version },
  instructions: OPAL_INSTRUCTIONS,
});

export { handler as GET, handler as POST, handler as DELETE };
