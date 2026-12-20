# Sales CRM template

A one page sales dashboard. Live at https://opalui.sikasio.com/templates/sales. Source for reference: https://github.com/sikasio/opal-ui/tree/main/src/app/templates/sales (`sales-dashboard.tsx`, sample data in `data.ts`).

The template is not installable as one piece. Rebuild it from registry components, section by section:

1. **Top bar:** the app name, `nav-pills` for Overview, Deals, Contacts and Reports, a `live-pill` with people online, and a `notification-center` bell at the end.
2. **KPI strip:** four `kpi-tile`s in a row (`sky`, `mint`, `lemon`, `coral`) for new leads, revenue, win rate and open deals, each with a mini chart and `index` 0 to 3.
3. **Charts row:** a `panel` with a `bar-chart` of new deals per day, a `panel` with a `gauge` for pipeline health, and a `panel` with a leaderboard of reps (`avatar` plus `bar-list`).
4. **Pipeline:** a full width `panel` with a `pipeline-board` (Lead, Qualified, Proposal, Negotiation, Won), money formatted with `format`.
5. **Deals table:** a `panel` with `search-input` and `segmented-control` (All, Open, Won, Lost) in its action area, and a `data-table` with sortable name, stage (`status-pill`), owner (`avatar`) and value columns.
6. **Lead sources and activity:** a `panel` with a `bar-list` of sources next to a `panel` with an `activity-feed`.

Install everything the template uses:

```bash
npx shadcn@latest add https://opalui.sikasio.com/r/opal-theme.json https://opalui.sikasio.com/r/nav-pills.json https://opalui.sikasio.com/r/live-pill.json https://opalui.sikasio.com/r/notification-center.json https://opalui.sikasio.com/r/kpi-tile.json https://opalui.sikasio.com/r/panel.json https://opalui.sikasio.com/r/bar-chart.json https://opalui.sikasio.com/r/gauge.json https://opalui.sikasio.com/r/avatar.json https://opalui.sikasio.com/r/bar-list.json https://opalui.sikasio.com/r/pipeline-board.json https://opalui.sikasio.com/r/search-input.json https://opalui.sikasio.com/r/segmented-control.json https://opalui.sikasio.com/r/data-table.json https://opalui.sikasio.com/r/status-pill.json https://opalui.sikasio.com/r/activity-feed.json
```

Layout: a centered column about 1400px wide, sections spaced 24px apart, panels in a 12 column grid that stacks on mobile.
