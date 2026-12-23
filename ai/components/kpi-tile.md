---json
{ "name": "kpi-tile", "exports": { "KpiTile": ["tone", "label", "hint", "value", "format", "delta", "deltaPoints", "note", "chart", "footer", "index", "className"], "MiniBars": ["values", "delay"], "Sparkline": ["values", "delay"], "MiniRing": ["share", "delay"], "Equaliser": ["values", "delay"], "KpiDelta": ["value", "points"] }, "related": ["count-up", "bar-chart", "live-pill"] }
---

## Use it for

One headline number on a dashboard: new leads, revenue, open orders. Put three or four in a row, each in a different tone.

## Not for

Long lists, tables or text. For a plain number without a card, use `count-up`.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `"sky" \| "mint" \| "lemon" \| "coral"` | `"sky"` | Card colour |
| `label` | `string` | required | What the number is |
| `hint` | `string` | | Small info tooltip next to the label |
| `value` | `number` | required | The number; it counts up |
| `format` | `(n: number) => string` | | Formats the number, such as currency |
| `delta` | `number` | | Change as a fraction: `0.214` shows 21.4%, negative shows red |
| `deltaPoints` | `boolean` | `false` | Shows the change as percentage points |
| `note` | `string` | | Text after the change, such as "vs yesterday" |
| `chart` | `ReactNode` | | A mini chart: `MiniBars`, `Sparkline`, `MiniRing` or `Equaliser` |
| `footer` | `ReactNode` | | A link or action at the bottom |
| `index` | `number` | `0` | Position in the row, staggers the entrance |

Mini charts: `MiniBars values={number[]}`, `Sparkline values={number[]}`, `MiniRing share={0..1}`, `Equaliser values={number[]}`.

## Example

```tsx
import { KpiTile, MiniBars, Sparkline } from "@/components/ui/kpi-tile";

export function Kpis() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiTile index={0} tone="sky" label="New leads today" value={48} delta={0.214} note="vs yesterday" chart={<MiniBars values={[31, 39, 48]} />} />
      <KpiTile index={1} tone="mint" label="Revenue" value={42750} format={(n) => `$${n.toLocaleString()}`} delta={-0.03} chart={<Sparkline values={[12, 18, 15, 22]} />} />
    </div>
  );
}
```

## Right to left

**Flips.** The number moves to the right and the small chart to the left. The chart itself is not mirrored.

Nothing to pass. Put the unit in the page language in `format`.

## Do and don't

- Do give each tile in a row its own tone and pass `index` in order.
- Do pass `delta` as a fraction, not a percent.
- Don't put more than one number in a tile or change its background colour.
