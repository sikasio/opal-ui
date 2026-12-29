---json
{"name": "reorder-list", "exports": {"ReorderList": ["items", "onReorder", "children", "label", "handleLabel", "movedLabel", "disabled", "className", "rowClassName", "dir"]}, "related": ["stretch-switch", "save-bar", "pipeline-board"]}
---

## Use it for

A short list where the order matters: payment methods, form fields, menu items, stages. The row lifts when held, the others glide out of its way, and it lands softly.

## Not for

Moving cards between columns (use `pipeline-board`) or sorting a table by a column (use `data-table`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ id: string }[]` | required | The rows, in order. Any object with an `id` |
| `onReorder` | `(items) => void` | required | Called with the new order while dragging and after a key press |
| `children` | `(item, { held, index, move }) => ReactNode` | required | Draws one row; `move(-1)` and `move(1)` are for your own buttons |
| `label` | `(item) => string` | required | The row's name for screen readers |
| `handleLabel` | `(name) => string` | English text | Accessible name of the handle |
| `movedLabel` | `(name, place, total) => string` | English text | Read out after a move with the keys |
| `disabled` | `boolean` | `false` | Locks the order |
| `className` | `string` | | Extra classes on the list |
| `rowClassName` | `string` | | Extra classes on each row |
| `dir` | `"ltr" \| "rtl"` | | Reading direction, follows the page when not set |

## Example

```tsx
import { useState } from "react";
import { ReorderList } from "@/components/ui/reorder-list";

export function StageOrder() {
  const [stages, setStages] = useState([
    { id: "new", name: "New" },
    { id: "proposal", name: "Proposal" },
    { id: "won", name: "Won" },
  ]);
  return (
    <ReorderList items={stages} onReorder={setStages} label={(s) => s.name}>
      {(s) => <span className="text-sm font-semibold">{s.name}</span>}
    </ReorderList>
  );
}
```

## Right to left

**Flips.** The handle moves to the right; up and down stay the same.

Follows the page. Translate `handleLabel` and `movedLabel`.

## Do and don't

- Do give every item a stable `id`, never its index.
- Do save when the row is dropped or with a save button, since `onReorder` runs many times in one drag.
- Do add move up and move down buttons with `move` when people can't drag or use a keyboard.
- Don't use it for more than about 20 rows; dragging far is hard work.
