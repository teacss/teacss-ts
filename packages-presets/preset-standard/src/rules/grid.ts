import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { gridDirectionMap, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Grid utilities, in TeaCSS colon syntax: `grid-columns:3`, `grid-rows:…`,
 * `grid-auto-flow:…`, `grid-auto-columns/rows:…`, `grid-area:…`, `grid-column/row`
 * (and `-span` / `-start` / `-end`). (Flex lives in flexbox.ts; box-alignment in alignments.ts.)
 */

// grid-template-columns/rows value: keywords + `<num>` repeat() sugar; track-lists via arbitrary `[…]`.
function gridTemplateValue(v: string): string | number | undefined {
  if (v === "none" || v === "subgrid") return v;
  if (v === "stretch") return "minmax(0, 1fr)";
  if (/^\d+$/.test(v)) return `repeat(${v},minmax(0,1fr))`;
  return h.bracket.cssvar.global(v);
}

export const grid: Rule<Theme>[] = [
  // ── grid templates ─────────────────────────────────────────────────────────
  [
    /^(grid-columns|grid-rows|grid-template-columns|grid-template-rows):(.+)$/,
    ([, prefix, v]) => {
      const val = gridTemplateValue(v);
      if (val == null) return;
      return { [prefix.includes("col") ? "grid-template-columns" : "grid-template-rows"]: val };
    },
    { autocomplete: ["(grid-columns|grid-rows):<num>", "(grid-columns|grid-rows):(none|subgrid|stretch)", "(grid-template-columns|grid-template-rows):<num>"] },
  ],

  // ── grid-column / grid-row ───────────────────────────────────────────────
  [
    /^grid-(column|row)-span:(.+)$/,
    ([, c, s]) => {
      if (s === "full") return { [`grid-${c}`]: "1/-1" };
      const v = h.bracket.number(s);
      if (v != null) return { [`grid-${c}`]: `span ${v}/span ${v}` };
    },
    { autocomplete: ["(grid-column|grid-row)-span:<num>", "(grid-column|grid-row)-span:full"] },
  ],
  [/^grid-(column|row)-(start|end):(.+)$/, ([, c, d, v]) => ({ [`grid-${c}-${d}`]: h.bracket.cssvar.global.auto.number(v) }), { autocomplete: ["(grid-column|grid-row)-(start|end):<num>"] }],
  [/^grid-(column|row):(.+)$/, ([, c, v]) => ({ [`grid-${c}`]: h.bracket.cssvar.global.auto.number(v) }), { autocomplete: ["(grid-column|grid-row):<num>", "(grid-column|grid-row):auto"] }],

  // ── grid-auto-flow / grid-auto-columns/rows ──────────────────────────────
  ...makeStaticRules("grid-auto-flow", constants.gridAutoFlowValues, { valueMap: { "row-dense": "row dense", "column-dense": "column dense" } }),
  [/^grid-auto-(columns|rows):(.+)$/, ([, c, v]) => ({ [`grid-auto-${c}`]: gridDirectionMap[v] ?? h.bracket.cssvar.global.auto.rem(v) }), { autocomplete: ["(grid-auto-columns|grid-auto-rows):<num>"] }],

  // ── grid-area ────────────────────────────────────────────────────────────
  [/^grid-area:(.+)$/, ([, v]) => ({ "grid-area": h.bracket.cssvar.global.auto(v) }), { autocomplete: ["grid-area:auto", "grid-area:[<grid-lines>]"] }],

  // ── grid-template-areas ──────────────────────────────────────────────────
  // W3C `none | <string>+`. Real area templates are quoted strings which `[…]` cannot emit
  // (same limit as `font-feature`), so a row template (e.g. `"a a" "b c"`) must come through a `$var`.
  // Only `none` / `$var` / globals are supported directly.
  [/^grid-template-areas:(.+)$/, ([, s]) => ({ "grid-template-areas": h.bracket.cssvar.none.global(s) }), { autocomplete: ["grid-template-areas:none", "grid-template-areas:$layout"] }],
];
