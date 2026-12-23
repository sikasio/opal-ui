---json
{"name": "side-dock", "exports": {"SideDock": ["items", "value", "onSelect", "orientation", "label", "className"]}, "related": ["nav-pills", "page-header"]}
---

## Use it for

The main app navigation as a dark icon rail, vertical on desktop and horizontal on mobile.

## Not for

Secondary navigation inside a page (use `nav-pills`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ value; label; icon; href?; badge? }[]` | required | Items; `icon` is a Phosphor icon component, `label` shows as a tooltip |
| `value` | `string` | required | The active item |
| `onSelect` | `(value: string) => void` |  | Called for items without `href` |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Layout |
| `label` | `string` |  | Accessible name |

## Example

```tsx
import { SideDock } from "@/components/ui/side-dock";
import { House, Handshake, Users } from "@phosphor-icons/react";

export function AppDock({ current }: { current: string }) {
  return (
    <SideDock
      label="Main"
      value={current}
      items={[{ value: "home", label: "Overview", icon: House, href: "/" }, { value: "deals", label: "Deals", icon: Handshake, href: "/deals", badge: 3 }, { value: "people", label: "People", icon: Users, href: "/people" }]}
    />
  );
}
```

## Right to left

**Flips.** Badges and tooltips move to the other side.

Put the dock at the start of the page with `start-0`, not `left-0`.

## Do and don't

- Do pass icon components, not elements.
- Do keep it to about seven items.
- Don't write long labels; each one has to fit in a tooltip.
