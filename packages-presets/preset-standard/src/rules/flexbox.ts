import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Flexbox utilities, in TeaCSS colon syntax: `flex-direction:row`, `flex:1`,
 * `flex-basis:…`, `flex-grow:…`, `flex-shrink:…`, `order:…`, `gap:4`. (Grid lives
 * in grid.ts; box-alignment `justify-*`/`align-*`/`place-*` in alignments.ts.)
 *
 * Core value semantics only (as with sizing) — no bare-value `flex`→CSS-var convention.
 */

// flex-basis intrinsic-sizing keywords (mirrors sizing): fit/min/max → `*-content`; content/stretch pass through.
function basisKeyword(value: string): string | undefined {
  if (value === "fit" || value === "min" || value === "max") return `${value}-content`;
  if (value === "content" || value === "stretch") return value;
  return undefined;
}

function resolveFlexBasis(theme: Theme | undefined, value: string): string | number | undefined {
  return resolveThemeVariable(theme, "container", value) ?? resolveThemeVariable(theme, "spacing", value) ?? basisKeyword(value) ?? h.bracket.cssvar.global.auto.full.spacing.fraction.rem(value);
}

export const flexbox: Rule<Theme>[] = [
  // ── flex shorthand ───────────────────────────────────────────────────────
  ["flex:1", { flex: "1 1 0%" }],
  ["flex:auto", { flex: "1 1 auto" }],
  ["flex:initial", { flex: "0 1 auto" }],
  ["flex:none", { flex: "none" }],
  // flex-direction: colon syntax only.
  ...makeStaticRules("flex-direction", constants.flexDirectionValues),
  // flex-wrap: colon syntax only.
  ...makeStaticRules("flex-wrap", constants.flexWrapValues),

  // ── order ────────────────────────────────────────────────────────────────
  ["order:first", { order: "calc(-infinity)" }],
  ["order:last", { order: "calc(infinity)" }],
  ["order:none", { order: "0" }],
  // flex:<number> / flex:[…] / flex:$x
  [/^flex:(.+)$/, ([, d]) => ({ flex: h.bracket.cssvar.global.number(d) }), { autocomplete: ["flex:1", "flex:auto", "flex:none", "flex:<num>"] }],

  // ── flex-basis ─────────────────────────────────────────────────────────────
  [/^flex-basis:(.+)$/, ([, value], { theme }) => ({ "flex-basis": resolveFlexBasis(theme, value) }), { autocomplete: ["flex-basis:$container", "flex-basis:<num>", "flex-basis:(auto|full|content|min|max|fit|stretch)"] }],

  // ── flex-grow ──────────────────────────────────────────────────────────────
  [/^flex-grow:(.+)$/, ([, d]) => ({ "flex-grow": h.bracket.cssvar.global.number(d) }), { autocomplete: ["flex-grow:<num>"] }],
  // ── flex-shrink ────────────────────────────────────────────────────────────
  [/^flex-shrink:(.+)$/, ([, d]) => ({ "flex-shrink": h.bracket.cssvar.global.number(d) }), { autocomplete: ["flex-shrink:<num>"] }],
  [/^order:(.+)$/, ([, v]) => ({ order: h.bracket.cssvar.global.number(v) }), { autocomplete: ["order:<num>", "order:first", "order:last", "order:none"] }],
];
