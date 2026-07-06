import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

function dashedIdent(value: string): string | undefined {
  return /^--[A-Za-z0-9_-]+$/.test(value) ? value : undefined;
}

function bracketDashedIdentList(value: string): string | undefined {
  if (!value.startsWith("[") || !value.endsWith("]")) return;
  const body = value.slice(1, -1);
  if (!/^--[A-Za-z0-9_,-]+$/.test(body)) return;
  return body.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");
}

/**
 * Display + positioned-layout utilities (merged group):
 *   - display: `display`, `box-sizing`, `box-decoration-break`, `visibility`.
 *   - positioned layout: `position` (+ bare `static`/`relative`/…), `z-index`,
 *     `float`, `clear`, and CSS anchor positioning (`anchor-name`,
 *     `position-anchor`, `position-area`). Positioned inset offset tokens live
 *     in the spacing family.
 */

export const layouts: Rule<Theme>[] = [
  // ── display (CSS Display module): display, box-sizing, visibility ──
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

  // ── positioned layout ───────────────────────────────────────────────────────
  ...makeStaticRules("float", constants.floatValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("clear", constants.clearValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("position", constants.positionValues),
  ...makeStaticRules("z-index", constants.zIndexValues),

  ...makeStaticRules("overlay", constants.overlayValues),
  ...makeStaticRules("anchor-scope", constants.anchorScopeValues),
  ...makeStaticRules("position-area", constants.positionAreaValues),
  ...makeStaticRules("position-try-fallbacks", constants.positionTryFallbackValues),
  ...makeStaticRules("position-try-order", constants.positionTryOrderValues),
  ...makeStaticRules("position-vis", constants.positionVisibilityValues, { property: "position-visibility" }),
  // bare `static` / `fixed` / `absolute` / `relative` / `sticky` also set position directly.
  ...(["static", "fixed", "absolute", "relative", "sticky"] as const).map((v): Rule<Theme> => [v, { position: v }]),
  [/^display:(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["display:[]"] }],

  [/^z-index:(.+)$/, ([, v]) => ({ "z-index": h.bracket.cssvar.global.number(v) }), { autocomplete: ["z-index:<num>"] }],
  [/^overlay:(.+)$/, ([, v]) => ({ overlay: h.bracket.cssvar.global(v) }), { autocomplete: ["overlay:auto", "overlay:none"] }],
  [/^anchor-name:(.+)$/, ([, v]) => ({ "anchor-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["anchor-name:none", "anchor-name:[]"] }],
  [/^position-anchor:(.+)$/, ([, v]) => ({ "position-anchor": h.bracket.cssvar.global(v) ?? v }), { autocomplete: ["position-anchor:auto", "position-anchor:[]"] }],
  [/^anchor-scope:(.+)$/, ([, v]) => ({ "anchor-scope": bracketDashedIdentList(v) ?? h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["anchor-scope:none", "anchor-scope:all", "anchor-scope:[]"] }],
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) }), { autocomplete: ["position-area:top", "position-area:none", "position-area:[]"] }],
  [/^position-try-fallbacks:(.+)$/, ([, v]) => ({ "position-try-fallbacks": h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["position-try-fallbacks:none", "position-try-fallbacks:flip-inline", "position-try-fallbacks:[]"] }],
  [/^position-try-order:(.+)$/, ([, v]) => ({ "position-try-order": h.bracket.cssvar.global(v) }), { autocomplete: ["position-try-order:normal", "position-try-order:most-inline-size", "position-try-order:[]"] }],
  [/^position-vis:(.+)$/, ([, v]) => ({ "position-visibility": h.bracket.cssvar.global(v) }), { autocomplete: ["position-vis:always", "position-vis:anchors-visible", "position-vis:[]"] }],
];
