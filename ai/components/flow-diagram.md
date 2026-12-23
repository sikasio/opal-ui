---json
{"name": "flow-diagram", "exports": {"FlowDiagram": ["nodes", "edges", "width", "height", "className", "pulse", "pulseDuration", "pulseLength", "pulseGlow", "pulseStagger", "lineStyle", "lineWidth", "radius", "animateIn", "hubStyle", "onNodeClick", "dir"]}, "related": ["kpi-tile", "panel"]}
---

## Use it for

Showing how things move between steps, live: order stages, a sync between tools, an automation.

## Not for

Charts of numbers over time.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `nodes` | `FlowNode[]` | required | Positioned on a `width` × `height` grid |
| `edges` | `FlowEdge[]` | required | Lines between node ids |
| `width, height` | `number` | 640, 320 | The drawing grid; it scales to fit |
| `pulse` | `boolean` | `true` | Pulses along active lines |
| `pulseDuration` | `number` | `2.6` | Seconds per pulse; smaller is faster |
| `pulseLength` | `number` | `12` | Pulse length |
| `pulseGlow` | `boolean` | `true` | Soft glow on pulses |
| `pulseStagger` | `number` | `0.35` | Delay between lines |
| `lineStyle` | `"solid" \| "dashed"` | `"solid"` | Line style |
| `lineWidth` | `number` | `1.5` | Line width |
| `radius` | `number` | `14` | Corner roundness |
| `animateIn` | `boolean` | `true` | Draw the lines in |
| `hubStyle` | `"minimal" \| "soft" \| "ring" \| "glow"` | `"minimal"` | Look of hub nodes |
| `onNodeClick` | `(node) => void` |  | Makes nodes buttons |
| `dir` | `"ltr" \| "rtl"` |  | `rtl` mirrors the layout |

`FlowNode`: `id`, `x`, `y`, `label`, `sublabel?`, `icon?`, `tone?` (CSS colour), `kind?` (`"pill" | "hub" | "card"`), `meta?` (count chip), `badge?`, `ink?` (text colour on the tone; by default a dark shade of it, or a light one on dark tones). `FlowEdge`: `from`, `to`, `tone?`, `active?`, `reverse?`, `axis?`.

## Example

```tsx
import { FlowDiagram } from "@/components/ui/flow-diagram";

export function OrderFlow() {
  return (
    <FlowDiagram
      width={640}
      height={200}
      nodes={[
        { id: "new", x: 90, y: 100, label: "New", tone: "var(--op-sky)", meta: 7 },
        { id: "hub", x: 320, y: 100, label: "Assigned", kind: "hub" },
        { id: "done", x: 550, y: 100, label: "Completed", tone: "var(--op-mint)", meta: 18 },
      ]}
      edges={[{ from: "new", to: "hub", active: true }, { from: "hub", to: "done", active: true }]}
    />
  );
}
```

## Right to left

**Flips.** The layout is mirrored, so the first step sits on the right.

Pass `dir="rtl"`. It does not follow the page. Keep the same `x` values; they are mirrored for you.

## Do and don't

- Do set `active` only on lines that have something moving.
- Do leave `ink` out unless you need one exact colour: it follows the tone and stays readable.
- Don't light up every line; when everything moves, nothing stands out.
