"use client";

import { createContext, useContext } from "react";

export type Lang = "en" | "ar";

const PreviewLang = createContext<Lang>("en");
export const PreviewLangProvider = PreviewLang.Provider;
export const usePreviewLang = () => useContext(PreviewLang);

/** Picks the word for the language on show. */
export type Say = (en: string, ar: string) => string;
export interface PreviewProps {
  t: Say;
  dir: "ltr" | "rtl";
}
