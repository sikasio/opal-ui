---json
{ "name": "toast", "exports": { "OpalToaster": ["position", "dir", "expand", "visibleToasts", "duration", "gap", "id", "offset", "mobileOffset", "closeButton", "toastOptions", "className"] }, "related": ["status-mark", "confirm-dialog", "notification-center"] }
---

## Use it for

Short results of an action: "Saved", "Invoice sent to Dana", "Upload failed". Also loading states that resolve, with `toast.promise`.

## Not for

Questions or choices (use `confirm-dialog`) or a history of events (use `notification-center`).

## Props

Mount `<OpalToaster />` once near the root, then call `toast` anywhere.

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `position` | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `"bottom-center"` | Where toasts stack |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Reading direction; auto follows the page |
| `expand` | `boolean` | `true` | Stack toasts in a column instead of piling them |
| `visibleToasts` | `number` | `4` | How many show at once |
| `duration` | `number` | `4000` | Milliseconds before a toast closes |
| `gap` | `number` | `10` | Space between stacked toasts |
| `id` | `string` | | Name this toaster when a page has more than one; pass `toasterId` to `toast()` |
| `offset`, `mobileOffset` | sonner offset | | Distance from the edge |

Calls: `toast("Text")`, `toast.success()`, `toast.error()`, `toast.info()`, `toast.warning()`, `toast.loading()`, `toast.promise(promise, { loading, success, error })`. Options: `description`, `action: { label, onClick }`.

## Example

```tsx
import { OpalToaster, toast } from "@/components/ui/toast";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <OpalToaster position="bottom-center" />
    </>
  );
}

export function SaveButton({ save }: { save: () => Promise<void> }) {
  return <button onClick={() => toast.promise(save(), { loading: "Saving changes", success: "All changes saved", error: "Could not save. Try again." })}>Save</button>;
}
```

## Right to left

**Flips.** The icon moves to the right and the action to the left.

Follows the page. Use `top-center` or `bottom-center`, which suit both directions.

## Do and don't

- Do mount one `OpalToaster` and import `toast` from the same file.
- Do leave the icon alone: it draws itself when the toast lands, and again when a promise resolves.
- Do write calm, specific messages with no exclamation marks.
- Don't use toasts for errors the user must fix in a form; show those next to the field.
