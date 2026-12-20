export type GuidelineTopic = "setup" | "colors" | "surfaces" | "motion" | "rtl" | "layout";
export type TemplateName = "sales" | "operations";
export const GUIDELINE_TOPICS: GuidelineTopic[] = ["setup", "colors", "surfaces", "motion", "rtl", "layout"];
export const TEMPLATE_NAMES: TemplateName[] = ["sales", "operations"];

export interface GuideMeta {
  name: string;
  /** Each exported component and the props the guide documents. */
  exports: Record<string, string[]>;
  related: string[];
}
