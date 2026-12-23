---json
{"name": "status-pill", "exports": {"StatusPill": ["tone", "icon", "children", "className"], "StatusDot": ["tone", "icon", "children"]}, "related": ["data-table", "live-pill"]}
---

## Use it for

Short status labels: in tables, on cards and next to titles (Paid, Pending, Lost).

## Not for

Buttons or long text. Clickable filters belong in `segmented-control`.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `"brand" \| "success" \| "warning" \| "danger" \| "info" \| "neutral"` | required | Colour and meaning |
| `icon` | `Phosphor icon component` |  | Shows an icon instead of the dot |
| `children` | `ReactNode` | required | The label |

## Example

```tsx
import { StatusPill, StatusDot } from "@/components/ui/status-pill";
import { CheckCircle } from "@phosphor-icons/react";

export function OrderStatus() {
  return (
    <div className="flex gap-2">
      <StatusPill tone="success" icon={CheckCircle}>Paid</StatusPill>
      <StatusPill tone="warning">Pending</StatusPill>
      <StatusDot tone="danger">Overdue</StatusDot>
    </div>
  );
}
```

## Right to left

**Flips.** The icon moves to the right of the text.

Nothing to pass.

## Do and don't

- Do map each status to one tone and keep it the same across the app.
- Don't pass raw colours; pick a tone.
- Do use `StatusDot` for a quieter version: text with a dot and no background.
