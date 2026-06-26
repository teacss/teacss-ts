// Shared DTOs for the inspector HTTP API. Imported by the node server (`src/`)
// and the React client (`client/`) so both halves agree on the wire shape.

/** A single matched token (utility/class) and what it produced. */
export interface MatchedToken {
  /** The raw token as written in source, e.g. `bg-color:red-500`. */
  token: string;
  /** The generated CSS declarations (rule bodies joined), for preview. */
  css: string;
  /** How many times the token resolved across the analyzed input. */
  count: number;
  /** A coarse family used to group tokens in the UI (the property prefix). */
  category: string;
  /** Source module ids that contained this token (empty for the REPL). */
  modules: string[];
}

/** One output layer and its CSS. */
export interface LayerCss {
  name: string;
  css: string;
}

/** The common payload behind /overview, /module and /repl. */
export interface GenerateResultDTO {
  /** Full generated CSS (all layers concatenated in order). */
  css: string;
  /** Per-layer CSS, in layer order. */
  layers: LayerCss[];
  /** Matched tokens, sorted by descending count. */
  matched: MatchedToken[];
}

/** A safe, acyclic summary of the resolved config (no live objects). */
export interface ConfigSummary {
  presets: string[];
  /** `[name, order]` pairs, sorted by order. */
  layers: [string, number][];
  rules: number;
  shortcuts: number;
  themeKeys: string[];
}

/** GET / — project + config overview chrome. */
export interface ProjectInfo {
  version: string;
  root: string;
  /** Scanned module ids (sorted). */
  modules: string[];
  /** Config entry/source files backing the resolved config. */
  configSources: string[];
  config: ConfigSummary;
}

/** GET /overview — whole-project generated CSS + analysis. */
export interface OverviewInfo extends GenerateResultDTO {
  gzipSize: number;
}

/** GET /module?id= — a single module's source + what it generated. */
export interface ModuleInfo extends GenerateResultDTO {
  id: string;
  code: string;
  gzipSize: number;
}

/** GET /repl?token= — generate CSS from arbitrary input. */
export type ReplResult = GenerateResultDTO;

/** Mount paths (also used to build client asset URLs). */
export const CLIENT_BASE = "__teacss";
export const API_BASE = "__teacss_api";
