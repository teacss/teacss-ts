import type { Rule } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { resolveStandardThemeVariable } from "../helpers";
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
  const container = resolveStandardThemeVariable(theme, "container", value);
  if (container != null) return container;
  if (value.startsWith("-")) return;
  const direct = h.px(value);
  return direct != null && isCssLengthValue(direct) ? direct : undefined;
}

function resolveColumnsValue(value: string, theme: Theme): string | number | undefined {
  const container = resolveStandardThemeVariable(theme, "container", value);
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
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  return /^[1-9]\d*$/.test(candidate) ? candidate : undefined;
}

export const publishing: Rule<Theme>[] = [
  // Multicol longhands: count is a positive integer, width/height are non-negative lengths
  // (bare numbers use px), and fill/wrap are keyword enums.
  ...makeGlobalRules("column-count", constants.columnCountValues),
  ...makeGlobalRules("column-height", constants.columnHeightValues),
  ...makeGlobalRules("column-width", constants.columnWidthValues),
  ...makeGlobalRules("column-fill", constants.columnFillValues),
  ...makeGlobalRules("column-wrap", constants.columnWrapValues),
  // column-span (multicol): W3C `none | all`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("column-span", constants.columnSpanValues),
  ...makeGlobalRules("break-before", constants.breakBeforeValues, { escapeHatch: true }),
  ...makeGlobalRules("break-after", constants.breakAfterValues, { escapeHatch: true }),
  ...makeGlobalRules("break-inside", constants.breakInsideValues, { escapeHatch: true }),
  ...makeGlobalRules("box-decoration-break", constants.boxDecorationValues, { escapeHatch: true }),
  ...makeGlobalRules("page", constants.pageValues),
  ...makeGlobalRules("bookmark-level", constants.bookmarkLevelValues),
  ...makeGlobalRules("bookmark-state", constants.bookmarkStateValues),
  ...makeGlobalRules("running", constants.runningValues),
  ...makeGlobalRules("footnote-display", constants.footnoteDisplayValues),
  ...makeGlobalRules("footnote-policy", constants.footnotePolicyValues),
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
  makeGlobalValueRule(/^column-fill:(.+)$/, "column-fill", ["column-fill:balance", "column-fill:auto"]),
  makeGlobalValueRule(/^column-wrap:(.+)$/, "column-wrap", ["column-wrap:auto", "column-wrap:nowrap", "column-wrap:wrap"]),
  makeGlobalValueRule(/^column-span:(.+)$/, "column-span", "column-span:[]"),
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
  makeGlobalValueRule(/^bookmark-label:(.+)$/, "bookmark-label", ["bookmark-label:[content(text)]", "bookmark-label:[attr(title)]", "bookmark-label:<cssvar>"]),
  makeGlobalValueRule(/^bookmark-state:(.+)$/, "bookmark-state", ["bookmark-state:open", "bookmark-state:closed"]),
  [/^running:(.+)$/, ([, s]) => ({ running: h.bracket.cssvar.none.global.customIdent(s) }), { autocomplete: ["running:none", "running:<custom-ident>", "running:<cssvar>"] }],
  makeGlobalValueRule(/^footnote-display:(.+)$/, "footnote-display", ["footnote-display:block", "footnote-display:inline", "footnote-display:compact"]),
  makeGlobalValueRule(/^footnote-policy:(.+)$/, "footnote-policy", ["footnote-policy:auto", "footnote-policy:line", "footnote-policy:block"]),
];
