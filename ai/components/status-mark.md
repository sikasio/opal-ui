---json
{"name": "status-mark", "exports": {"StatusMark": ["tone", "size", "delay", "className"]}, "related": ["toast", "status-pill"]}
---

## Use it for

The moment something finishes: a saved form, a paid invoice, a completed step. The tinted dot settles into place, then the icon draws itself. Toasts already use it.

## Not for

Labels in tables and lists that are always there (use `status-pill`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `"success" \| "error" \| "warning" \| "info" \| "loading"` | required | Colour and icon; loading spins |
| `size` | `number` | `26` | Size of the dot in px; the icon scales with it |
| `delay` | `number` | `0` | Seconds to wait before it starts |
| `className` | `string` | | Extra classes |

## Example

```tsx
import { StatusMark } from "@/components/ui/status-mark";

export function Paid() {
  return (
    <div className="grid justify-items-center gap-3 text-center">
      <StatusMark tone="success" size={56} />
      <p className="font-semibold">Invoice paid</p>
    </div>
  );
}
```

## Right to left

**Stays.** A check is a picture, not a direction.

Nothing to pass.

## Do and don't

- Do put words next to it; screen readers skip the mark.
- Do change its `key` to play it again.
- Don't show a row of them drawing at the same time; space them with `delay`.
