import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveSpacingValue } from "../helpers";
import type { Theme } from "../types";

/**
 * Display + positioned-layout utilities (merged group):
 *   - display: `display`, `box-sizing`, `box-decoration-break`, `visibility`.
 *   - positioned layout: `position` (+ bare `static`/`relative`/…), the inset edge
 *     rules (top/right/bottom/left/inset[-x/-y]/start/end), `z-index`, `float`,
 *     `clear`, and CSS anchor positioning (`anchor-name`, `position-anchor`, `position-area`).
 *
 * Edge rules walk the spacing scale via the shared `resolveSpacingValue` (so
 * `top:4` mirrors `m:4`).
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

export const positioning: Rule<Theme>[] = [
  // ── display (CSS Display module): display, box-sizing, box-decoration-break, visibility ──
  ...makeStaticRules("box-decoration", constants.boxDecorationValues, { property: "box-decoration-break" }),
  ...makeStaticRules("box-sizing", constants.boxSizingValues, { valueMap: { border: "border-box", content: "content-box" } }),
  // bare `border-box` / `content-box` also set box-sizing directly.
  ["border-box", { "box-sizing": "border-box" }],
  ["content-box", { "box-sizing": "content-box" }],
  // `false` adds the bare single-value mode: `flex` / `block` / `grid` / `hidden`(→none) / … set display directly.
  // `none` is excluded from the bare form — its prefix-less class is `hidden`.
  ...makeStaticRules(["display", false], constants.displayValues, { valueMap: { hidden: "none" }, bareExclude: ["none"] }),
  ...makeStaticRules("vis", constants.visibilityValues, { property: "visibility" }),
  // bare visibility values: `visible` / `invisible`(→hidden) / `collapse`. `invisible`
  // is the bare-only alias for `visibility:hidden`, because bare `hidden` is `display:none`.
  ["visible", { visibility: "visible" }],
  ["invisible", { visibility: "hidden" }],
  ["collapse", { visibility: "collapse" }],
  [/^display:(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["display:[]"] }],

  // ── positioned layout ───────────────────────────────────────────────────────
  ...makeStaticRules("float", constants.floatValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("clear", constants.clearValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("position", constants.positionValues),
  // bare `static` / `fixed` / `absolute` / `relative` / `sticky` also set position directly.
  ...(["static", "fixed", "absolute", "relative", "sticky"] as const).map((v): Rule<Theme> => [v, { position: v }]),
  ...makeStaticRules("z", constants.zIndexValues, { property: "z-index" }),

  // inset edge rules (spacing scale, mirrors m:/p:)
  ...Object.entries(insetEdgeMap).map(([token, props]) => edgeRule(token, props)),

  [/^z:(.+)$/, ([, v]) => ({ "z-index": h.bracket.cssvar.global.number(v) }), { autocomplete: ["z:<num>"] }],

  // anchor positioning: anchor-name `none | <dashed-ident>`; position-anchor `auto | <ident>`.
  [/^anchor-name:(.+)$/, ([, v]) => ({ "anchor-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["anchor-name:none", "anchor-name:[]"] }],
  [/^position-anchor:(.+)$/, ([, v]) => ({ "position-anchor": h.bracket.cssvar.global(v) ?? v }), { autocomplete: ["position-anchor:auto", "position-anchor:[]"] }],
  // position-area: enumerated single keywords (`position-area:top`); two-keyword
  // combinations via `[…]`; `none`/`$var`/global. No blind ident passthrough.
  ...makeStaticRules("position-area", constants.positionAreaValues),
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) }), { autocomplete: ["position-area:top", "position-area:none", "position-area:[]"] }],
];
