/** A clsx-style class value: strings, numbers, arrays, and `{cls: truthy}` dicts. */
export type ClassDict = Record<string, unknown>;
export type ClassValue = string | number | bigint | null | undefined | boolean | ClassValue[] | ClassDict;

/**
 * Conflict metadata: how tokens map to the CSS they set, so the merge can drop
 * overridden tokens. Tiny by design — the prefix↔property bijection already
 * groups every `property:value` token by its prefix, so only bare keywords and
 * shorthand/longhand overlaps need entries here.
 */
export interface ConflictMeta {
  /** Bare keyword → the property it sets (`flex` → `"display"`). */
  keywords: Record<string, string>;
  /** Prefix → canonical longhand set, logical/physical normalized to one axis. */
  overlaps: Record<string, string[]>;
}

/** Overlap coverage rule — see spec v00.48 §5.4. */
export type OverlapMode = "precise" | "symmetric";

/** A view of a parsed token handed to plugins. */
export interface CnTokenView {
  raw: string;
  prefix: string;
  keyword: boolean;
  conditions: string[];
  important: boolean;
}

export interface CnPlugin {
  name: string;
  /** Rewrite / filter the token list after `{}` expansion + split. */
  tokens?: (tokens: string[]) => string[];
  /** Override a token's conflict atom(s); return null to fall through to defaults. */
  group?: (token: CnTokenView) => string | string[] | null;
}

export interface CnOptions {
  /** Keyword + overlap tables. Without it, only same-prefix / same-keyword merge. */
  conflicts?: ConflictMeta;
  /** Overlap coverage rule. Default `"precise"` (asymmetric containment). */
  overlap?: OverlapMode;
  plugins?: CnPlugin[];
  /** LRU bound for the input→output cache. Default 1500; `false` disables. */
  cache?: { max?: number } | false;
}
