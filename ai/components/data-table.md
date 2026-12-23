---json
{"name": "data-table", "exports": {"DataTable": ["rows", "columns", "empty", "onRowClick"]}, "related": ["search-input", "status-pill", "empty-state"]}
---

## Use it for

The main list of records: deals, orders, people, with sorting.

## Not for

Very large data sets that need server paging; wrap it with your own paging.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `rows` | `T[]` | required | The records |
| `columns` | `Column<T>[]` | required | Columns, see below |
| `empty` | `ReactNode` |  | Shown when `rows` is empty; use `empty-state` |
| `onRowClick` | `(row: T) => void` |  | Opens a record, often in a `detail-drawer` |

`Column<T>`: `key`, `header`, `cell?(row)`, `sort?(row)` (makes the column sortable), `align?` (`"start" | "end"`), `className?`.

## Example

```tsx
import { DataTable } from "@/components/ui/data-table";
import { StatusPill } from "@/components/ui/status-pill";

type Deal = { id: string; name: string; value: number; stage: string };

export function Deals({ rows }: { rows: Deal[] }) {
  return (
    <DataTable
      rows={rows}
      columns={[
        { key: "name", header: "Deal", sort: (r) => r.name },
        { key: "stage", header: "Stage", cell: (r) => <StatusPill tone="info">{r.stage}</StatusPill> },
        { key: "value", header: "Value", align: "end", sort: (r) => r.value, cell: (r) => `$${r.value.toLocaleString()}` },
      ]}
    />
  );
}
```

## Right to left

**Flips.** The first column moves to the right and `align: "end"` moves to the left.

Nothing to pass. Translate `empty`.

## Do and don't

- Do add `sort` to columns people compare.
- Do use `align: "end"` for numbers.
- Don't build your own table for lists of records.
