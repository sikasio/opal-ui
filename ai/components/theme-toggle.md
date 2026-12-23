---json
{"name": "theme-toggle", "exports": {"ThemeToggle": ["theme", "onChange", "label", "className"]}, "related": ["palette-picker"]}
---

## Use it for

The light and dark switch in a header.

## Not for

Choosing a palette (use `palette-picker`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `theme` | `"light" \| "dark"` | required | The current theme |
| `onChange` | `(next) => void` | required | Called with the next theme; set `data-theme` on `<html>` here |
| `label` | `(next) => string` |  | Accessible label for each state |

## Example

```tsx
import { useState } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function HeaderTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  return (
    <ThemeToggle
      theme={theme}
      onChange={(next) => {
        document.documentElement.dataset.theme = next;
        setTheme(next);
      }}
    />
  );
}
```

## Right to left

**Same in both.** The sun and the moon are not mirrored.

Translate `label`.

## Do and don't

- Do set `data-theme` on `<html>` in `onChange`; Opal colours read it.
- Do save the choice (a cookie) so the page loads in the right theme.
- Don't show it next to another theme control.
