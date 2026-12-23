---json
{"name": "area-chart", "exports": {"AreaChart": ["labels", "series", "format", "height", "dir"]}, "related": ["bar-chart", "panel"]}
---

## Use it for

One or two series over time, such as revenue this year against last year.

## Not for

Comparing many categories (use `bar-list`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `labels` | `string[]` | required | X axis labels |
| `series` | `{ name; values; color? }[]` | required | One or two series, same length as `labels` |
| `format` | `(n: number) => string` |  | Formats values in the tooltip |
| `height` | `number` |  | Chart height in pixels |
| `dir` | `"ltr" \| "rtl"` | `"ltr"` | Which way time runs; `rtl` mirrors the chart |

## Example

```tsx
import { AreaChart } from "@/components/ui/area-chart";

export function Revenue() {
  return (
    <AreaChart
      labels={["Jan", "Feb", "Mar", "Apr"]}
      series={[{ name: "This year", values: [12, 18, 15, 24] }, { name: "Last year", values: [9, 11, 14, 16] }]}
      format={(n) => `$${n}k`}
    />
  );
}
```

## Right to left

**Stays.** Time runs left to right in every language, so a peak sits in the same place for everyone. Tooltips read in their own language.

Nothing to pass. Use `dir="rtl"` only if every time chart in the product is mirrored.

## Do and don't

- Do keep to one or two series.
- Do leave `color` empty to get Opal's chart colours; set it only with `var(--op-c1)` to `var(--op-c5)`.
- Don't compare more than two series here; the areas hide each other.
