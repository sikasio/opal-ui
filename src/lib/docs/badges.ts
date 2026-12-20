import { LAUNCH, type DocEntry } from "./components";

export type Badge = "New" | "Updated";

const DAY = 86_400_000;
/** Worked out once when the site is built, like React Bits does at load. */
const NOW = Date.now();

const age = (date: string) => (NOW - Date.parse(`${date}T00:00:00Z`)) / DAY;

/** New for three weeks after it is added, Updated for two weeks after a change. */
export function badgeFor(d: Pick<DocEntry, "added" | "updates">): Badge | undefined {
  if (d.added && d.added > LAUNCH && age(d.added) <= 21) return "New";
  const last = d.updates?.[0]?.date;
  if (last && age(last) <= 14) return "Updated";
  return undefined;
}

/** The date a component last changed, for sorting newest first. */
export const lastChange = (d: Pick<DocEntry, "added" | "updates">) => d.updates?.[0]?.date ?? d.added ?? LAUNCH;
