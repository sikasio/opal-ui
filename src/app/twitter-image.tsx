import { ogCard, ogSize } from "@/lib/og/card";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Opal UI by Sikasio: React dashboard components";

export default function Image() {
  return ogCard({ eyebrow: "Open source React kit", title: "Dashboard components, softly animated.", sub: "KPI tiles, charts, tables, a pipeline board, toasts, drawers and flow diagrams for CRM and admin apps." });
}
