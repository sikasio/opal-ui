---json
{"name": "gauge", "exports": {"Gauge": ["value", "delta", "label", "caption"]}, "related": ["kpi-tile", "bar-list"]}
---

## Use it for

One score from 0 to 100: pipeline health, satisfaction, completion.

## Not for

Values outside 0 to 100 or comparisons between many items (use `bar-list`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | Score from 0 to 100 |
| `delta` | `number` |  | Change as a fraction |
| `label` | `string` | required | What the score is |
| `caption` | `string` |  | Small text under the score |

## Example

```tsx
import { Gauge } from "@/components/ui/gauge";

export function Health() {
  return <Gauge value={72} delta={0.05} label="Pipeline health" caption="Based on 42 open deals" />;
}
```

## Right to left

**Stays.** It reads like a speedometer, which nobody mirrors.

Nothing to pass. Translate `label` and `caption`.

## Do and don't

- Do keep `value` between 0 and 100.
- Don't use several gauges side by side for the same thing.
