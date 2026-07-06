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

export const flexbox: Rule<Theme>[] = [
  // ── flex shorthand ───────────────────────────────────────────────────────
  ["flex:1", { flex: "1 1 0%" }],
  ["flex:auto", { flex: "1 1 auto" }],
  ["flex:initial", { flex: "0 1 auto" }],
  ["flex:none", { flex: "none" }],
  // flex-direction: colon `flex-direction:row` + bare convenience `flex-row` / `flex-row-reverse` / `flex-column` / `flex-column-reverse`
  ...makeStaticRules("flex-direction", constants.flexDirectionValues),
  ...constants.flexDirectionValues.map((v): Rule<Theme> => [`flex-${v}`, { "flex-direction": v }]),
  // flex-wrap: colon `flex-wrap:nowrap` + bare convenience `flex-wrap` / `flex-nowrap` / `flex-wrap-reverse`
  ...makeStaticRules("flex-wrap", constants.flexWrapValues),
  ...constants.flexWrapValues.map((v): Rule<Theme> => [`flex-${v}`, { "flex-wrap": v }]),

  // ── order ────────────────────────────────────────────────────────────────
  ["order:first", { order: "calc(-infinity)" }],
  ["order:last", { order: "calc(infinity)" }],
  ["order:none", { order: "0" }],
  // flex:<number> / flex:[…] / flex:$x
  [/^flex:(.+)$/, ([, d]) => ({ flex: h.bracket.cssvar.global.number(d) }), { autocomplete: ["flex:1", "flex:auto", "flex:none", "flex:<num>"] }],

  // ── flex-basis (`flex-basis:` / `basis:`) ──────────────────────────────────
  [
    /^flex-basis:(.+)$/,
    ([, d], { theme }) => ({ "flex-basis": resolveThemeVariable(theme, "container", d) ?? resolveThemeVariable(theme, "spacing", d) ?? basisKeyword(d) ?? h.bracket.cssvar.global.auto.full.spacing.fraction.rem(d) }),
    { autocomplete: ["flex-basis:$container", "flex-basis:<num>", "flex-basis:(auto|full|content|min|max|fit|stretch)"] },
  ],

  // ── flex-grow (`flex-grow:` / `grow:`) ─────────────────────────────────────
  [/^flex-grow:(.+)$/, ([, d]) => ({ "flex-grow": h.bracket.cssvar.global.number(d) }), { autocomplete: ["flex-grow:<num>"] }],
  // ── flex-shrink (`flex-shrink:` / `shrink:`); `none` is a convenience for 0 ─
  [/^flex-shrink:(.+)$/, ([, d]) => ({ "flex-shrink": d === "none" ? "0" : h.bracket.cssvar.global.number(d) }), { autocomplete: ["flex-shrink:<num>", "flex-shrink:none"] }],
  [/^order:(.+)$/, ([, v]) => ({ order: h.bracket.cssvar.global.number(v) }), { autocomplete: ["order:<num>", "order:first", "order:last", "order:none"] }],
];
