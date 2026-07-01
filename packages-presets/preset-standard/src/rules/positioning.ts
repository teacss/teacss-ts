import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, insetEdgeMap, makeStaticRules, resolveSpacingValue } from "../helpers";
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

function dashedIdent(value: string): string | undefined {
  return /^--[A-Za-z0-9_-]+$/.test(value) ? value : undefined;
}

function bracketDashedIdentList(value: string): string | undefined {
  if (!value.startsWith("[") || !value.endsWith("]")) return;
  const body = value.slice(1, -1);
  if (!/^--[A-Za-z0-9_,-]+$/.test(body)) return;
  return body.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");
}

function resolveInteger(value: string): string | number | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (/^-?\d+$/.test(value)) return Number.parseInt(value, 10);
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
  ...makeStaticRules("reading-flow", constants.readingFlowValues),
  [/^reading-flow:(.+)$/, ([, v]) => ({ "reading-flow": h.bracket.cssvar.global(v) }), { autocomplete: ["reading-flow:normal", "reading-flow:source-order", "reading-flow:grid-rows"] }],
  [/^reading-order:(.+)$/, ([, v]) => ({ "reading-order": resolveInteger(v) }), { autocomplete: ["reading-order:<integer>"] }],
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
  ...makeStaticRules("anchor-scope", constants.anchorScopeValues),
  [/^anchor-scope:(.+)$/, ([, v]) => ({ "anchor-scope": bracketDashedIdentList(v) ?? h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["anchor-scope:none", "anchor-scope:all", "anchor-scope:[]"] }],
  // position-area: enumerated single keywords (`position-area:top`); two-keyword
  // combinations via `[…]`; `none`/`$var`/global. No blind ident passthrough.
  ...makeStaticRules("position-area", constants.positionAreaValues),
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) }), { autocomplete: ["position-area:top", "position-area:none", "position-area:[]"] }],
  ...makeStaticRules("position-try-fallbacks", constants.positionTryFallbackValues),
  [/^position-try-fallbacks:(.+)$/, ([, v]) => ({ "position-try-fallbacks": h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["position-try-fallbacks:none", "position-try-fallbacks:flip-inline", "position-try-fallbacks:[]"] }],
  ...makeStaticRules("position-try-order", constants.positionTryOrderValues),
  [/^position-try-order:(.+)$/, ([, v]) => ({ "position-try-order": h.bracket.cssvar.global(v) }), { autocomplete: ["position-try-order:normal", "position-try-order:most-inline-size", "position-try-order:[]"] }],
  ...makeStaticRules("position-vis", constants.positionVisibilityValues, { property: "position-visibility" }),
  [/^position-vis:(.+)$/, ([, v]) => ({ "position-visibility": h.bracket.cssvar.global(v) }), { autocomplete: ["position-vis:always", "position-vis:anchors-visible", "position-vis:[]"] }],
  ...makeStaticRules("overlay", constants.overlayValues),
  [/^overlay:(.+)$/, ([, v]) => ({ overlay: h.bracket.cssvar.global(v) }), { autocomplete: ["overlay:auto", "overlay:none"] }],
];
