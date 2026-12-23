---json
{"name": "palette-picker", "exports": {"PalettePicker": ["options", "value", "onChange", "label"]}, "related": ["theme-toggle"]}
---

## Use it for

Letting users pick the colour palette in settings.

## Not for

Light and dark (use `theme-toggle`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `options` | `{ id; label; colors }[]` | required | Palettes; `id` is a `data-palette` value |
| `value` | `string` | required | The current palette id |
| `onChange` | `(id: string) => void` | required | Set `data-palette` on `<html>` here |
| `label` | `string` |  | Accessible name |

## Example

```tsx
import { useState } from "react";
import { PalettePicker } from "@/components/ui/palette-picker";

export function Appearance() {
  const [v, setV] = useState("opal");
  return (
    <PalettePicker
      value={v}
      onChange={(id) => {
        document.documentElement.dataset.palette = id;
        setV(id);
      }}
      options={[{ id: "opal", label: "Opal", colors: ["#a99ff8", "#7fe0d6", "#ffd98a"] }, { id: "ocean", label: "Ocean", colors: ["#2a6f9a", "#8fd9ff", "#7fe0d6"] }]}
    />
  );
}
```

## Right to left

**Flips.** The first swatch card sits on the right.

Nothing to pass. Translate each `label`.

## Do and don't

- Do use the real palette ids: opal, mono, pastel, ocean, sage, teal.
- Do save the choice so it survives a reload.
- Don't make up palette ids; the theme only knows these six.
