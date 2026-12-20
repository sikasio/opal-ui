---json
{"name": "panel", "exports": {"Panel": ["title", "description", "action", "children", "className", "bodyClassName"]}, "related": ["page-header", "kpi-tile"]}
---

## Use it for

Any titled card on a dashboard: a chart, a list, a table.

## Not for

A single number (use `kpi-tile`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | Card title |
| `description` | `ReactNode` |  | One line under the title |
| `action` | `ReactNode` |  | A link or button in the corner |
| `children` | `ReactNode` | required | The content |
| `bodyClassName` | `string` |  | Classes for the content area |

## Example

```tsx
import { Panel } from "@/components/ui/panel";

export function RecentOrders() {
  return (
    <Panel title="Recent orders" description="The last 24 hours" action={<a href="/orders">See all</a>}>
      <p>…</p>
    </Panel>
  );
}
```

## Do and don't

- Do use `panel` instead of building your own card.
- Don't nest panels inside panels; use `well` for inset areas.
