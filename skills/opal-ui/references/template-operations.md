# Operations admin template

An admin for a services marketplace: requests, orders, providers and join requests, in Arabic and English. Live at https://opalui.sikasio.com/dashboard (demo data). Source for reference: https://github.com/sikasio/opal-ui/tree/main/src/app/(dashboard).

The template uses its own copies of some pieces, so rebuild it from registry components:

1. **Shell:** a `side-dock` on the start edge (vertical on desktop, horizontal at the bottom on mobile) for Overview, Orders, Applications, Providers and Audit, with badges for pending items.
2. **Header:** a `page-header` on every screen with an eyebrow, the title, one line and the main action.
3. **Overview:** four `kpi-tile`s, a `panel` with a `bar-chart` of requests, a `panel` with a `gauge`, and a `panel` with a `flow-diagram` of live order stages (pass `dir="rtl"` in Arabic and `ink="#fff"` on deep tones).
4. **Lists:** each list screen is a `panel` with `search-input` and `segmented-control` above a `data-table`; statuses use `status-pill`; empty lists show `empty-state`.
5. **Records:** rows open a `detail-drawer` (`side="end"`); approve, reject and refund go through `confirm-dialog` with a required reason; results show as a `toast`.
6. **Language:** switch `dir` and `lang` on `<html>` between Arabic and English; everything flips. Use logical classes in your own layout code.

Install the pieces:

```bash
npx shadcn@latest add https://opalui.sikasio.com/r/opal-theme.json https://opalui.sikasio.com/r/side-dock.json https://opalui.sikasio.com/r/page-header.json https://opalui.sikasio.com/r/kpi-tile.json https://opalui.sikasio.com/r/panel.json https://opalui.sikasio.com/r/bar-chart.json https://opalui.sikasio.com/r/gauge.json https://opalui.sikasio.com/r/flow-diagram.json https://opalui.sikasio.com/r/search-input.json https://opalui.sikasio.com/r/segmented-control.json https://opalui.sikasio.com/r/data-table.json https://opalui.sikasio.com/r/status-pill.json https://opalui.sikasio.com/r/empty-state.json https://opalui.sikasio.com/r/detail-drawer.json https://opalui.sikasio.com/r/confirm-dialog.json https://opalui.sikasio.com/r/toast.json
```
