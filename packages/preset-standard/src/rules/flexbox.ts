import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap, gapMap, gridDirectionMap, h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Flexbox & Grid utilities (teasim/Master CSS "Flex" + "Grid" groups), in TeaCSS
 * colon syntax: `flex:row`, `justify:center`, `gap:4`, `grid-cols:3`, etc.
 *
 * Mirrors teasim's flexbox.ts semantics; teasim's bare-value `flex`→var(--ts-*)
 * convention is not ported (core value semantics only, as with sizing).
 */

// grid axis token → CSS property fragment.
// Line placement (`grid-column`/`grid-row`) is singular; template/auto
// (`grid-template-columns`/`grid-auto-columns`) is plural.
const lineAxis = (axis: string) => (axis === "col" ? "column" : "row"); // grid-col → grid-column
const trackAxis = (axis: string) => (axis === "cols" ? "columns" : "rows"); // grid-cols → ...columns

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

export const flexbox: Rule<Theme>[] = [
  // ── flex shorthand ───────────────────────────────────────────────────────
  ["flex:1", { flex: "1 1 0%" }],
  ["flex:auto", { flex: "1 1 auto" }],
  ["flex:initial", { flex: "0 1 auto" }],
  ["flex:none", { flex: "none" }],
  // flex-direction / flex-wrap (compound keywords)
  ...makeStaticRules(["flex"], { property: "flex-direction", values: constants.flexDirectionValues }),
  ...makeStaticRules(["flex"], { property: "flex-wrap", values: constants.flexWrapValues }),
  // flex:<number> / flex:[…] / flex:$x
  [/^flex:(.+)$/, ([, d]) => ({ flex: h.bracket.cssvar.number(d) }), { autocomplete: ["flex:1", "flex:auto", "flex:none", "flex:<num>"] }],

  // ── flex-basis ───────────────────────────────────────────────────────────
  [
    /^basis:(.+)$/,
    ([, d], { theme }) => ({ "flex-basis": resolveThemeVariable(theme, "container", d) ?? resolveThemeVariable(theme, "spacing", d) ?? h.bracket.cssvar.auto.full.spacing.fraction.rem(d) }),
    { autocomplete: ["basis:$containers", "basis:<num>", "basis:auto", "basis:full"] },
  ],

  // ── flex-grow / flex-shrink ──────────────────────────────────────────────
  [/^grow:(.+)$/, ([, d]) => ({ "flex-grow": h.bracket.cssvar.number(d) }), { autocomplete: ["grow:<num>"] }],
  ["shrink:none", { "flex-shrink": "0" }],
  [/^shrink:(.+)$/, ([, d]) => ({ "flex-shrink": h.bracket.cssvar.number(d) }), { autocomplete: ["shrink:<num>", "shrink:none"] }],

  // ── order ────────────────────────────────────────────────────────────────
  ["order:first", { order: "calc(-infinity)" }],
  ["order:last", { order: "calc(infinity)" }],
  ["order:none", { order: "0" }],
  [/^order:(.+)$/, ([, v]) => ({ order: h.bracket.cssvar.number(v) }), { autocomplete: ["order:<num>", "order:first", "order:last", "order:none"] }],

  // ── gap ──────────────────────────────────────────────────────────────────
  [
    /^gap(?:-([xy]))?:(.+)$/,
    (([, axis = "", size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = spacingScale(theme, size);
      if (v == null) return;
      return [[`${gapMap[axis]}gap`, v]];
    }) as never,
    { autocomplete: ["gap:$spacing", "gap:<num>", "gap-(x|y):<num>"] },
  ],

  // ── grid templates ─────────────────────────────────────────────────────────
  ["grid-cols:none", { "grid-template-columns": "none" }],
  ["grid-cols:subgrid", { "grid-template-columns": "subgrid" }],
  ["grid-cols:stretch", { "grid-template-columns": "minmax(0, 1fr)" }],
  ["grid-rows:none", { "grid-template-rows": "none" }],
  ["grid-rows:subgrid", { "grid-template-rows": "subgrid" }],
  ["grid-rows:stretch", { "grid-template-rows": "minmax(0, 1fr)" }],
  [/^grid-(cols|rows):(\d+)$/, ([, c, d]) => ({ [`grid-template-${trackAxis(c)}`]: `repeat(${d},minmax(0,1fr))` }), { autocomplete: ["(grid-cols|grid-rows):<num>"] }],
  [/^grid-(cols|rows):(.+)$/, ([, c, v]) => ({ [`grid-template-${trackAxis(c)}`]: h.bracket.cssvar(v) })],

  // ── grid-column / grid-row ───────────────────────────────────────────────
  [
    /^grid-(col|row)-span:(.+)$/,
    ([, c, s]) => {
      if (s === "full") return { [`grid-${lineAxis(c)}`]: "1/-1" };
      const v = h.bracket.number(s);
      if (v != null) return { [`grid-${lineAxis(c)}`]: `span ${v}/span ${v}` };
    },
    { autocomplete: ["(grid-col|grid-row)-span:<num>", "(grid-col|grid-row)-span:full"] },
  ],
  [/^grid-(col|row)-(start|end):(.+)$/, ([, c, d, v]) => ({ [`grid-${lineAxis(c)}-${d}`]: h.bracket.cssvar.auto.number(v) }), { autocomplete: ["(grid-col|grid-row)-(start|end):<num>"] }],
  [/^grid-(col|row):(.+)$/, ([, c, v]) => ({ [`grid-${lineAxis(c)}`]: h.bracket.cssvar.auto.number(v) }), { autocomplete: ["(grid-col|grid-row):<num>", "(grid-col|grid-row):auto"] }],

  // ── grid-auto-flow / grid-auto-columns/rows ──────────────────────────────
  ...makeStaticRules(["grid-flow"], { property: "grid-auto-flow", values: constants.gridAutoFlowValues, valueMap: { "row-dense": "row dense", "column-dense": "column dense" } }),
  [/^grid-auto-(cols|rows):(.+)$/, ([, c, v]) => ({ [`grid-auto-${trackAxis(c)}`]: gridDirectionMap[v] ?? h.bracket.cssvar.auto.rem(v) }), { autocomplete: ["(grid-auto-cols|grid-auto-rows):<num>"] }],

  // ── grid-area ────────────────────────────────────────────────────────────
  [/^grid-area:(.+)$/, ([, v]) => ({ "grid-area": h.bracket.cssvar(v) })],

  // ── justify / align / place ──────────────────────────────────────────────
  ...makeStaticRules(["justify"], { property: "justify-content", values: constants.justifyContentValues, valueMap: flexboxAlignMap }),
  ...makeStaticRules(["justify-items"], { property: "justify-items", values: constants.justifyItemsValues, valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["justify-self"], { property: "justify-self", values: constants.justifySelfValues, valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["align-content"], { property: "align-content", values: constants.alignContentValues, valueMap: flexboxAlignMap }),
  ...makeStaticRules(["items"], { property: "align-items", values: constants.alignItemsValues, valueMap: flexboxAlignMap }),
  ...makeStaticRules(["self"], { property: "align-self", values: constants.alignSelfValues, valueMap: flexboxAlignMap }),
  ...makeStaticRules(["place-content"], { property: "place-content", values: constants.placeContentValues, valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["place-items"], { property: "place-items", values: constants.placeItemsValues, valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["place-self"], { property: "place-self", values: constants.placeSelfValues, valueMap: flexboxPlaceMap }),
];
