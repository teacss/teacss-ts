import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import { isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

/**
 * Publishing and paged-output utilities: multicol, fragmentation, named pages,
 * margin trimming, pagination line controls, bookmarks, running elements, and
 * footnotes.
 */

function resolveColumnLength(value: string, theme: Theme): string | number | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) {
    if (h.global(escaped) != null || escaped === "auto") return escaped;
    return splitTopLevelWhitespace(escaped).length === 1 && isCssLengthValue(escaped) && !isNegativeNumericLiteral(escaped) ? escaped : undefined;
  }
  const container = resolveThemeVariable(theme, "container", value);
  if (container != null) return container;
  if (value.startsWith("-")) return;
  const direct = h.px(value);
  return direct != null && isCssLengthValue(direct) ? direct : undefined;
}

function resolveColumnsValue(value: string, theme: Theme): string | number | undefined {
  const container = resolveThemeVariable(theme, "container", value);
  if (container != null) return container;
  const global = h.global(value);
  if (global != null || value === "auto") return global ?? value;
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const count = h.positiveInteger(value);
  if (count != null) return count;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;

  const components = splitTopLevelWhitespace(arbitrary);
  if (components.length === 1) {
    const component = components[0];
    if (component === "auto" || h.positiveInteger(component) != null || (isCssLengthValue(component) && !isNegativeNumericLiteral(component))) return arbitrary;
    return;
  }
  if (components.length !== 2) return;
  const counts = components.filter((component) => h.positiveInteger(component) != null);
  const widths = components.filter((component) => component === "auto" || (isCssLengthValue(component) && !isNegativeNumericLiteral(component)));
  return counts.length === 1 && widths.length === 1 ? arbitrary : undefined;
}

function resolvePositiveInteger(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  return /^[1-9]\d*$/.test(candidate) ? candidate : undefined;
}

export const publishing: Rule<Theme>[] = [
  // Multicol longhands: count is a positive integer, width/height are non-negative lengths
  // (bare numbers use px), and fill/wrap are keyword enums.
  ...makeStaticRules("column-count", constants.columnCountValues),
  ...makeStaticRules("column-height", constants.columnHeightValues),
  ...makeStaticRules("column-width", constants.columnWidthValues),
  ...makeStaticRules("column-fill", constants.columnFillValues),
  ...makeStaticRules("column-wrap", constants.columnWrapValues),
  // column-span (multicol): W3C `none | all`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("column-span", constants.columnSpanValues),
  ...makeStaticRules("break-before", constants.breakBeforeValues),
  ...makeStaticRules("break-after", constants.breakAfterValues),
  ...makeStaticRules("break-inside", constants.breakInsideValues),
  ...makeStaticRules("box-decoration-break", constants.boxDecorationValues),
  ...makeStaticRules("page", constants.pageValues),
  ...makeStaticRules("bookmark-level", constants.bookmarkLevelValues),
  ...makeStaticRules("bookmark-state", constants.bookmarkStateValues),
  ...makeStaticRules("running", constants.runningValues),
  ...makeStaticRules("footnote-display", constants.footnoteDisplayValues),
  ...makeStaticRules("footnote-policy", constants.footnotePolicyValues),
  // columns: container keys (`3c` → var(--container-3c)), `auto`, a column count
  // (number), or arbitrary / css-var.
  [
    /^columns:(.+)$/,
    ([, v], { theme }) => {
      const value = resolveColumnsValue(v, theme);
      return value == null ? undefined : { columns: value };
    },
    { autocomplete: ["columns:auto", "columns:$container", "columns:<integer>"] },
  ],
  [/^column-count:(.+)$/, ([, v]) => ({ "column-count": resolvePositiveInteger(v) }), { autocomplete: ["column-count:auto", "column-count:<integer>"] }],
  [/^column-height:(.+)$/, ([, v], { theme }) => ({ "column-height": resolveColumnLength(v, theme) }), { autocomplete: ["column-height:auto", "column-height:<length>"] }],
  [/^column-width:(.+)$/, ([, v], { theme }) => ({ "column-width": resolveColumnLength(v, theme) }), { autocomplete: ["column-width:auto", "column-width:<length>"] }],
  [/^column-fill:(.+)$/, ([, v]) => ({ "column-fill": h.bracket.cssvar.global(v) }), { autocomplete: ["column-fill:balance", "column-fill:auto"] }],
  [/^column-wrap:(.+)$/, ([, v]) => ({ "column-wrap": h.bracket.cssvar.global(v) }), { autocomplete: ["column-wrap:auto", "column-wrap:nowrap", "column-wrap:wrap"] }],
  [/^column-span:(.+)$/, ([, v]) => ({ "column-span": h.bracket.cssvar.global(v) }), { autocomplete: "column-span:[]" }],
  [
    /^page:(.+)$/,
    ([, v]) => {
      const page = h.bracket.cssvar.global.customIdent(v);
      if (page != null) return { page };
    },
    { autocomplete: ["page:auto", "page:<custom-ident>", "page:[]"] },
  ],
  [/^orphans:(.+)$/, ([, v]) => ({ orphans: h.bracket.cssvar.global.positiveInteger(v) }), { autocomplete: ["orphans:<integer>"] }],
  [/^widows:(.+)$/, ([, v]) => ({ widows: h.bracket.cssvar.global.positiveInteger(v) }), { autocomplete: ["widows:<integer>"] }],
  [/^bookmark-level:(.+)$/, ([, s]) => ({ "bookmark-level": h.bracket.cssvar.global.positiveInteger(s) }), { autocomplete: ["bookmark-level:none", "bookmark-level:<integer>"] }],
  [/^bookmark-label:(.+)$/, ([, s]) => ({ "bookmark-label": h.bracket.cssvar.global(s) }), { autocomplete: ["bookmark-label:[content(text)]", "bookmark-label:[attr(title)]", "bookmark-label:<cssvar>"] }],
  [/^bookmark-state:(.+)$/, ([, s]) => ({ "bookmark-state": h.bracket.cssvar.global(s) }), { autocomplete: ["bookmark-state:open", "bookmark-state:closed"] }],
  [/^running:(.+)$/, ([, s]) => ({ running: h.bracket.cssvar.none.global.customIdent(s) }), { autocomplete: ["running:none", "running:<custom-ident>", "running:<cssvar>"] }],
  [/^footnote-display:(.+)$/, ([, s]) => ({ "footnote-display": h.bracket.cssvar.global(s) }), { autocomplete: ["footnote-display:block", "footnote-display:inline", "footnote-display:compact"] }],
  [/^footnote-policy:(.+)$/, ([, s]) => ({ "footnote-policy": h.bracket.cssvar.global(s) }), { autocomplete: ["footnote-policy:auto", "footnote-policy:line", "footnote-policy:block"] }],
];
