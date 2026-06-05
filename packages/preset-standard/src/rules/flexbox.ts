import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap, gridDirectionMap, h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Flexbox & Grid utilities, in TeaCSS colon syntax:
 * `flex-direction:row`, `justify-c:center`, `gap:4`, `grid-columns:3`, etc.
 *
 * Core value semantics only (as with sizing) — no bare-value `flex`→CSS-var convention.
 */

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
  [
    /^(?:flex-basis|basis):(.+)$/,
    ([, d], { theme }) => ({ "flex-basis": resolveThemeVariable(theme, "container", d) ?? resolveThemeVariable(theme, "spacing", d) ?? basisKeyword(d) ?? h.bracket.cssvar.global.auto.full.spacing.fraction.rem(d) }),
    { autocomplete: ["(flex-basis|basis):$container", "(flex-basis|basis):<num>", "(flex-basis|basis):(auto|full|content|min|max|fit|stretch)"] },
  ],

  // ── flex-grow (`flex-grow:` / `grow:`) ─────────────────────────────────────
  [/^(?:flex-grow|grow):(.+)$/, ([, d]) => ({ "flex-grow": h.bracket.cssvar.global.number(d) }), { autocomplete: ["(flex-grow|grow):<num>"] }],
  // ── flex-shrink (`flex-shrink:` / `shrink:`); `none` is a convenience for 0 ─
  [/^(?:flex-shrink|shrink):(.+)$/, ([, d]) => ({ "flex-shrink": d === "none" ? "0" : h.bracket.cssvar.global.number(d) }), { autocomplete: ["(flex-shrink|shrink):<num>", "(flex-shrink|shrink):none"] }],

  // ── order ────────────────────────────────────────────────────────────────
  ["order:first", { order: "calc(-infinity)" }],
  ["order:last", { order: "calc(infinity)" }],
  ["order:none", { order: "0" }],
  [/^order:(.+)$/, ([, v]) => ({ order: h.bracket.cssvar.global.number(v) }), { autocomplete: ["order:<num>", "order:first", "order:last", "order:none"] }],

  // ── gap (`gap:` / `gap-x:` → column-gap / `gap-y:` → row-gap). No `column-gap:`/`row-gap:`
  // full-name forms — the `column`/`row` prefixes are reserved for grid utilities.
  [
    /^(gap|gap-x|gap-y):(.+)$/,
    (([, prefix, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = size === "normal" ? "normal" : spacingScale(theme, size);
      if (v == null) return;
      const prop = prefix === "gap-x" ? "column-gap" : prefix === "gap-y" ? "row-gap" : "gap";
      return [[prop, v]];
    }) as never,
    { autocomplete: ["gap:$spacing", "gap:<num>", "gap:normal", "(gap-x|gap-y):<num>"] },
  ],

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
  // grid-template shorthand (rows / columns / areas): `none` + the full template via `[…]`
  // (`grid-template:[auto_1fr_/_repeat(2,1fr)]`) / `$var` / globals.
  [/^grid-template:(.+)$/, ([, v]) => ({ "grid-template": h.bracket.cssvar.none.global(v) }), { autocomplete: ["grid-template:none", "grid-template:[]"] }],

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
  ...makeStaticRules(["grid-auto-flow", "auto-flow"], constants.gridAutoFlowValues, { valueMap: { "row-dense": "row dense", "column-dense": "column dense" } }),
  [/^(?:grid-auto-|auto-)(columns|rows):(.+)$/, ([, c, v]) => ({ [`grid-auto-${c}`]: gridDirectionMap[v] ?? h.bracket.cssvar.global.auto.rem(v) }), { autocomplete: ["(grid-auto-columns|auto-columns|grid-auto-rows|auto-rows):<num>"] }],

  // ── grid-area ────────────────────────────────────────────────────────────
  [/^grid-area:(.+)$/, ([, v]) => ({ "grid-area": h.bracket.cssvar.global.auto(v) }), { autocomplete: ["grid-area:auto", "grid-area:[<grid-lines>]"] }],

  // ── justify / align / place ──────────────────────────────────────────────
  ...makeStaticRules(["justify-content", "justify-c"], constants.justifyContentValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["justify-items", "justify-i"], constants.justifyItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["justify-self", "justify-s"], constants.justifySelfValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["align-content", "align-c"], constants.alignContentValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["align-items", "align-i"], constants.alignItemsValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["align-self", "align-s"], constants.alignSelfValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules(["place-content", "place-c"], constants.placeContentValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["place-items", "place-i"], constants.placeItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules(["place-self", "place-s"], constants.placeSelfValues, { valueMap: flexboxPlaceMap }),
];
