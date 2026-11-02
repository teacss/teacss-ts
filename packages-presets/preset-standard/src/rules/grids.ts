import type { Rule } from "@teacss/core";
import { getOwn, h, makeGlobalRules } from "@teacss/rule-helpers";
import { resolveNumber } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { gridDirectionMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Grid utilities, in TeaCSS colon syntax: `grid-columns:3`, `grid-rows:…`,
 * `grid-auto-flow:…`, `grid-auto-columns/rows:…`, `grid-area:…`, `grid-column/row`
 * (and `-span` / `-start` / `-end`). (Flex lives in flexbox.ts; box-alignment in alignments.ts.)
 */

// grid-columns/rows value: keywords + positive-integer repeat() sugar; track-lists via arbitrary `[…]`.
function gridTemplateValue(v: string): string | number | undefined {
  if (v === "none" || v === "subgrid") return v;
  if (v === "stretch") return "minmax(0, 1fr)";
  if (/^[1-9]\d*$/.test(v)) return `repeat(${v},minmax(0,1fr))`;
  return h.bracket.cssvar.global(v);
}

function gridLineValue(value: string): string | number | undefined {
  // CSS <integer>: optional sign then digits only. The digits stay text: a number
  // past 2^53 loses them, and past 1e21 prints an exponent CSS has no form for.
  const integer = /^([+-]?)0*(\d+)$/.exec(value);
  if (integer) return integer[2] === "0" ? undefined : `${integer[1] === "-" ? "-" : ""}${integer[2]}`;
  return h.bracket.cssvar.global.auto(value);
}

// Bare numbers and fractions use the spacing scale (`4` → `calc(var(--spacing) * 4)`,
// matching `gap:` / `p:`); explicit units pass through. `<track-size>` is nonnegative.
function gridAutoTrackValue(value: string): string | undefined {
  const escaped = h.bracket.cssvar.global.auto(value);
  if (escaped != null) return escaped;

  const mapped = getOwn(gridDirectionMap, value);
  if (mapped != null) return mapped;

  const percentage = h.fraction(value);
  if (percentage != null) return percentage.startsWith("-") ? undefined : percentage;

  const multiplier = resolveNumber(value);
  if (multiplier != null && multiplier < 0) return;
  const spacing = h.spacing(value);
  if (spacing != null) return spacing;

  const length = h.rem(value);
  return length?.startsWith("-") ? undefined : length;
}

export const grids: Rule<Theme>[] = [
  // ── grid-auto-flow / grid-auto-columns/rows ──────────────────────────────
  ...makeGlobalRules("grid-auto-flow", constants.gridAutoFlowValues, { valueMap: { "row-dense": "row dense", "column-dense": "column dense" }, escapeHatch: true }),

  // ── grid templates ─────────────────────────────────────────────────────────
  [
    /^(grid-columns|grid-rows):(.+)$/,
    ([, prefix, v]) => {
      const val = gridTemplateValue(v);
      if (val == null) return;
      return { [prefix.includes("col") ? "grid-template-columns" : "grid-template-rows"]: val };
    },
    { autocomplete: ["(grid-columns|grid-rows):<integer>", "(grid-columns|grid-rows):(none|subgrid|stretch)"] },
  ],

  // Native shorthands precede axis and individual line overrides.
  [/^grid-area:(.+)$/, ([, v]) => ({ "grid-area": h.bracket.cssvar.global.auto(v) }), { autocomplete: ["grid-area:auto", "grid-area:[<grid-lines>]"] }],
  // ── grid-column / grid-row ───────────────────────────────────────────────
  [
    /^grid-(column|row)-span:(.+)$/,
    ([, c, s]) => {
      if (/^[1-9]\d*$/.test(s)) return { [`grid-${c}`]: `span ${s}/span ${s}` };
    },
    { autocomplete: ["(grid-column|grid-row)-span:<integer>"] },
  ],
  [/^grid-(column|row):(.+)$/, ([, c, v]) => ({ [`grid-${c}`]: gridLineValue(v) }), { autocomplete: ["(grid-column|grid-row):<nonzero-integer>", "(grid-column|grid-row):auto"] }],
  [/^grid-(column|row)-(start|end):(.+)$/, ([, c, d, v]) => ({ [`grid-${c}-${d}`]: gridLineValue(v) }), { autocomplete: ["(grid-column|grid-row)-(start|end):<nonzero-integer>"] }],
  [/^grid-auto-(columns|rows):(.+)$/, ([, c, v]) => ({ [`grid-auto-${c}`]: gridAutoTrackValue(v) }), { autocomplete: ["(grid-auto-columns|grid-auto-rows):<num>"] }],

  // ── grid-template-areas ──────────────────────────────────────────────────
  // W3C `none | <string>+`. A single quoted row can use `[quoted:a_a]`; complete
  // multi-row templates can use a CSS variable so the quoted strings stay intact.
  [/^grid-areas:(.+)$/, ([, s]) => ({ "grid-template-areas": h.bracket.cssvar.none.global(s) }), { autocomplete: ["grid-areas:none", "grid-areas:[quoted:area_area]", "grid-areas:<cssvar>"] }],
];
