import type { TeacssPluginContext, UserConfig } from "@teacss/core";

export interface ServerSettings {
  root: string | string[] | undefined;
  colorPreview: boolean;
  remToPxPreview: boolean;
  remToPxRatio: number;
  syntaxHighlight: boolean;
  strictAnnotationMatch: boolean;
  unmatchedDiagnostics: boolean;
  autocompleteMatchType: "prefix" | "fuzzy";
  autocompleteStrict: boolean;
  autocompleteMaxItems: number;
}

export const defaultSettings: ServerSettings = {
  root: undefined,
  colorPreview: false,
  remToPxPreview: true,
  remToPxRatio: 16,
  syntaxHighlight: true,
  strictAnnotationMatch: false,
  unmatchedDiagnostics: true,
  autocompleteMatchType: "prefix",
  autocompleteStrict: false,
  autocompleteMaxItems: 1000,
};

export type UnoContext = TeacssPluginContext<UserConfig<any>>;

export interface MatchedPosition {
  start: number;
  end: number;
  text: string;
}
