/** Announcements, newest first. The first title shows on the home page. */
export interface Release {
  date: string;
  title: string;
  intro: string;
  changes: { title: string; text: string; href?: string; link?: string }[];
}

export const releases: Release[] = [
  {
    date: "2026-12-31",
    title: "Opal has its own font",
    intro: "Opal UI Sans is one font for English and Arabic, based on Urbanist and Tajawal.",
    changes: [
      {
        title: "Opal UI Sans",
        text: "Arabic is now the same height and thickness as the English beside it, in every weight. One command puts the font in your project, so it also works offline.",
        href: "/components/installation",
        link: "Add the font",
      },
      {
        title: "Numbers that line up",
        text: "Numbers in tables and lists now have equal width, so columns are easy to compare. Big numbers on tiles keep their normal, tight spacing.",
        href: "/components/data-display/data-table",
        link: "See the table",
      },
    ],
  },
  {
    date: "2026-12-29",
    title: "Settings screens that feel alive",
    intro: "Three new components for the pages where people change things.",
    changes: [
      {
        title: "Save bar",
        text: "It rises when something is unsaved. Try to leave and it shakes, harder each time. The third try turns the whole page red in a wave, the fourth deep red. Save or undo, and you go on to where you were heading.",
        href: "/components/feedback/save-bar",
        link: "Try to leave",
      },
      {
        title: "Reorder list",
        text: "Hold the dots and the row lifts while the others glide out of its way. It works with a mouse, a finger and the arrow keys.",
        href: "/components/inputs/reorder-list",
        link: "Drag a row",
      },
      {
        title: "Stretch switch",
        text: "The thumb stretches to its new side and a cross turns into a check. A locked switch shakes and lets you say why.",
        href: "/components/inputs/stretch-switch",
        link: "Flip it",
      },
    ],
  },
  {
    date: "2026-12-23",
    title: "Opal now checks your AI's code",
    intro: "Two developers asked for the same thing after our launch, so we built it.",
    changes: [
      {
        title: "Sweep",
        text: "A wave of soft light that crosses a card or the whole page and leaves the new content behind it. Add gravity and particles for a big moment, tune everything with sliders, then copy the code.",
        href: "/components/foundation/sweep",
        link: "Play with it",
      },
      {
        title: "Checks that draw themselves",
        text: "In a toast, the dot settles into place and the check draws itself. Use the same mark anywhere with the new Status mark.",
        href: "/components/feedback/status-mark",
        link: "See the status mark",
      },
      {
        title: "Opal motion for your AI",
        text: "The MCP server and the skill now describe Opal's animations by name, with exact timing and curves, so what your AI adds moves like the rest.",
        href: "/components/mcp",
        link: "Connect the MCP server",
      },
      {
        title: "Every component in Arabic",
        text: "Each component page now switches between English and Arabic, so you can see what flips and what stays. There is a full right to left guide, and your AI follows it: check_code points out classes that would sit on the wrong side. It also shows the three things that break Arabic text, and how to fix them.",
        href: "/components/right-to-left",
        link: "Read the guide",
      },
      {
        title: "Wrong props get caught",
        text: "The MCP server has a new tool, check_code. Your AI sends it the file it wrote and hears about props that do not exist, missing props, wrong values and wrong imports, each with a fix.",
        href: "/components/mcp#check-code",
        link: "See how it works",
      },
      {
        title: "Props as a schema",
        text: "Your AI can now ask for a component's props as JSON, with types, required props and allowed values. The schema is read from the components, so it matches the code you install.",
        href: "/components/mcp",
        link: "Connect the MCP server",
      },
      {
        title: "Do and don't on every component",
        text: "Each component page now shows how to use it well and what to avoid.",
        href: "/components/data-display/kpi-tile#do-and-dont",
        link: "See the KPI tile",
      },
      {
        title: "A smoother bar chart",
        text: "Point at a bar and the highlight fills it from the bottom up. Run the add command again to get it.",
        href: "/components/charts/bar-chart",
        link: "Try the bar chart",
      },
    ],
  },
];
