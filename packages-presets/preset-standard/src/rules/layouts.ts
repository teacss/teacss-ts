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

export const layouts: Rule<Theme>[] = [
  ["static", { position: "static" }],
  ["fixed", { position: "fixed" }],
  ["absolute", { position: "absolute" }],
  ["relative", { position: "relative" }],
  ["sticky", { position: "sticky" }],
  ["border-box", { "box-sizing": "border-box" }],
  ["content-box", { "box-sizing": "content-box" }],

  ...makeStaticRules("box-sizing", constants.boxSizingValues, { valueMap: { border: "border-box", content: "content-box" } }),
  ...makeStaticRules(["display", false], constants.displayValues, { valueMap: { hidden: "none" }, bareExclude: ["none"] }),
  ...makeStaticRules("vis", constants.visibilityValues, { property: "visibility" }),
  ...makeStaticRules("float", constants.floatValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("clear", constants.clearValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("position", constants.positionValues),
  ...makeStaticRules("z-index", constants.zIndexValues),
  ...makeStaticRules("overlay", constants.overlayValues),
  ...makeStaticRules("anchor-scope", constants.anchorScopeValues),
  ...makeStaticRules("position-area", constants.positionAreaValues),
  ...makeStaticRules("position-try", constants.positionTryValues),
  ...makeStaticRules("position-try-fallbacks", constants.positionTryFallbackValues),
  ...makeStaticRules("position-try-order", constants.positionTryOrderValues),
  ...makeStaticRules("position-vis", constants.positionVisibilityValues, { property: "position-visibility" }),

  [/^display:(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["display:[]"] }],
  [/^z-index:(.+)$/, ([, v]) => ({ "z-index": h.bracket.cssvar.global.number(v) }), { autocomplete: ["z-index:<num>"] }],
  [/^overlay:(.+)$/, ([, v]) => ({ overlay: h.bracket.cssvar.global(v) }), { autocomplete: ["overlay:auto", "overlay:none"] }],
  [/^anchor-name:(.+)$/, ([, v]) => ({ "anchor-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["anchor-name:none", "anchor-name:[]"] }],
  [/^position-anchor:(.+)$/, ([, v]) => ({ "position-anchor": h.bracket.cssvar.global(v) ?? v }), { autocomplete: ["position-anchor:auto", "position-anchor:[]"] }],
  [/^anchor-scope:(.+)$/, ([, v]) => ({ "anchor-scope": bracketDashedIdentList(v) ?? h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["anchor-scope:none", "anchor-scope:all", "anchor-scope:[]"] }],
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) }), { autocomplete: ["position-area:top", "position-area:none", "position-area:[]"] }],
  [/^position-try:(.+)$/, ([, v]) => ({ "position-try": h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["position-try:flip-block", "position-try:most-height", "position-try:[]"] }],
  [/^position-try-fallbacks:(.+)$/, ([, v]) => ({ "position-try-fallbacks": h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["position-try-fallbacks:none", "position-try-fallbacks:flip-inline", "position-try-fallbacks:[]"] }],
  [/^position-try-order:(.+)$/, ([, v]) => ({ "position-try-order": h.bracket.cssvar.global(v) }), { autocomplete: ["position-try-order:normal", "position-try-order:most-inline-size", "position-try-order:[]"] }],
  [/^position-vis:(.+)$/, ([, v]) => ({ "position-visibility": h.bracket.cssvar.global(v) }), { autocomplete: ["position-vis:always", "position-vis:anchors-visible", "position-vis:[]"] }],
];
