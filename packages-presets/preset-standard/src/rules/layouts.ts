import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import { inferNumericFunction, normalizedCssIdentifier, splitTopLevelCommas, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import { isBareDashedIdentifier } from "../helpers/merge-value-syntax";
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

const positionVisibilityComponents = new Set(["anchor-valid", "anchor-visible", "no-overflow"]);
const legacyPositionVisibilityComponents = new Map([
  ["anchors-valid", "anchor-valid"],
  ["anchors-visible", "anchor-visible"],
]);
function positionVisibilityValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    const normalized = normalizedCssIdentifier(arbitrary.trim());
    if (h.global(normalized) != null || /^var\(/i.test(arbitrary)) return arbitrary;
    if (normalized === "always") return arbitrary;
    const components = splitTopLevelWhitespace(arbitrary).map(normalizedCssIdentifier);
    const canonicalComponents = components.map((component) => legacyPositionVisibilityComponents.get(component) ?? component);
    if (canonicalComponents.length === 0 || new Set(canonicalComponents).size !== canonicalComponents.length || !canonicalComponents.every((component) => positionVisibilityComponents.has(component))) return;
    return canonicalComponents.some((component, index) => component !== components[index]) ? canonicalComponents.join(" ") : arbitrary;
  }
  return h.cssvar.global(value);
}

const positionTryOrderKeywords = new Set(["normal", "most-width", "most-height", "most-block-size", "most-inline-size"]);
function positionTryValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return positionTryOrderKeywords.has(normalizedCssIdentifier(arbitrary.trim())) ? undefined : arbitrary;
  return h.cssvar.none.global(value) ?? dashedIdent(value);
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
  ...makeStaticRules("d", constants.displayValues, { property: "display" }),
  ...makeStaticRules("vis", constants.visibilityValues, { property: "visibility" }),
  ...makeStaticRules("float", constants.floatValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("clear", constants.clearValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("position", constants.positionValues),
  ...makeStaticRules("z-index", constants.zIndexValues),
  ...makeStaticRules("overlay", constants.overlayValues),
  ...makeStaticRules("anchor-scope", constants.anchorScopeValues),
  ...makeStaticRules("position-area", constants.positionAreaValues),
  ...makeStaticRules("position-try", constants.positionTryValues),
  ...makeStaticRules("position-vis", constants.positionVisibilityValues, { property: "position-visibility" }),

  // CSS Anchor Positioning retains these plural spellings as legacy aliases.
  // Keep them matchable without advertising them in current autocomplete or vocabulary tables.
  [/^position-vis:anchors-(valid|visible)$/, ([, state]) => ({ "position-visibility": `anchor-${state}` })],
  [/^d:(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["d:[]"] }],
  [/^z-index:(.+)$/, ([, v]) => ({ "z-index": integerValue(v) }), { autocomplete: ["z-index:<num>"] }],
  [/^overlay:(.+)$/, ([, v]) => ({ overlay: h.bracket.cssvar.global(v) }), { autocomplete: ["overlay:auto", "overlay:none"] }],
  [/^anchor-name:(.+)$/, ([, v]) => ({ "anchor-name": anchorNameValue(v) }), { autocomplete: ["anchor-name:(none|--anchor|inherit|initial|revert|revert-layer|unset)", "anchor-name:[--anchor,_--tooltip]"] }],
  [/^position-anchor:(.+)$/, ([, v]) => ({ "position-anchor": positionAnchorValue(v) }), { autocomplete: ["position-anchor:(normal|none|auto|match-parent|--anchor|inherit|initial|revert|revert-layer|unset)"] }],
  [/^anchor-scope:(.+)$/, ([, v]) => ({ "anchor-scope": bracketDashedIdentList(v) ?? h.bracket.cssvar.none.global(v) ?? dashedIdent(v) }), { autocomplete: ["anchor-scope:none", "anchor-scope:all", "anchor-scope:[]"] }],
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) }), { autocomplete: ["position-area:top", "position-area:none", "position-area:[]"] }],
  [/^position-try:(.+)$/, ([, v]) => ({ "position-try": positionTryValue(v) }), { autocomplete: ["position-try:flip-block", "position-try:[most-height_flip-block]", "position-try:[]"] }],
  [/^position-vis:(.+)$/, ([, v]) => ({ "position-visibility": positionVisibilityValue(v) }), { autocomplete: ["position-vis:always", "position-vis:anchor-visible", "position-vis:[anchor-valid_no-overflow]"] }],
];
