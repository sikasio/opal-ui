import { cacheLife } from "next/cache";

/** Star count of the Opal UI repo, refreshed every few hours. Null when GitHub can't be reached. */
export async function getStars(): Promise<number | null> {
  "use cache";
  cacheLife("hours");
  try {
    const res = await fetch("https://api.github.com/repos/sikasio/opal-ui", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    const n = (json as { stargazers_count?: unknown }).stargazers_count;
    return typeof n === "number" ? n : null;
  } catch {
    return null;
  }
}

export const formatStars = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
