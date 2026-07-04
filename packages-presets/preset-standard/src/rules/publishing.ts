import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Layout utilities that don't belong to a more specific module: `aspect-ratio`,
 * multicol (`columns`, `column-span`), fragmentation (`break-before/after/inside`),
 * `overflow` (+ -x/-y, `overflow-anchor`, `overflow-clip-margin`), and replaced-element
 * box fitting (`object-fit`, `object-position`).
 *
 * `aspect-ratio` keywords reuse the `square`/`video`/fraction handlers.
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
  // Multicol longhands: `column-count` is a positive integer, `column-width` is a non-negative
  // length (bare numbers use px), and `column-fill` is a keyword enum.
  ...makeStaticRules("column-count", constants.columnCountValues),
  [/^column-count:(.+)$/, ([, v]) => ({ "column-count": resolvePositiveInteger(v) }), { autocomplete: ["column-count:auto", "column-count:<integer>"] }],
  ...makeStaticRules("column-width", constants.columnWidthValues),
  [/^column-width:(.+)$/, ([, v], { theme }) => ({ "column-width": resolveColumnWidth(v, theme) }), { autocomplete: ["column-width:auto", "column-width:<length>"] }],
  ...makeStaticRules("column-fill", constants.columnFillValues),
  [/^column-fill:(.+)$/, ([, v]) => ({ "column-fill": h.bracket.cssvar.global(v) }), { autocomplete: ["column-fill:balance", "column-fill:auto"] }],
  // column-span (multicol): W3C `none | all`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("column-span", constants.columnSpanValues),
  [/^column-span:(.+)$/, ([, v]) => ({ "column-span": h.bracket.cssvar.global(v) }), { autocomplete: "column-span:[]" }],
  ...makeStaticRules("break-before", constants.breakBeforeValues),
  ...makeStaticRules("break-after", constants.breakAfterValues),
  ...makeStaticRules("break-inside", constants.breakInsideValues),
  ...makeStaticRules("box-decoration", constants.boxDecorationValues, { property: "box-decoration-break" }),
  ...makeStaticRules("page", constants.pageValues),
  [
    /^page:(.+)$/,
    ([, v]) => {
      const page = resolvePageName(v);
      if (page != null) return { page };
    },
    { autocomplete: ["page:auto", "page:<custom-ident>", "page:[]"] },
  ],
  ...makeStaticRules("margin-trim", constants.marginTrimValues),
  [/^margin-trim:(.+)$/, ([, v]) => ({ "margin-trim": h.bracket.cssvar.global(v) }), { autocomplete: ["margin-trim:none", "margin-trim:block", "margin-trim:[]"] }],
  [/^orphans:(.+)$/, ([, v]) => ({ orphans: resolvePositiveInteger(v) }), { autocomplete: ["orphans:<integer>"] }],
  [/^widows:(.+)$/, ([, v]) => ({ widows: resolvePositiveInteger(v) }), { autocomplete: ["widows:<integer>"] }],
  ...makeStaticRules("bookmark-level", constants.bookmarkLevelValues),
  [/^bookmark-level:(.+)$/, ([, s]) => ({ "bookmark-level": positiveInteger(s) }), { autocomplete: ["bookmark-level:none", "bookmark-level:<integer>"] }],
  [/^bookmark-label:(.+)$/, ([, s]) => ({ "bookmark-label": h.bracket.cssvar.global(s) }), { autocomplete: ["bookmark-label:[content(text)]", "bookmark-label:[attr(title)]", "bookmark-label:$label"] }],
  ...makeStaticRules("bookmark-state", constants.bookmarkStateValues),
  [/^bookmark-state:(.+)$/, ([, s]) => ({ "bookmark-state": h.bracket.cssvar.global(s) }), { autocomplete: ["bookmark-state:open", "bookmark-state:closed"] }],
  ...makeStaticRules("running", constants.runningValues),
  [/^running:(.+)$/, ([, s]) => ({ running: customIdent(s) }), { autocomplete: ["running:none", "running:<custom-ident>", "running:$name"] }],
  ...makeStaticRules("footnote-display", constants.footnoteDisplayValues),
  [/^footnote-display:(.+)$/, ([, s]) => ({ "footnote-display": h.bracket.cssvar.global(s) }), { autocomplete: ["footnote-display:block", "footnote-display:inline", "footnote-display:compact"] }],
  ...makeStaticRules("footnote-policy", constants.footnotePolicyValues),
  [/^footnote-policy:(.+)$/, ([, s]) => ({ "footnote-policy": h.bracket.cssvar.global(s) }), { autocomplete: ["footnote-policy:auto", "footnote-policy:line", "footnote-policy:block"] }],
];
