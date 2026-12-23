---json
{"name": "sweep", "exports": {"Sweep": ["swapKey", "children", "origin", "colors", "duration", "band", "waves", "wobble", "softness", "lens", "shine", "edge", "gravity", "particles", "gather", "onDone", "className"]}, "related": ["theme-toggle", "status-mark"]}
---

## Use it for

A change worth noticing: a new language, a new plan, a finished step. A wave of soft light leaves the point that was pressed and the new content is behind it. `Sweep` turns one area; `sweepPage` turns the whole page.

## Not for

Tabs, filters and other things people press many times a day. Those should change at once.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `swapKey` | `string \| number` | required | Change it to sweep to the new children |
| `children` | `ReactNode` | required | The content; the old content stays until the wave has passed |
| `origin` | `"pointer" \| "center" \| "top" \| "bottom" \| "start" \| "end" \| Element \| { x; y }` | `"pointer"` | Where the wave starts; a point is in window px |
| `colors` | `string[]` | sky, coral, lemon, mint tokens | Up to 8 CSS colours that flow around the wave |
| `duration` | `number` | `3` | Seconds to the last light; the content has changed long before |
| `band` | `number` | `90` | Size of the light in px: a short glow ahead, a long tail behind; 0 hides it |
| `waves` | `number` | `2` | Slow bulges around the front |
| `wobble` | `number` | `14` | How far the front bulges in px; 0 is a circle |
| `softness` | `number` | `10` | Blur of the content under the front in px |
| `lens` | `number` | `0.5` | How much the content swells as the front passes, 0 to 1 |
| `shine` | `number` | `0.6` | Light on the crest, 0 to 1 |
| `edge` | `number` | `0.7` | Colour left on the edges of the box as the wave goes, 0 to 1 |
| `gravity` | `number` | `0` | How hard the old content is pulled in towards the start before the wave breaks out, 0 to 1 |
| `particles` | `number` | `0` | Tiny specks that dart in to the start, then drift out with the wave; up to 400 |
| `gather` | `number` | `0.9` | Seconds the pull lasts, when there is gravity or particles |
| `onDone` | `() => void` | | Runs when the wave has left |
| `className` | `string` | | Classes for the box; give it the card's radius |

`sweepPage(change, options)` takes the same options from `origin` to `gather`. Make the change inside it: `sweepPage(() => setLang("ar"))`. It returns a promise. The bends of `gravity` and `lens` show in Chrome, Edge and other Chromium browsers; elsewhere the light, the soft focus and the specks play without them. Without view transitions, or with reduced motion, the page just changes.

## Example

```tsx
import { useState } from "react";
import { Sweep } from "@/components/ui/sweep";

export function PlanCard() {
  const [plan, setPlan] = useState<"Monthly" | "Yearly">("Monthly");
  return (
    <div className="grid gap-4">
      <Sweep swapKey={plan} className="rounded-[24px]" colors={["var(--op-sky)", "var(--op-mint)"]}>
        <div className="pane p-6 text-2xl font-semibold">{plan}</div>
      </Sweep>
      <button onClick={() => setPlan(plan === "Monthly" ? "Yearly" : "Monthly")}>Change plan</button>
    </div>
  );
}
```

## Right to left

**Flips.** `origin="start"` begins on the right. A wave from the press looks the same.

Nothing to pass. It is a good moment for the language switch itself.

## Do and don't

- Do give each side a solid background, so the old content does not show through.
- Do use `gravity={0.7} particles={90}` for a big moment such as a payment or a launch, and leave both out for the rest.
- Do expect the page to hold still while `sweepPage` runs: scrolling waits until the new content is in place.
- Do keep `duration` between 2 and 4 seconds; a page can be used again after about half of it.
- Don't use it for more than one moment on a screen.
- Don't change `swapKey` on every keystroke or poll.
