---json
{"name": "live-pill", "exports": {"LivePill": ["value", "label"]}, "related": ["count-up", "kpi-tile"]}
---

## Use it for

A live number in a header or panel: visitors now, orders in progress.

## Not for

Numbers that are not live; use `count-up` or `kpi-tile`.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | The live number |
| `label` | `string` | required | What it counts |

## Example

```tsx
import { LivePill } from "@/components/ui/live-pill";

export function Online({ count }: { count: number }) {
  return <LivePill value={count} label="online now" />;
}
```

## Right to left

**Flips.** The dot moves to the right of the number.

Nothing to pass.

## Do and don't

- Do use it only for numbers that really update.
- Don't show more than one per area.
