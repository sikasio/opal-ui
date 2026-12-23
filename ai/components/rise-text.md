---json
{"name": "rise-text", "exports": {"RiseText": ["text", "as", "by", "delay", "className", "letterClassName"]}, "related": ["page-header"]}
---

## Use it for

Headlines that rise in letter by letter or word by word.

## Not for

Body text or text that changes often.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | `string` | required | The text |
| `as` | `ElementType` |  | Element to render, such as `"h1"` |
| `by` | `"letter" \| "word"` | `"letter"`, or `"word"` for Arabic | Animate each letter or each word |
| `delay` | `number` |  | Seconds before it starts |

## Example

```tsx
import { RiseText } from "@/components/ui/rise-text";

export function Hero() {
  return <RiseText as="h1" text="Good morning, Hana" className="text-4xl font-semibold" />;
}
```

## Right to left

**Flips.** Arabic letters join, so Arabic text rises word by word on its own.

The text keeps its own reading order: an English headline on an Arabic page still reads left to right.

Nothing to pass. Never force `by="letter"` on Arabic.

## Do and don't

- Do use `by="word"` for long lines.
- Don't use it on more than one or two lines per screen.
