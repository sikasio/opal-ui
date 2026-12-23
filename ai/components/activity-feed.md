---json
{"name": "activity-feed", "exports": {"ActivityFeed": ["items"]}, "related": ["avatar", "notification-center"]}
---

## Use it for

A timeline of recent events on a record or a dashboard: calls, emails, changes.

## Not for

Unread alerts (use `notification-center`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ id; icon; tone?; title; meta?; time }[]` | required | Events, newest first; `tone` is a CSS colour such as `var(--op-sky)` |

## Example

```tsx
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Phone, EnvelopeSimple } from "@phosphor-icons/react";

export function DealActivity() {
  return (
    <ActivityFeed
      items={[
        { id: "1", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-sky)", title: "Call with Hana", meta: "Asked for annual terms", time: "8:15" },
        { id: "2", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: "Proposal sent", time: "Mon" },
      ]}
    />
  );
}
```

## Right to left

**Flips.** The icons and the line move to the right. Times stay readable as they are.

Nothing to pass. Write `time` in the page language.

## Do and don't

- Do use Opal tones for `tone`.
- Do keep `title` short and put details in `meta`.
- Don't use it for alerts people must act on; use `notification-center`.
