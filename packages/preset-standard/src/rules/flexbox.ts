import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap, gridDirectionMap, h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Flexbox & Grid utilities (teasim/Master CSS "Flex" + "Grid" groups), in TeaCSS
 * colon syntax: `flex-direction:row`, `juc:center`, `gap:4`, `grid-cols:3`, etc.
 *
 * Mirrors teasim's flexbox.ts semantics; teasim's bare-value `flex`→var(--ts-*)
 * convention is not ported (core value semantics only, as with sizing).
 */

// grid axis token → CSS property fragment.
// Line placement (`grid-column`/`grid-row`) is singular; template/auto
// (`grid-template-columns`/`grid-auto-columns`) is plural.
const lineAxis = (axis: string) => (axis === "row" ? "row" : "column"); // grid-col / grid-column → grid-column
const trackAxis = (axis: string) => (axis === "cols" ? "columns" : "rows"); // grid-cols → ...columns

// grid-template-columns/rows value: keywords + `<num>` repeat() sugar; track-lists via arbitrary `[…]`.
function gridTemplateValue(v: string): string | number | undefined {
  if (v === "none" || v === "subgrid") return v;
  if (v === "stretch") return "minmax(0, 1fr)";
  if (/^\d+$/.test(v)) return `repeat(${v},minmax(0,1fr))`;
  return h.bracket.cssvar.global(v);
}

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

// flex-basis intrinsic-sizing keywords (mirrors sizing): fit/min/max → `*-content`; content/stretch pass through.
function basisKeyword(value: string): string | undefined {
  if (value === "fit" || value === "min" || value === "max") return `${value}-content`;
  if (value === "content" || value === "stretch") return value;
  return undefined;
}

export const flexbox: Rule<Theme>[] = [
  // ── flex shorthand ───────────────────────────────────────────────────────
  ["flex:1", { flex: "1 1 0%" }],
  ["flex:auto", { flex: "1 1 auto" }],
  ["flex:initial", { flex: "0 1 auto" }],
  ["flex:none", { flex: "none" }],
  // flex-direction: colon `flex-direction:row` + bare convenience `flex-row` / `flex-row-reverse` / `flex-column` / `flex-column-reverse`
  ...makeStaticRules("flex-direction", constants.flexDirectionValues),
  ...constants.flexDirectionValues.map((v): Rule<Theme> => [`flex-${v}`, { "flex-direction": v }]),
  // flex-wrap: colon `flex-wrap:nowrap` + bare convenience `flex-wrap` / `flex-nowrap` / `flex-wrap-reverse`
  ...makeStaticRules("flex-wrap", constants.flexWrapValues),
  ...constants.flexWrapValues.map((v): Rule<Theme> => [`flex-${v}`, { "flex-wrap": v }]),
  // flex:<number> / flex:[…] / flex:$x
  [/^flex:(.+)$/, ([, d]) => ({ flex: h.bracket.cssvar.global.number(d) }), { autocomplete: ["flex:1", "flex:auto", "flex:none", "flex:<num>"] }],

  // ── flex-basis (`flex-basis:` / `basis:`) ──────────────────────────────────
  [/^(?:flex-basis|basis):(.+)$/, ([, d], { theme }) => ({ "flex-basis": resolveThemeVariable(theme, "container", d) ?? resolveThemeVariable(theme, "spacing", d) ?? basisKeyword(d) ?? h.bracket.cssvar.global.auto.full.spacing.fraction.rem(d) }), { autocomplete: ["(flex-basis|basis):$container", "(flex-basis|basis):<num>", "(flex-basis|basis):(auto|full|content|min|max|fit|stretch)"] }],

  // ── flex-grow (`flex-grow:` / `grow:`) ─────────────────────────────────────
  [/^(?:flex-grow|grow):(.+)$/, ([, d]) => ({ "flex-grow": h.bracket.cssvar.global.number(d) }), { autocomplete: ["(flex-grow|grow):<num>"] }],
  // ── flex-shrink (`flex-shrink:` / `shrink:`); `none` is a convenience for 0 ─
  [/^(?:flex-shrink|shrink):(.+)$/, ([, d]) => ({ "flex-shrink": d === "none" ? "0" : h.bracket.cssvar.global.number(d) }), { autocomplete: ["(flex-shrink|shrink):<num>", "(flex-shrink|shrink):none"] }],

  // ── order ────────────────────────────────────────────────────────────────
  ["order:first", { order: "calc(-infinity)" }],
  ["order:last", { order: "calc(infinity)" }],
  ["order:none", { order: "0" }],
  [/^order:(.+)$/, ([, v]) => ({ order: h.bracket.cssvar.global.number(v) }), { autocomplete: ["order:<num>", "order:first", "order:last", "order:none"] }],

  // ── gap (`gap:` / `gap-x:` ⇔ `column-gap:` / `gap-y:` ⇔ `row-gap:`) ─────────
  [
    /^(gap|gap-x|gap-y|column-gap|row-gap):(.+)$/,
    (([, prefix, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = size === "normal" ? "normal" : spacingScale(theme, size);
      if (v == null) return;
      const prop = prefix === "gap-x" || prefix === "column-gap" ? "column-gap" : prefix === "gap-y" || prefix === "row-gap" ? "row-gap" : "gap";
      return [[prop, v]];
    }) as never,
    { autocomplete: ["gap:$spacing", "gap:<num>", "gap:normal", "(gap-x|gap-y|column-gap|row-gap):<num>"] },
  ],

  // ── grid templates ─────────────────────────────────────────────────────────
  [
    /^(grid-cols|grid-rows|grid-template-columns|grid-template-rows):(.+)$/,
    ([, prefix, v]) => {
      const val = gridTemplateValue(v);
      if (val == null) return;
      return { [prefix.includes("col") ? "grid-template-columns" : "grid-template-rows"]: val };
    },
    { autocomplete: ["(grid-cols|grid-rows):<num>", "(grid-cols|grid-rows):(none|subgrid|stretch)", "(grid-template-columns|grid-template-rows):<num>"] },
  ],

  // ── grid-column / grid-row ───────────────────────────────────────────────
  [
    /^grid-(col|column|row)-span:(.+)$/,
    ([, c, s]) => {
      if (s === "full") return { [`grid-${lineAxis(c)}`]: "1/-1" };
      const v = h.bracket.number(s);
      if (v != null) return { [`grid-${lineAxis(c)}`]: `span ${v}/span ${v}` };
    },
    { autocomplete: ["(grid-col|grid-row)-span:<num>", "(grid-col|grid-row)-span:full"] },
  ],
  [/^grid-(col|column|row)-(start|end):(.+)$/, ([, c, d, v]) => ({ [`grid-${lineAxis(c)}-${d}`]: h.bracket.cssvar.global.auto.number(v) }), { autocomplete: ["(grid-col|grid-row)-(start|end):<num>"] }],
  [/^grid-(col|column|row):(.+)$/, ([, c, v]) => ({ [`grid-${lineAxis(c)}`]: h.bracket.cssvar.global.auto.number(v) }), { autocomplete: ["(grid-col|grid-row):<num>", "(grid-col|grid-row):auto"] }],

  // ── grid-auto-flow / grid-auto-columns/rows ──────────────────────────────
  ...makeStaticRules("grid-flow", constants.gridAutoFlowValues, { property: "grid-auto-flow", valueMap: { "row-dense": "row dense", "column-dense": "column dense" } }),
  [/^grid-auto-(cols|rows):(.+)$/, ([, c, v]) => ({ [`grid-auto-${trackAxis(c)}`]: gridDirectionMap[v] ?? h.bracket.cssvar.global.auto.rem(v) }), { autocomplete: ["(grid-auto-cols|grid-auto-rows):<num>"] }],

  // ── grid-area ────────────────────────────────────────────────────────────
  [/^grid-area:(.+)$/, ([, v]) => ({ "grid-area": h.bracket.cssvar.global(v) })],

  // ── justify / align / place ──────────────────────────────────────────────
  ...makeStaticRules(["justify-content", "juc"], constants.justifyContentValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["justify-items", "jui"], constants.justifyItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["justify-self", "jus"], constants.justifySelfValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["align-content", "alc"], constants.alignContentValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["align-items", "ali"], constants.alignItemsValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["align-self", "als"], constants.alignSelfValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["place-content", "plc"], constants.placeContentValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["place-items", "pli"], constants.placeItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["place-self", "pls"], constants.placeSelfValues, { valueMap: flexboxPlaceMap }),
];
