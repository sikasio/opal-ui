---json
{"name": "bar-chart", "exports": {"BarChart": ["points", "valueLabel", "avgLabel", "height", "dir"]}, "related": ["area-chart", "panel"]}
---

## Use it for

Values per day, week or month, with an average line and a hover lens.

## Not for

Ranked categories (use `bar-list`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `points` | `{ label; short?; value; details? }[]` | required | One bar each; `short` is the axis label, `details` fill the tooltip |
| `valueLabel` | `string` |  | Name of the value in the tooltip |
| `avgLabel` | `(avg: number) => string` |  | Text for the average line |
| `height` | `number` |  | Chart height |
| `dir` | `"ltr" \| "rtl"` |  | Reading direction |

## Example

```tsx
import { BarChart } from "@/components/ui/bar-chart";

export function NewDeals() {
  return (
    <BarChart
      valueLabel="New deals"
      avgLabel={(a) => `Average ${a.toFixed(0)}`}
      points={[{ label: "Monday", short: "Mon", value: 12 }, { label: "Tuesday", short: "Tue", value: 18 }, { label: "Wednesday", short: "Wed", value: 9 }]}
    />
  );
}
```

## Do and don't

- Do give `short` labels when the full ones are long.
- Don't use more than about fourteen bars.
