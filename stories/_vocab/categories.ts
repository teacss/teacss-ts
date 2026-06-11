// The single authored input for the generated vocabulary reference tables.
//
// For each rule category, list the prefix(es) and the value-set(s) they accept.
// `gen-vocab.mjs` expands these to tokens (`<prefix>:<value>`, or the bare value
// when `bare: true`), runs each through presetStandard, and writes the emitted
// CSS. Reference theme value sets by import so enumeration follows the theme.

export type VocabGroup = {
  /** Class prefixes, e.g. ["p", "px", "py"]. Ignored when `bare` is true. */
  prefixes: string[];
  /** Every value to enumerate, e.g. spacing-scale keys or palette `name-NN`. */
  values: string[];
  /** When true, the token is the bare value itself (e.g. `flex`), no prefix/colon. */
  bare?: boolean;
};

export const categories: Record<string, VocabGroup[]> = {
  // Category mappings are added per-category in Phases 1–4 (see docs/plans/todo.md).
};
