---json
{"name": "segmented-control", "exports": {"SegmentedControl": ["value", "onChange", "segments", "label", "size", "dir"]}, "related": ["nav-pills", "data-table"]}
---

## Use it for

Switching between a few views or filters of the same list: All, Open, Won, Lost.

## Not for

Page navigation (use `nav-pills` or `side-dock`) or more than about five options.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | required | The selected segment |
| `onChange` | `(v) => void` | required | Called with the new value |
| `segments` | `{ value; label; icon?; count? }[]` | required | The options; `icon` shows before the label, `count` shows a small number |
| `label` | `string` | required | Accessible name of the group |
| `size` | `"sm" \| "md"` | `"md"` | Height |
| `dir` | `"ltr" \| "rtl"` |  | Reading direction, follows the page when not set |

## Example

```tsx
import { useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";

export function DealFilter() {
  const [v, setV] = useState("open");
  return (
    <SegmentedControl
      label="Deal status"
      value={v}
      onChange={setV}
      segments={[{ value: "all", label: "All", count: 42 }, { value: "open", label: "Open", count: 18 }, { value: "won", label: "Won" }]}
    />
  );
}
```

## Right to left

**Flips.** The first tab sits on the right and the arrow keys follow.

Nothing to pass. Keep the same order of `segments`.

## Do and don't

- Do keep it controlled with `value` and `onChange`.
- Do give it a `label` for screen readers.
- Don't use it for more than five or six options.
