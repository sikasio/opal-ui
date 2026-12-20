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
| `by` | `"letter" \| "word"` | `"letter"` | Animate each letter or each word |
| `delay` | `number` |  | Seconds before it starts |

## Example

```tsx
import { RiseText } from "@/components/ui/rise-text";

export function Hero() {
  return <RiseText as="h1" text="Good morning, Hana" className="text-4xl font-semibold" />;
}
```

## Do and don't

- Do use `by="word"` for long lines and Arabic.
- Don't use it on more than one or two lines per screen.
