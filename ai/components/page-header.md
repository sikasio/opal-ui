---json
{"name": "page-header", "exports": {"PageHeader": ["title", "eyebrow", "description", "actions"]}, "related": ["panel", "nav-pills"]}
---

## Use it for

The top of every screen: a small eyebrow, the title, a line of description and the main actions.

## Not for

Section titles inside a page (use the `panel` title).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | required | Page title; a string rises in letter by letter |
| `eyebrow` | `ReactNode` |  | Small text above the title |
| `description` | `ReactNode` |  | One line under the title |
| `actions` | `ReactNode` |  | Buttons on the end side |

## Example

```tsx
import { PageHeader } from "@/components/ui/page-header";

export function DealsHeader() {
  return <PageHeader eyebrow="Sales" title="Deals" description="Every open deal and where it stands." actions={<button>New deal</button>} />;
}
```

## Right to left

**Flips.** The title starts on the right and the actions move to the left.

Nothing to pass. The title rises word by word in Arabic.

## Do and don't

- Do use one per screen, at the top.
- Do keep one primary action in `actions`.
- Don't repeat the title in a panel right below it.
