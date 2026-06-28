import type { ConflictMeta } from "./types";

/**
 * Curated conflict table for `@teacss/preset-standard`'s vocabulary.
 *
 * Thanks to the prefix↔property bijection, every `property:value` token already
 * groups by its prefix for free — so this table only needs the two tails that
 * the prefix can't express on its own: bare keywords (→ their property) and
 * shorthand/longhand overlaps (→ canonical longhand sets).
 *
 * Atoms are family-qualified (`pad-l` ≠ `mar-l`) so padding and margin never
 * cross. Logical sides are normalized to the physical axis under the default
 * (LTR) writing mode: inline-start ≈ left, block-start ≈ top, etc.
 *
 * v1 covers the highest-traffic overlap families (padding, margin, inset, gap).
 * Deriving the full table from preset rule metadata is a follow-up (spec §5.3 /
 * open question #3).
 */

/** A `padding`/`margin`-style box family: shorthand + axis + side prefixes. */
function box(prefix: string, atom: string): Record<string, string[]> {
  const [t, r, b, l] = [`${atom}-t`, `${atom}-r`, `${atom}-b`, `${atom}-l`];
  return {
    [prefix]: [t, r, b, l],
    [`${prefix}x`]: [l, r], // inline axis
    [`${prefix}y`]: [t, b], // block axis
    [`${prefix}t`]: [t],
    [`${prefix}r`]: [r],
    [`${prefix}b`]: [b],
    [`${prefix}l`]: [l],
    [`${prefix}s`]: [l], // inline-start ≈ left (LTR)
    [`${prefix}e`]: [r], // inline-end ≈ right (LTR)
    [`${prefix}bs`]: [t], // block-start ≈ top
    [`${prefix}be`]: [b], // block-end ≈ bottom
  };
}

const overlaps: Record<string, string[]> = {
  ...box("p", "pad"),
  ...box("m", "mar"),
  // inset: top/right/bottom/left are their own prefixes
  inset: ["top", "right", "bottom", "left"],
  "inset-x": ["left", "right"],
  "inset-y": ["top", "bottom"],
  top: ["top"],
  right: ["right"],
  bottom: ["bottom"],
  left: ["left"],
  // gap → column-gap / row-gap
  gap: ["gap-col", "gap-row"],
  "gap-x": ["gap-col"],
  "gap-y": ["gap-row"],
};

const DISPLAY = ["flex", "inline-flex", "block", "inline-block", "inline", "grid", "inline-grid", "hidden", "contents", "flow-root", "table", "inline-table", "table-caption", "table-cell", "table-row", "table-column", "table-row-group", "table-header-group", "table-footer-group", "table-column-group", "list-item"];
const POSITION = ["static", "relative", "absolute", "fixed", "sticky"];

const keywords: Record<string, string> = {};
for (const k of DISPLAY) keywords[k] = "display";
for (const k of POSITION) keywords[k] = "position";

export const standardConflicts: ConflictMeta = { keywords, overlaps };
