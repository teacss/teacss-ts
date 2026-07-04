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

export const anchors: Rule<Theme>[] = [
  [/^anchor-name:(.+)$/, ([, v]) => ({ "anchor-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["anchor-name:none", "anchor-name:[]"] }],
  [/^position-anchor:(.+)$/, ([, v]) => ({ "position-anchor": h.bracket.cssvar.global(v) ?? v }), { autocomplete: ["position-anchor:auto", "position-anchor:[]"] }],
  ...makeStaticRules("anchor-scope", constants.anchorScopeValues),
  [/^anchor-scope:(.+)$/, ([, v]) => ({ "anchor-scope": bracketDashedIdentList(v) ?? h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["anchor-scope:none", "anchor-scope:all", "anchor-scope:[]"] }],
  ...makeStaticRules("position-area", constants.positionAreaValues),
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) }), { autocomplete: ["position-area:top", "position-area:none", "position-area:[]"] }],
  ...makeStaticRules("position-try-fallbacks", constants.positionTryFallbackValues),
  [/^position-try-fallbacks:(.+)$/, ([, v]) => ({ "position-try-fallbacks": h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["position-try-fallbacks:none", "position-try-fallbacks:flip-inline", "position-try-fallbacks:[]"] }],
  ...makeStaticRules("position-try-order", constants.positionTryOrderValues),
  [/^position-try-order:(.+)$/, ([, v]) => ({ "position-try-order": h.bracket.cssvar.global(v) }), { autocomplete: ["position-try-order:normal", "position-try-order:most-inline-size", "position-try-order:[]"] }],
  ...makeStaticRules("position-vis", constants.positionVisibilityValues, { property: "position-visibility" }),
  [/^position-vis:(.+)$/, ([, v]) => ({ "position-visibility": h.bracket.cssvar.global(v) }), { autocomplete: ["position-vis:always", "position-vis:anchors-visible", "position-vis:[]"] }],
];
