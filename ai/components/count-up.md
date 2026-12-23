---json
{"name": "count-up", "exports": {"CountUp": ["value", "format", "duration", "delay", "className"]}, "related": ["kpi-tile", "live-pill"]}
---

## Use it for

A plain number that counts up to its value, inside your own text or card.

## Not for

A full metric card (use `kpi-tile`) or numbers that change every second.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | The final number |
| `format` | `(n: number) => string` |  | Formats the number while it counts |
| `duration` | `number` |  | Seconds the count takes |
| `delay` | `number` |  | Seconds before it starts |

## Example

```tsx
import { CountUp } from "@/components/ui/count-up";

export function Total() {
  return <p className="text-3xl font-semibold">Total: <CountUp value={1284} format={(n) => Math.round(n).toLocaleString()} /></p>;
}
```

## Right to left

**Stays.** Digits run left to right inside Arabic text.

Pass a `format` for the currency. Wrap signs and units in `<span dir="ltr">` when they must stay on one side.

## Do and don't

- Do pass a `format` for money and large numbers.
- Don't animate the same number again on every render; keep `value` stable.
