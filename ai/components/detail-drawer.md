---json
{"name": "detail-drawer", "exports": {"DetailDrawer": ["open", "onClose", "title", "description", "children", "footer", "side", "dir", "size", "closeOnBackdrop", "closeLabel"]}, "related": ["data-table", "confirm-dialog"]}
---

## Use it for

Showing or editing one record without leaving the list: a deal, an order, a person.

## Not for

Short confirmations (use `confirm-dialog`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | required | Shows the drawer |
| `onClose` | `() => void` | required | Called on Escape, the close button and the backdrop |
| `title` | `ReactNode` | required | Header title |
| `description` | `ReactNode` |  | Line under the title |
| `children` | `ReactNode` | required | Body, scrolls |
| `footer` | `ReactNode` |  | Buttons at the bottom |
| `side` | `"start" \| "end" \| "left" \| "right" \| "top" \| "bottom"` | `"end"` | Edge it slides from; start and end follow the reading direction |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Reading direction of the panel |
| `size` | `number \| string` | 460px / 560px | Width for side drawers, height for top and bottom |
| `closeOnBackdrop` | `boolean` | `true` | Close when the backdrop is clicked |
| `closeLabel` | `string` | `"Close"` | Accessible name of the close button |

## Example

```tsx
import { useState } from "react";
import { DetailDrawer } from "@/components/ui/detail-drawer";

export function DealDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open Atlas Freight</button>
      <DetailDrawer open={open} onClose={() => setOpen(false)} title="Atlas Freight" description="Negotiation" footer={<button onClick={() => setOpen(false)}>Mark as won</button>}>
        <p>Value: $42,750</p>
      </DetailDrawer>
    </>
  );
}
```

## Right to left

**Flips.** `side="end"` opens from the left and `side="start"` from the right.

Follows the page; pass `dir` when only part of the page is right to left. Translate `closeLabel`. Never use `side="left"` or `side="right"` for this.

## Do and don't

- Do open it from `onRowClick` of a `data-table`.
- Do set `closeOnBackdrop={false}` for forms with unsaved input.
- Do use `side="bottom"` for a sheet on mobile.
- Don't open one drawer from inside another.
