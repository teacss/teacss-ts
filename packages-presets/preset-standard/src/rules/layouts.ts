import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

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
  ...makeStaticRules("z", constants.zIndexValues, { property: "z-index" }),

  ...makeStaticRules("overlay", constants.overlayValues),
  // bare `static` / `fixed` / `absolute` / `relative` / `sticky` also set position directly.
  ...(["static", "fixed", "absolute", "relative", "sticky"] as const).map((v): Rule<Theme> => [v, { position: v }]),
  [/^display:(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["display:[]"] }],

  [/^z:(.+)$/, ([, v]) => ({ "z-index": h.bracket.cssvar.global.number(v) }), { autocomplete: ["z:<num>"] }],
  [/^overlay:(.+)$/, ([, v]) => ({ overlay: h.bracket.cssvar.global(v) }), { autocomplete: ["overlay:auto", "overlay:none"] }],
];
