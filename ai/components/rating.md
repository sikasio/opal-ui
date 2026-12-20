---json
{"name": "rating", "exports": {"Rating": ["value", "count", "className"]}, "related": ["data-table", "avatar"]}
---

## Use it for

Showing an average star rating, such as for a provider or product.

## Not for

Letting the user pick a rating; this one only displays.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | Rating from 0 to 5, decimals fill partly |
| `count` | `number` |  | Number of reviews shown next to it |

## Example

```tsx
import { Rating } from "@/components/ui/rating";

export function ProviderScore() {
  return <Rating value={4.6} count={128} />;
}
```

## Do and don't

- Do pass the real average with decimals.
- Don't use it as an input.
