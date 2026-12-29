---json
{"name": "save-bar", "exports": {"SaveBar": ["show", "message", "guard", "onSave", "onUndo", "canSave", "tint", "labels", "className", "area", "dir"]}, "related": ["stretch-switch", "confirm-dialog", "toast"]}
---

## Use it for

Settings and long forms with a save button. The bar rises when something is unsaved. If someone tries to leave, it shakes, harder each time; the third try turns the whole page red in a wave and the fourth deep red. Then they save or undo, and go on to where they were heading.

## Not for

Settings that save by themselves (use a `toast`) or one risky action (use `confirm-dialog`).

## Props

Call `useLeaveGuard(active, options)` for the guard, then give it to `SaveBar`.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `show` | `boolean` | required | True while something is unsaved |
| `message` | `string` | required | What is unsaved, such as "2 unsaved changes" |
| `guard` | `LeaveGuard` | | From `useLeaveGuard`; without it the bar never blocks |
| `onSave` | `() => void` | required | Call `guard.resume()` in it once saved |
| `onUndo` | `() => void` | required | Call `guard.resume()` in it |
| `canSave` | `boolean` | `true` | False while the form has errors |
| `tint` | `boolean` | `true` | Turn the page red from the third try |
| `labels` | `Partial<SaveBarLabels>` | English text | `save`, `undo`, `saveAndGo`, `undoAndGo`, `fix`, and `blocked` with one line per try |
| `className` | `string` | | Extra classes; the bar is sticky at the bottom by default |
| `area` | `RefObject<HTMLElement>` | closest `<main>` | The part of the page that shakes with the bar |
| `dir` | `"ltr" \| "rtl"` | | Reading direction, follows the page when not set |

`useLeaveGuard` options: `navigate`, your router's push, and `watch` (`true`), which stops links, page forms, the back button and reloads. The guard has `block(go)` for your own moves such as tabs, `stay()` for every edit, and `resume()` for a save or an undo.

## Example

```tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SaveBar, useLeaveGuard } from "@/components/ui/save-bar";

export function CompanyName({ saved, save }: { saved: string; save: (name: string) => Promise<void> }) {
  const router = useRouter();
  const [name, setName] = useState(saved);
  const changed = name !== saved;
  const guard = useLeaveGuard(changed, { navigate: router.push });
  return (
    <>
      <input aria-label="Company name" value={name} onChange={(e) => { guard.stay(); setName(e.target.value); }} />
      <SaveBar
        show={changed}
        guard={guard}
        message="1 unsaved change"
        onSave={async () => { await save(name); guard.resume(); }}
        onUndo={() => { guard.resume(); setName(saved); }}
      />
    </>
  );
}
```

## Right to left

**Flips.** The message starts on the right and the buttons sit on the left.

Follows the page. Translate `message` and every line in `labels`.

## Do and don't

- Do call `guard.stay()` on every edit, so the page calms down and the old destination is forgotten.
- Do install the current `opal-theme`; the red page lives in it. Without it the bar still shakes and turns red.
- Do keep one save bar on a page.
- Don't set `tint` for small things like a filter; keep the red page for work people would hate to lose.
- Don't promise that nothing gets lost: browsers show their own warning on reload and let a second back press through.
