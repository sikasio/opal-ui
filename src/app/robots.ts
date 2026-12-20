import type { MetadataRoute } from "next";
import { DEMO_ROUTES, SITE_URL } from "@/lib/site";

// Search engines and AI assistants are welcome; the demo admin and the MCP endpoint are not pages.
const BOTS = ["Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "PerplexityBot"];
const disallow = [...DEMO_ROUTES, "/mcp"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }, ...BOTS.map((userAgent) => ({ userAgent, allow: "/", disallow }))],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
