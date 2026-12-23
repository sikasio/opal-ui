---json
{"name": "nav-pills", "exports": {"NavPills": ["items", "value", "onSelect", "label", "className", "linkAs"]}, "related": ["side-dock", "segmented-control"]}
---

## Use it for

Top navigation between sections of an app or a page.

## Not for

Filters inside a list (use `segmented-control`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ value; label; href?; badge? }[]` | required | The links; `badge` shows a count |
| `value` | `string \| null` | required | The active item |
| `onSelect` | `(value: string) => void` |  | Called when an item without `href` is chosen |
| `label` | `string` |  | Accessible name of the navigation |
| `linkAs` | `ElementType` |  | Link component for `href` items, such as Next.js `Link` |

## Example

```tsx
import Link from "next/link";
import { NavPills } from "@/components/ui/nav-pills";

export function TopNav({ current }: { current: string }) {
  return (
    <NavPills
      label="Main"
      value={current}
      linkAs={Link}
      items={[{ value: "overview", label: "Overview", href: "/" }, { value: "deals", label: "Deals", href: "/deals", badge: 3 }]}
    />
  );
}
```

## Right to left

**Flips.** The first item sits on the right and the highlight stretches the right way.

Nothing to pass. Keep the same item order.

## Do and don't

- Do pass `linkAs={Link}` in Next.js so links stay client side.
- Don't mix items with and without `href` in one bar.
