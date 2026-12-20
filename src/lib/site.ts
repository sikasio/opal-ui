/** The one public address of the site. Canonicals, the sitemap and structured data use it. */
export const SITE_URL = "https://opalui.sikasio.com";
export const MCP_URL = `${SITE_URL}/mcp`;
export const BRAND = "Opal UI by Sikasio";

/** Screens of the demo admin. They are for trying the kit, not for search results. */
export const DEMO_ROUTES = ["/login", "/dashboard", "/orders", "/applications", "/providers", "/audit"] as const;

/** Props for a JSON-LD script tag. `<` is escaped so the data can never close the tag. */
export function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export const publisher = { "@type": "Organization", name: "Sikasio", url: "https://sikasio.com" } as const;
export const author = { "@type": "Person", name: "Mahmoud Omar", url: "https://github.com/MahmoudSayed0" } as const;
