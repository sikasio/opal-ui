import { docPath, docs } from "./src/lib/docs/components";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The old addresses send everyone to the main site, keeping the path.
  async redirects() {
    const hosts = ["opal-ui-eight.vercel.app", "opalui.vercel.app"].map((value) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value }],
      destination: "https://opalui.sikasio.com/:path*",
      permanent: true,
    }));
    // Component pages moved from /components/<name> to /components/<group>/<name>.
    const moved = docs.map((d) => ({ source: `/components/${d.slug}`, destination: docPath(d), permanent: true }));
    return [...hosts, ...moved];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
