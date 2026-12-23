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

/** What one prop of a component accepts, read from its TypeScript types. */
export interface PropRule {
  type: string;
  required: boolean;
  /** Set when a plain value can be checked. */
  kind?: "string" | "number" | "boolean" | "enum" | "function";
  values?: string[];
}

/** What one registry file exports. */
export interface ComponentRules {
  /** Every value, components or not. */
  exports: string[];
  types: string[];
  components: Record<string, Record<string, PropRule>>;
}
