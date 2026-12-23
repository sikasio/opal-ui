---json
{"name": "notification-center", "exports": {"NotificationCenter": ["items", "onRead", "onReadAll", "title", "empty", "align", "readAllLabel", "unreadLabel"]}, "related": ["toast", "activity-feed"]}
---

## Use it for

The bell in a header with an unread count and a panel of notices.

## Not for

One-off results of an action (use `toast`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ id; title; body?; time; icon?; tone?; read? }[]` | required | Notices, newest first |
| `onRead` | `(id: string) => void` | required | Mark one as read |
| `onReadAll` | `() => void` | required | Mark all as read |
| `title` | `string` |  | Panel title |
| `empty` | `ReactNode` |  | Shown when there are no notices |
| `readAllLabel` | `string` | `"Mark all read"` | Text of the button that marks everything read |
| `unreadLabel` | `string` | `"unread"` | Read out after the number of unread notices |
| `align` | `"start" \| "end"` |  | Which side the panel opens to |

## Example

```tsx
import { useState } from "react";
import { NotificationCenter } from "@/components/ui/notification-center";

export function Bell() {
  const [items, setItems] = useState([{ id: "n1", title: "New lead from the website", time: "2m" }]);
  return (
    <NotificationCenter
      items={items}
      onRead={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
      onReadAll={() => setItems((xs) => xs.map((x) => ({ ...x, read: true })))}
    />
  );
}
```

## Right to left

**Flips.** The panel opens from the matching corner and text starts on the right.

Nothing to pass. Translate `title`, `empty`, `readAllLabel` and `unreadLabel`.

## Do and don't

- Do keep `read` in your state so the count is right.
- Do use `align="end"` when the bell sits at the end of the header.
- Don't put more than one on a page.
