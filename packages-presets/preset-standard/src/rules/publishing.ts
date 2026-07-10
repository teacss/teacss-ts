import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Publishing and paged-output utilities: multicol, fragmentation, named pages,
 * margin trimming, pagination line controls, bookmarks, running elements, and
 * footnotes.
 */

const customIdentRe = /^(?:-?[_A-Za-z]|--[_A-Za-z])[-_A-Za-z0-9]*$/;

function positiveInteger(value: string): string | undefined {
  const arbitrary = h.bracket.cssvar.global(value);
  if (arbitrary != null) return arbitrary;
  return /^[1-9]\d*$/.test(value) ? value : undefined;
}

function customIdent(value: string): string | undefined {
  const arbitrary = h.bracket.cssvar.none.global(value);
  if (arbitrary != null) return arbitrary;
  return customIdentRe.test(value) ? value : undefined;
}

function resolvePositiveInteger(value: string): string | number | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (/^[1-9]\d*$/.test(value)) return Number.parseInt(value, 10);
}

function resolvePageName(value: string): string | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  return /^(?:-?[_A-Za-z]|--[_A-Za-z])[-_A-Za-z0-9]*$/.test(value) ? value : undefined;
}

function resolveColumnWidth(value: string, theme: Theme): string | number | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  const container = resolveThemeVariable(theme, "container", value);
  if (container != null) return container;
  if (value.startsWith("-")) return;
  return h.bracket.cssvar.global.px(value);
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
      const value = resolveThemeVariable(theme, "container", v) ?? h.bracket.cssvar.global.auto.number(v);
      return value == null ? undefined : { columns: value };
    },
    { autocomplete: ["columns:auto", "columns:$container", "columns:<num>"] },
  ],
  [/^column-count:(.+)$/, ([, v]) => ({ "column-count": resolvePositiveInteger(v) }), { autocomplete: ["column-count:auto", "column-count:<integer>"] }],
  [/^column-height:(.+)$/, ([, v], { theme }) => ({ "column-height": resolveColumnWidth(v, theme) }), { autocomplete: ["column-height:auto", "column-height:<length>"] }],
  [/^column-width:(.+)$/, ([, v], { theme }) => ({ "column-width": resolveColumnWidth(v, theme) }), { autocomplete: ["column-width:auto", "column-width:<length>"] }],
  [/^column-fill:(.+)$/, ([, v]) => ({ "column-fill": h.bracket.cssvar.global(v) }), { autocomplete: ["column-fill:balance", "column-fill:auto"] }],
  [/^column-wrap:(.+)$/, ([, v]) => ({ "column-wrap": h.bracket.cssvar.global(v) }), { autocomplete: ["column-wrap:auto", "column-wrap:nowrap", "column-wrap:wrap"] }],
  [/^column-span:(.+)$/, ([, v]) => ({ "column-span": h.bracket.cssvar.global(v) }), { autocomplete: "column-span:[]" }],
  [
    /^page:(.+)$/,
    ([, v]) => {
      const page = resolvePageName(v);
      if (page != null) return { page };
    },
    { autocomplete: ["page:auto", "page:<custom-ident>", "page:[]"] },
  ],
  [/^orphans:(.+)$/, ([, v]) => ({ orphans: resolvePositiveInteger(v) }), { autocomplete: ["orphans:<integer>"] }],
  [/^widows:(.+)$/, ([, v]) => ({ widows: resolvePositiveInteger(v) }), { autocomplete: ["widows:<integer>"] }],
  [/^bookmark-level:(.+)$/, ([, s]) => ({ "bookmark-level": positiveInteger(s) }), { autocomplete: ["bookmark-level:none", "bookmark-level:<integer>"] }],
  [/^bookmark-label:(.+)$/, ([, s]) => ({ "bookmark-label": h.bracket.cssvar.global(s) }), { autocomplete: ["bookmark-label:[content(text)]", "bookmark-label:[attr(title)]", "bookmark-label:$label"] }],
  [/^bookmark-state:(.+)$/, ([, s]) => ({ "bookmark-state": h.bracket.cssvar.global(s) }), { autocomplete: ["bookmark-state:open", "bookmark-state:closed"] }],
  [/^running:(.+)$/, ([, s]) => ({ running: customIdent(s) }), { autocomplete: ["running:none", "running:<custom-ident>", "running:$name"] }],
  [/^footnote-display:(.+)$/, ([, s]) => ({ "footnote-display": h.bracket.cssvar.global(s) }), { autocomplete: ["footnote-display:block", "footnote-display:inline", "footnote-display:compact"] }],
  [/^footnote-policy:(.+)$/, ([, s]) => ({ "footnote-policy": h.bracket.cssvar.global(s) }), { autocomplete: ["footnote-policy:auto", "footnote-policy:line", "footnote-policy:block"] }],
];
