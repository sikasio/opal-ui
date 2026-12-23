---json
{"name": "confirm-dialog", "exports": {"ConfirmDialog": ["options", "onClose", "dir"]}, "related": ["toast", "detail-drawer"]}
---

## Use it for

Every "are you sure?" moment: deleting, closing a deal as lost, refunding. It can require a short reason.

## Not for

Forms with many fields (use `detail-drawer`) or plain messages (use `toast`).

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `options` | `ConfirmOptions \| null` | required | Opens the dialog when set, closes when `null` |
| `onClose` | `() => void` | required | Set `options` back to `null` here |
| `dir` | `"ltr" \| "rtl"` | the page | Reading direction |

`ConfirmOptions`: `title`, `description`, `confirmLabel`, `cancelLabel?`, `tone?` (`"default" | "danger"`), `reasonLabel?` (shows a required reason field), `reasonPlaceholder?`, `reasonError?`, `onConfirm(reason)`.

## Example

```tsx
import { useState } from "react";
import { ConfirmDialog, type ConfirmOptions } from "@/components/ui/confirm-dialog";

export function CloseDeal({ onLost }: { onLost: (reason: string) => void }) {
  const [o, setO] = useState<ConfirmOptions | null>(null);
  return (
    <>
      <button
        onClick={() =>
          setO({ title: "Close this deal as lost?", description: "It leaves the pipeline. You can reopen it later.", confirmLabel: "Close as lost", tone: "danger", reasonLabel: "Reason", onConfirm: onLost })
        }
      >
        Close deal
      </button>
      <ConfirmDialog options={o} onClose={() => setO(null)} />
    </>
  );
}
```

## Right to left

**Flips.** Text starts on the right and the buttons move to the left.

Follows the page; pass `dir` when only part of the page is right to left. Translate `cancelLabel` and `reasonError` too.

## Do and don't

- Do use one `ConfirmDialog` per screen and open it by setting `options`.
- Do use `tone: "danger"` for destructive actions.
- Don't close it yourself after `onConfirm`; it calls `onClose`.
