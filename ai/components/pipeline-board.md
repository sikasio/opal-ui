---json
{"name": "pipeline-board", "exports": {"PipelineBoard": ["columns", "cards", "onMove", "format", "empty"]}, "related": ["detail-drawer", "kpi-tile"]}
---

## Use it for

A sales pipeline or any board of stages where cards are dragged between columns.

## Not for

Read-only lists (use `data-table`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `columns` | `{ id; title; tone? }[]` | required | Stages in order |
| `cards` | `{ id; column; title; subtitle?; value?; footer? }[]` | required | Cards; `column` is a column id |
| `onMove` | `(cardId, columnId) => void` | required | Update your data here; the board is controlled |
| `format` | `(n: number) => string` |  | Formats card values and column totals |
| `empty` | `ReactNode` | `"Drop a deal here"` | Shown in a stage with no cards |

## Example

```tsx
import { useState } from "react";
import { PipelineBoard, type PipelineCard } from "@/components/ui/pipeline-board";

export function Pipeline() {
  const [cards, setCards] = useState<PipelineCard[]>([{ id: "d1", column: "lead", title: "Atlas Freight", value: 42750 }]);
  return (
    <PipelineBoard
      columns={[{ id: "lead", title: "Lead" }, { id: "won", title: "Won", tone: "var(--op-mint)" }]}
      cards={cards}
      onMove={(id, column) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, column } : c)))}
      format={(n) => `$${n.toLocaleString()}`}
    />
  );
}
```

## Right to left

**Flips.** The first stage sits on the right, and stages run the way you read.

Nothing to pass. Translate `empty`.

## Do and don't

- Do update state in `onMove`; without it cards snap back.
- Do pass `format` for money.
- Don't put full records on a card; open a `detail-drawer` for those.
