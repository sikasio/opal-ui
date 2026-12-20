/** Open source libraries the components are built on, shown under "Built with". */
export interface Library {
  name: string;
  role: string;
  url: string;
  /** True when the shadcn CLI installs it with the component. */
  auto: boolean;
}

const known: Record<string, Omit<Library, "auto">> = {
  motion: { name: "Motion", role: "Animation and layout transitions", url: "https://motion.dev" },
  "@phosphor-icons/react": { name: "Phosphor Icons", role: "The icons", url: "https://phosphoricons.com" },
  sonner: { name: "Sonner", role: "The toast engine under the Opal styling", url: "https://sonner.emilkowal.ski" },
};

/** Libraries for one component: its npm dependencies, then what every Opal component needs. */
export function librariesFor(deps: string[]): Library[] {
  const installed = deps.map((d) => ({ ...(known[d] ?? { name: d, role: "Dependency", url: `https://www.npmjs.com/package/${d}` }), auto: true }));
  return [
    ...installed,
    { name: "shadcn/ui", role: "Copies the component into your project", url: "https://ui.shadcn.com", auto: false },
    { name: "Tailwind CSS", role: "Styling, with Opal's theme tokens", url: "https://tailwindcss.com", auto: false },
  ];
}
