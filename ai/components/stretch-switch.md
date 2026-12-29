---json
{"name": "stretch-switch", "exports": {"StretchSwitch": ["checked", "onChange", "label", "disabled", "locked", "onLockedPress", "className", "dir"]}, "related": ["reorder-list", "save-bar"]}
---

## Use it for

Turning one setting on or off. The thumb stretches toward its new side, then settles, and a cross turns into a check, so the state never depends on colour alone.

## Not for

Choosing between views (use `segmented-control`) or agreeing to something in a form (use a checkbox).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean` | required | On or off |
| `onChange` | `(checked: boolean) => void` | required | Called with the new state |
| `label` | `string` | required | Accessible name: what it turns on |
| `disabled` | `boolean` | `false` | Greyed out, takes no press |
| `locked` | `boolean` | `false` | Shows a lock; a press shakes it instead of switching |
| `onLockedPress` | `() => void` | | Called when a locked switch is pressed, so you can say why |
| `className` | `string` | | Extra classes |
| `dir` | `"ltr" \| "rtl"` | | Reading direction, follows the page when not set |

## Example

```tsx
import { useState } from "react";
import { StretchSwitch } from "@/components/ui/stretch-switch";

export function Reminders() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-semibold">Email reminders</span>
      <StretchSwitch checked={on} onChange={setOn} label="Email reminders" />
    </div>
  );
}
```

## Right to left

**Flips.** On is at the left, and the thumb stretches that way. The check itself stays.

Follows the page. Nothing to pass.

## Do and don't

- Do show what it turns on next to it, in words; `label` is only for screen readers.
- Do use `locked` with `onLockedPress` when something else has to happen first, and show the reason near the switch.
- Don't use `disabled` when people will wonder why; use `locked` and tell them.
