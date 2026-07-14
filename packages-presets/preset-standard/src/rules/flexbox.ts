import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import { cssNumberRe, inferNumericFunction, isNegativeNumericLiteral, nonnegativeCssNumberRe, normalizedCssIdentifier, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

/**
 * Flexbox utilities, in TeaCSS colon syntax: `flex-direction:row`, `flex:1`,
 * `flex-basis:…`, `flex-grow:…`, `flex-shrink:…`, `order:…`, `gap:4`. (Grid lives
 * in grid.ts; box-alignment `justify-*`/`align-*`/`place-*` in alignments.ts.)
 *
 * Core value semantics only (as with sizing) — no bare-value `flex`→CSS-var convention.
 */

// flex-basis intrinsic-sizing keywords (mirrors sizing): fit/min/max → `*-content`; the others pass through.
function basisKeyword(value: string): string | undefined {
  if (value === "fit" || value === "min" || value === "max") return `${value}-content`;
  if (value === "content" || value === "stretch" || value === "contain") return value;
  return undefined;
}

function resolveFlexBasis(theme: Theme | undefined, value: string): string | number | undefined {
  if (value.startsWith("-")) return;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    if (normalizedCssIdentifier(arbitrary.trim()) === "none") return;
    return hasDefiniteNegativeComponent(arbitrary) ? undefined : arbitrary;
  }
  if (value === "none") return;
  const keyword = basisKeyword(value);
  if (keyword != null) return keyword;
  const escaped = h.cssvar.global.auto.full(value);
  if (escaped != null) return escaped;
  if (value === "px") return "1px";
  const fraction = h.fraction(value);
  if (fraction != null) return typeof fraction === "string" && fraction.startsWith("-") ? undefined : fraction;
  return resolveThemeVariable(theme, "container", value) ?? resolveThemeVariable(theme, "spacing", value) ?? h.spacing.rem(value);
}

function hasDefiniteNegativeComponent(value: string): boolean {
  return splitTopLevelWhitespace(value).some(isNegativeNumericLiteral);
}

function nonnegativeNumber(value: string): string | number | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    if (h.global(normalizedCssIdentifier(arbitrary.trim())) != null) return arbitrary;
    if (isNegativeNumericLiteral(arbitrary)) return;
    if (cssNumberRe.test(arbitrary)) return nonnegativeCssNumberRe.test(arbitrary) ? arbitrary : undefined;
    const type = inferNumericFunction(arbitrary, new Set());
    return type === "number" || type === "unknown" ? arbitrary : undefined;
  }
  return h.cssvar.global(value) ?? (nonnegativeCssNumberRe.test(value) ? value : undefined);
}

function flexShorthandValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return hasDefiniteNegativeComponent(arbitrary) ? undefined : arbitrary;
  const variable = h.cssvar(value);
  if (variable != null) return variable;
  const global = h.global(value);
  if (global != null) return global;
  return nonnegativeCssNumberRe.test(value) ? `${value} 1 0%` : undefined;
}

function integerValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    if (h.global(normalizedCssIdentifier(arbitrary.trim())) != null) return arbitrary;
    if (/^[+-]?\d+$/.test(arbitrary)) return arbitrary;
    const type = inferNumericFunction(arbitrary, new Set());
    return type === "number" || type === "unknown" ? arbitrary : undefined;
  }
  return h.cssvar.global(value) ?? (/^[+-]?\d+$/.test(value) ? value : undefined);
}

export const flexbox: Rule<Theme>[] = [
  // ── flex shorthand ───────────────────────────────────────────────────────
  ["flex:1", { flex: "1 1 0%" }],
  ["flex:auto", { flex: "1 1 auto" }],
  ["flex:initial", { flex: "0 1 auto" }],
  ["flex:none", { flex: "0 0 auto" }],
  // flex-direction: colon syntax only.
  ...makeStaticRules("flex-direction", constants.flexDirectionValues),
  // flex-wrap: colon syntax only.
  ...makeStaticRules("flex-wrap", constants.flexWrapValues),

  // ── order ────────────────────────────────────────────────────────────────
  ["order:first", { order: "calc(-infinity)" }],
  ["order:last", { order: "calc(infinity)" }],
  ["order:none", { order: "0" }],
  // flex:<number> normalizes; brackets and variables carry a complete shorthand.
  [/^flex:(.+)$/, ([, d]) => ({ flex: flexShorthandValue(d) }), { autocomplete: ["flex:1", "flex:auto", "flex:none", "flex:<num>", "flex:[]"] }],

  // ── flex-basis ─────────────────────────────────────────────────────────────
  [/^flex-basis:(.+)$/, ([, value], { theme }) => ({ "flex-basis": resolveFlexBasis(theme, value) }), { autocomplete: ["flex-basis:$container", "flex-basis:<num>", "flex-basis:(auto|full|content|min|max|fit|stretch|contain)"] }],

  // ── flex-grow ──────────────────────────────────────────────────────────────
  [/^flex-grow:(.+)$/, ([, d]) => ({ "flex-grow": nonnegativeNumber(d) }), { autocomplete: ["flex-grow:<num>"] }],
  // ── flex-shrink ────────────────────────────────────────────────────────────
  [/^flex-shrink:(.+)$/, ([, d]) => ({ "flex-shrink": nonnegativeNumber(d) }), { autocomplete: ["flex-shrink:<num>"] }],
  [/^order:(.+)$/, ([, v]) => ({ order: integerValue(v) }), { autocomplete: ["order:<num>", "order:first", "order:last", "order:none"] }],
];
