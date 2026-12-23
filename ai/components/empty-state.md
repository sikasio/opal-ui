---json
{"name": "empty-state", "exports": {"EmptyState": ["icon", "title", "description", "action", "className"]}, "related": ["data-table", "panel"]}
---

## Use it for

What a list, table or search shows when it has no items.

## Not for

Errors or loading states.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | required | A Phosphor icon |
| `title` | `string` | required | What is empty |
| `description` | `string` |  | What to do next |
| `action` | `ReactNode` |  | A button to fix it |

## Example

```tsx
import { EmptyState } from "@/components/ui/empty-state";
import { Tray } from "@phosphor-icons/react";

export function NoDeals() {
  return <EmptyState icon={<Tray className="size-6" />} title="No deals yet" description="Deals you add show up here." action={<button>Add a deal</button>} />;
}
```

## Right to left

**Same in both.** Everything is centred, so only the text changes.

Nothing to pass.

## Do and don't

- Do say what to do next in `description` and offer one `action`.
- Don't leave a list blank; show this instead.
