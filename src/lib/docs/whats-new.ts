/** Announcements, newest first. The first title shows on the home page. */
export interface Release {
  date: string;
  title: string;
  intro: string;
  changes: { title: string; text: string; href?: string; link?: string }[];
}

export const releases: Release[] = [
  {
    date: "2026-12-23",
    title: "Opal now checks your AI's code",
    intro: "Two developers asked for the same thing after our launch, so we built it.",
    changes: [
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
