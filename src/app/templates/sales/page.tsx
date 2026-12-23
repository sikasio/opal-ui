import { SkipLink } from "@/components/site/skip-link";
import { SalesDashboard } from "./sales-dashboard";

export const metadata = {
  title: "Sales CRM dashboard template",
  alternates: { canonical: "/templates/sales" },
  description: "A sales CRM dashboard built with Opal UI: KPI strip, revenue chart, pipeline board, deals and activity.",
};

export default function SalesTemplatePage() {
  return (
    <>
      <SkipLink />
      <SalesDashboard />
    </>
  );
}
