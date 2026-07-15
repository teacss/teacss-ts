import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { gridDirectionMap, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Grid utilities, in TeaCSS colon syntax: `grid-columns:3`, `grid-rows:…`,
 * `grid-auto-flow:…`, `grid-auto-columns/rows:…`, `grid-area:…`, `grid-column/row`
 * (and `-span` / `-start` / `-end`). (Flex lives in flexbox.ts; box-alignment in alignments.ts.)
 */

// grid-columns/rows value: keywords + `<num>` repeat() sugar; track-lists via arbitrary `[…]`.
function gridTemplateValue(v: string): string | number | undefined {
  if (v === "none" || v === "subgrid") return v;
  if (v === "stretch") return "minmax(0, 1fr)";
  if (/^[1-9]\d*$/.test(v)) return `repeat(${v},minmax(0,1fr))`;
  return h.bracket.cssvar.global(v);
}

function globalCssVar(property: string) {
  return ([, value]: RegExpMatchArray) => ({ [property]: h.bracket.cssvar.global(value) });
}

function gridLineValue(value: string): string | number | undefined {
  if (/^-?\d+$/.test(value)) {
    const number = h.number(value);
    return typeof number === "number" && number !== 0 ? number : undefined;
  }
  return h.bracket.cssvar.global.auto(value);
}

function gridAutoTrackValue(value: string): string | undefined {
  const escaped = h.bracket.cssvar.global.auto(value);
  if (escaped != null) return escaped;

  const mapped = gridDirectionMap[value];
  if (mapped != null) return mapped;

  const spacing = h.rem(value);
  return spacing?.startsWith("-") ? undefined : spacing;
}

export const grids: Rule<Theme>[] = [
  // ── grid-auto-flow / grid-auto-columns/rows ──────────────────────────────
  ...makeStaticRules("grid-auto-flow", constants.gridAutoFlowValues, { valueMap: { "row-dense": "row dense", "column-dense": "column dense" } }),

  // ── CSS Grid 3 generic item-flow longhands ───────────────────────────────
  // `item-flow` itself is a W3C shorthand, so TeaCSS exposes only the longhand-like controls here.
  ...makeStaticRules("item-direction", constants.itemDirectionValues),
  ...makeStaticRules("item-track", constants.itemDirectionValues),
  ...makeStaticRules("item-wrap", constants.itemWrapValues),
  ...makeStaticRules("item-cross", constants.itemWrapValues),
  ...makeStaticRules("item-pack", constants.itemPackValues, { valueMap: { "dense-balance": "dense balance" } }),
  // ── grid templates ─────────────────────────────────────────────────────────
  [
    /^(grid-columns|grid-rows):(.+)$/,
    ([, prefix, v]) => {
      const val = gridTemplateValue(v);
      if (val == null) return;
      return { [prefix.includes("col") ? "grid-template-columns" : "grid-template-rows"]: val };
    },
    { autocomplete: ["(grid-columns|grid-rows):<num>", "(grid-columns|grid-rows):(none|subgrid|stretch)"] },
  ],

  // ── grid-column / grid-row ───────────────────────────────────────────────
  [
    /^grid-(column|row)-span:(.+)$/,
    ([, c, s]) => {
      if (s === "full") return { [`grid-${c}`]: "1/-1" };
      if (/^[1-9]\d*$/.test(s)) return { [`grid-${c}`]: `span ${s}/span ${s}` };
    },
    { autocomplete: ["(grid-column|grid-row)-span:<integer>", "(grid-column|grid-row)-span:full"] },
  ],
  [/^grid-(column|row)-(start|end):(.+)$/, ([, c, d, v]) => ({ [`grid-${c}-${d}`]: gridLineValue(v) }), { autocomplete: ["(grid-column|grid-row)-(start|end):<num>"] }],
  [/^grid-(column|row):(.+)$/, ([, c, v]) => ({ [`grid-${c}`]: gridLineValue(v) }), { autocomplete: ["(grid-column|grid-row):<num>", "(grid-column|grid-row):auto"] }],
  [/^item-direction:(.+)$/, globalCssVar("item-direction"), { autocomplete: ["item-direction:(auto|row|column|row-reverse|column-reverse)"] }],
  [/^item-track:(.+)$/, globalCssVar("item-track"), { autocomplete: ["item-track:(auto|row|column|row-reverse|column-reverse)"] }],
  [/^item-wrap:(.+)$/, globalCssVar("item-wrap"), { autocomplete: ["item-wrap:(auto|nowrap|wrap|normal|reverse|wrap-reverse)", "item-wrap:[wrap_reverse]"] }],
  [/^item-cross:(.+)$/, globalCssVar("item-cross"), { autocomplete: ["item-cross:(auto|nowrap|wrap|normal|reverse|wrap-reverse)", "item-cross:[nowrap_reverse]"] }],
  [/^item-pack:(.+)$/, globalCssVar("item-pack"), { autocomplete: ["item-pack:(normal|dense|balance|dense-balance)", "item-pack:[balance_dense]"] }],

  [/^grid-auto-(columns|rows):(.+)$/, ([, c, v]) => ({ [`grid-auto-${c}`]: gridAutoTrackValue(v) }), { autocomplete: ["(grid-auto-columns|grid-auto-rows):<num>"] }],

  // ── grid-area ────────────────────────────────────────────────────────────
  [/^grid-area:(.+)$/, ([, v]) => ({ "grid-area": h.bracket.cssvar.global.auto(v) }), { autocomplete: ["grid-area:auto", "grid-area:[<grid-lines>]"] }],

  // ── grid-template-areas ──────────────────────────────────────────────────
  // W3C `none | <string>+`. Real area templates are quoted strings which `[…]` cannot emit
  // (same limit as `font-feature`), so a row template (e.g. `"a a" "b c"`) must come through a `$var`.
  // Only `none` / `$var` / globals are supported directly.
  [/^grid-areas:(.+)$/, ([, s]) => ({ "grid-template-areas": h.bracket.cssvar.none.global(s) }), { autocomplete: ["grid-areas:none", "grid-areas:<cssvar>"] }],
];
