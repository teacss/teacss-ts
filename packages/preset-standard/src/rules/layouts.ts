import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { h, makeStaticRules, resolveSpacingValue, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

// Non-global display values for the bare single-value class form (`flex`, `block`, …).
// `none` is excluded — the bare class for `display:none` is `hidden`.
const bareDisplayValues = constants.displayValues.filter((v) => v !== "none" && !(globalKeywords as readonly string[]).includes(v));

/**
 * Layout utilities (Master CSS "Layout" group): aspect-ratio, columns, break-*,
 * box-decoration-break, box-sizing, display, float, clear, isolation, object-fit
 * / object-position, overflow (+ -x/-y), position, the inset edge rules
 * (top/right/bottom/left/inset[-x/-y]), visibility, z-index.
 *
 * `overscroll-behavior` lives in the Scroll group; `aspect-ratio` keywords reuse
 * the `square`/`video`/fraction handlers. Edge rules walk the spacing scale via
 * the shared `resolveSpacingValue` (so `top:4` mirrors `m:4`).
 */

// Edge rules: token suffix → physical/logical inset properties.
const insetEdgeMap: Record<string, string[]> = {
  inset: ["inset"],
  "inset-x": ["left", "right"],
  "inset-y": ["top", "bottom"],
  top: ["top"],
  right: ["right"],
  bottom: ["bottom"],
  left: ["left"],
  start: ["inset-inline-start"],
  end: ["inset-inline-end"],
};

// Inset values mirror the spacing scale for integers/named keys, but — per
// positioned-layout convention — fractions and `full` resolve to a percentage of
// the containing block (`top:1/2` → 50%, `inset:full` → 100%), not a spacing
// multiplier. Everything else delegates to the shared spacing resolver.
function resolveInsetValue(size: string, theme: Theme): string | number | undefined {
  if (size === "full" || /^-?\d+\/\d+$/.test(size)) {
    const pct = h.fraction(size);
    if (pct != null) return pct;
  }
  return resolveSpacingValue(size, theme);
}

function edgeRule(token: string, properties: string[]): Rule<Theme> {
  return [
    new RegExp(`^${token}:(.+)$`),
    (([, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveInsetValue(size, theme);
      if (v == null) return;
      return properties.map((p) => [p, v]);
    }) as never,
    { autocomplete: [`${token}:<multiplier>`, `${token}:<num>`, `${token}:auto`, `${token}:full`] },
  ];
}

export const layouts: Rule<Theme>[] = [
  // aspect-ratio: square → 1/1, video → 16/9, otherwise fraction (`16/9`) or raw.
  [/^(?:aspect-ratio|aspect):(.+)$/, ([, v]) => ({ "aspect-ratio": h.square.video.cssvar.bracket(v) ?? v }), { autocomplete: ["aspect:square", "aspect:video", "aspect:<num>/<num>", "aspect-ratio:<num>/<num>"] }],

  // columns: container keys (`3c` → var(--container-3c)), `auto`, a column count
  // (number), or arbitrary / css-var.
  [
    /^columns:(.+)$/,
    ([, v], { theme }) => {
      const value = resolveThemeVariable(theme, "container", v) ?? h.bracket.cssvar.global.auto.number(v);
      return value == null ? undefined : { columns: value };
    },
    { autocomplete: ["columns:auto", "columns:$container", "columns:<num>"] },
  ],
  ...makeStaticRules(false, "break-before", constants.breakBeforeValues),
  ...makeStaticRules(false, "break-after", constants.breakAfterValues),
  ...makeStaticRules(false, "break-inside", constants.breakInsideValues),
  ...makeStaticRules("box-decoration", "box-decoration-break", constants.boxDecorationValues),
  ...makeStaticRules(false, "box-sizing", constants.boxSizingValues, { valueMap: { border: "border-box", content: "content-box" } }),
  // bare `border-box` / `content-box` also set box-sizing directly.
  ["border-box", { "box-sizing": "border-box" }],
  ["content-box", { "box-sizing": "content-box" }],
  ...makeStaticRules("d", "display", constants.displayValues, { valueMap: { hidden: "none" } }),
  // bare single-value mode: `flex` / `block` / `grid` / `hidden`(→none) / … set display directly.
  ...bareDisplayValues.map((v): Rule<Theme> => [v, { display: v === "hidden" ? "none" : v }]),
  ...makeStaticRules(false, "float", constants.floatValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules(false, "clear", constants.clearValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("iso", "isolation", constants.isolationValues),
  ...makeStaticRules("object", "object-fit", constants.objectFitValues),
  // `object:` is shared with object-fit; the value sets are disjoint (fit keywords vs placement).
  ...makeStaticRules("object", "object-position", constants.objectPositionValues, { valueMap: { "top-left": "top left", "top-right": "top right", "bottom-left": "bottom left", "bottom-right": "bottom right" } }),
  ...makeStaticRules(false, "overflow", constants.overflowValues),
  ...makeStaticRules(false, "overflow-x", constants.overflowValues),
  ...makeStaticRules(false, "overflow-y", constants.overflowValues),
  ...makeStaticRules(false, "position", constants.positionValues),
  // bare `static` / `fixed` / `absolute` / `relative` / `sticky` also set position directly.
  ...(["static", "fixed", "absolute", "relative", "sticky"] as const).map((v): Rule<Theme> => [v, { position: v }]),
  ...makeStaticRules("vis", "visibility", constants.visibilityValues),
  ...makeStaticRules("z", "z-index", constants.zIndexValues),

  // inset edge rules (spacing scale, mirrors m:/p:)
  ...Object.entries(insetEdgeMap).map(([token, props]) => edgeRule(token, props)),

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  [/^(?:display|d):(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["display:[]", "d:[]"] }],
  [/^overflow:(.+)$/, ([, v]) => ({ overflow: h.bracket.cssvar(v) }), { autocomplete: "overflow:[]" }],
  [/^overflow-x:(.+)$/, ([, v]) => ({ "overflow-x": h.bracket.cssvar(v) }), { autocomplete: "overflow-x:[]" }],
  [/^overflow-y:(.+)$/, ([, v]) => ({ "overflow-y": h.bracket.cssvar(v) }), { autocomplete: "overflow-y:[]" }],
  [/^(?:object-position|object):(.+)$/, ([, v]) => ({ "object-position": h.bracket.cssvar.global(v) }), { autocomplete: ["object-position:[]", "object:[]"] }],
  [/^(?:z-index|z):(.+)$/, ([, v]) => ({ "z-index": h.bracket.cssvar.global.number(v) }), { autocomplete: ["z-index:<num>", "z:<num>"] }],
];
