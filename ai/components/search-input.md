---json
{"name": "search-input", "exports": {"SearchInput": ["value", "onChange", "placeholder", "label", "className", "clearLabel"]}, "related": ["data-table", "segmented-control"]}
---

## Use it for

Filtering a list or table as the user types.

## Not for

Site-wide search with results in a menu.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | required | Current text |
| `onChange` | `(v: string) => void` | required | Called on every change and on clear |
| `placeholder` | `string` |  | Hint text |
| `label` | `string` |  | Accessible name |
| `clearLabel` | `string` | `"Clear search"` | Accessible name of the clear button |

## Example

```tsx
import { useState } from "react";
import { SearchInput } from "@/components/ui/search-input";

export function DealSearch() {
  const [q, setQ] = useState("");
  return <SearchInput label="Search deals" placeholder="Search by name or company" value={q} onChange={setQ} />;
}
```

## Right to left

**Flips.** The magnifier moves to the right and the clear button to the left.

Nothing to pass. Translate `placeholder`, `label` and `clearLabel`.

## Do and don't

- Do give it a `label` when there is no visible label.
- Do filter on the client for short lists and debounce for server calls.
- Don't rely on the placeholder alone to say what it searches.
