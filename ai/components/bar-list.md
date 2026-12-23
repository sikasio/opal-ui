---json
{"name": "bar-list", "exports": {"BarList": ["items", "max"]}, "related": ["gauge", "bar-chart"]}
---

## Use it for

Ranked lists with a bar per row: lead sources, top products, best sellers.

## Not for

Values over time (use `bar-chart` or `area-chart`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ label; value; display? }[]` | required | Rows, largest first; `display` replaces the shown number |
| `max` | `number` |  | Value of a full bar; the largest item by default |

## Example

```tsx
import { BarList } from "@/components/ui/bar-list";

export function LeadSources() {
  return <BarList items={[{ label: "Referrals", value: 412 }, { label: "Website", value: 287 }, { label: "Events", value: 96, display: "96 leads" }]} />;
}
```

## Right to left

**Flips.** Bars fill from the right, where the label starts.

Nothing to pass.

## Do and don't

- Do sort items from largest to smallest.
- Don't use it for more than about eight rows.
