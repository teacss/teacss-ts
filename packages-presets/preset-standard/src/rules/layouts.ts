import type { Rule } from "@teacss/core";
import { h, isBareDashedIdentifier, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { inferNumericFunction, normalizedCssIdentifier, splitTopLevelCommas } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import type { Theme } from "../types";

function dashedIdent(value: string): string | undefined {
  return isBareDashedIdentifier(value) ? value : undefined;
}

function bracketDashedIdentList(value: string): string | undefined {
  if (!value.startsWith("[") || !value.endsWith("]")) return;
  const arbitrary = value
    .slice(1, -1)
    .replace(/(^|[^\\])_/g, "$1 ")
    .replace(/\\_/g, "_");
  const names = splitTopLevelCommas(arbitrary);
  return names.length > 0 && names.every((name) => isBareDashedIdentifier(name.trim())) ? arbitrary : undefined;
}

function integerValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    const keyword = normalizedCssIdentifier(arbitrary.trim());
    if (keyword === "auto" || h.global(keyword) != null) return arbitrary;
    if (/^[+-]?\d+$/.test(arbitrary)) return arbitrary;
    const type = inferNumericFunction(arbitrary, new Set());
    return type === "number" || type === "unknown" ? arbitrary : undefined;
  }
  return h.cssvar.global(value) ?? (/^[+-]?\d+$/.test(value) ? value : undefined);
}

function anchorNameValue(value: string): string | undefined {
  return h.bracket(value) ?? h.cssvar.none.global(value) ?? dashedIdent(value);
}

const positionAnchorKeywords = new Set(["normal", "none", "auto", "match-parent"]);
function positionAnchorValue(value: string): string | undefined {
  return h.bracket(value) ?? h.cssvar.global(value) ?? (positionAnchorKeywords.has(value) ? value : dashedIdent(value));
}

function positionVisibilityValue(value: string): string | undefined {
  // Brackets are the escape hatch: syntactic validation only, never the
  // keyword table — a stale table must not make correct CSS unwritable.
  return h.bracket.cssvar.global(value);
}

const positionTryOrderKeywords = new Set(["normal", "most-width", "most-height", "most-block-size", "most-inline-size"]);
function positionTryValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return positionTryOrderKeywords.has(normalizedCssIdentifier(arbitrary.trim())) ? undefined : arbitrary;
  return h.cssvar.none.global(value) ?? dashedIdent(value);
}

export const layouts: Rule<Theme>[] = [
  ...makeGlobalRules("box-sizing", constants.boxSizingValues, { escapeHatch: true }),
  ...makeStaticRules("d", constants.displayValues, { property: "display" }),
  ...makeGlobalRules("vis", constants.visibilityValues, { property: "visibility", escapeHatch: true }),
  ...makeGlobalRules("float", constants.floatValues, { escapeHatch: true }),
  ...makeGlobalRules("clear", constants.clearValues, { escapeHatch: true }),
  ...makeGlobalRules("pos", constants.positionValues, { property: "position", escapeHatch: true }),
  ...makeStaticRules("z-index", constants.zIndexValues),
  ...makeGlobalRules("anchor-scope", constants.anchorScopeValues),
  ...makeStaticRules("position-area", constants.positionAreaValues),
  ...makeGlobalRules("position-try", constants.positionTryValues),
  ...makeGlobalRules("position-vis", constants.positionVisibilityValues, { property: "position-visibility" }),

  makeGlobalValueRule(/^d:(.+)$/, "display", ["d:[]"]),
  [/^z-index:(.+)$/, ([, v]) => ({ "z-index": integerValue(v) }), { autocomplete: ["z-index:<num>"] }],
  [/^anchor-name:(.+)$/, ([, v]) => ({ "anchor-name": anchorNameValue(v) }), { autocomplete: ["anchor-name:(none|--anchor|inherit|initial|revert|revert-layer|unset)", "anchor-name:[--anchor,_--tooltip]"] }],
  [/^position-anchor:(.+)$/, ([, v]) => ({ "position-anchor": positionAnchorValue(v) }), { autocomplete: ["position-anchor:(normal|none|auto|match-parent|--anchor|inherit|initial|revert|revert-layer|unset)"] }],
  [/^anchor-scope:(.+)$/, ([, v]) => ({ "anchor-scope": bracketDashedIdentList(v) ?? h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["anchor-scope:none", "anchor-scope:all", "anchor-scope:[]"] }],
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) }), { autocomplete: ["position-area:top", "position-area:none", "position-area:[]"] }],
  [/^position-try:(.+)$/, ([, v]) => ({ "position-try": positionTryValue(v) }), { autocomplete: ["position-try:flip-block", "position-try:[most-height_flip-block]", "position-try:[]"] }],
  [/^position-vis:(.+)$/, ([, v]) => ({ "position-visibility": positionVisibilityValue(v) }), { autocomplete: ["position-vis:always", "position-vis:anchor-visible", "position-vis:anchors-visible", "position-vis:[anchor-valid_no-overflow]", "position-vis:[]"] }],
];
