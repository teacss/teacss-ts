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

// Theme value sets, imported from source so enumeration follows the theme.
import { spacing } from "../../packages/preset-standard/src/themes/spacing";

// 1x…9x. DEFAULT is a theme-internal passthrough key, not a user-facing value.
const spacingValues = Object.keys(spacing).filter((k) => k !== "DEFAULT");
const paddingPrefixes = ["p", "px", "py", "pt", "pr", "pb", "pl", "ps", "pe", "pbs", "pbe", "pis", "pie"];
const marginPrefixes = paddingPrefixes.map((p) => `m${p.slice(1)}`);

export const categories: Record<string, VocabGroup[]> = {
  spacings: [
    { prefixes: paddingPrefixes, values: spacingValues },
    { prefixes: marginPrefixes, values: [...spacingValues, "auto"] },
    { prefixes: ["space-x", "space-y"], values: spacingValues },
  ],
  // Remaining category mappings are added per-category in Phases 2–4 (see docs/plans/todo.md).
};
