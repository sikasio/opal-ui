---json
{"name": "avatar", "exports": {"Avatar": ["name", "src", "size", "className"], "AvatarStack": ["names", "max", "size"]}, "related": ["activity-feed", "data-table"]}
---

## Use it for

A person in a table, card or feed; a stack for teams.

## Not for

Logos or icons.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | required | Used for the initials, the tint and the label |
| `src` | `string \| null` |  | Photo; initials show without it |
| `size` | `"sm" \| "md" \| "lg"` |  | Size |
| `names` | `string[]` | required (stack) | People in an `AvatarStack` |
| `max` | `number` |  | How many show before a +N |

## Example

```tsx
import { Avatar, AvatarStack } from "@/components/ui/avatar";

export function Owner() {
  return (
    <div className="flex items-center gap-3">
      <Avatar name="Hana Saleh" size="sm" />
      <AvatarStack names={["Omar Haddad", "Mona Adel", "Youssef Ali", "Dina Fathy"]} max={3} />
    </div>
  );
}
```

## Right to left

**Flips.** Stacks overlap from the right. Two Arabic initials are kept apart, so they do not join into one word.

Nothing to pass.

## Do and don't

- Do always pass `name`, even with a photo.
- Don't set the tint yourself; it comes from the name.
