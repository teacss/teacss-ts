import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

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

/**
 * List & counter utilities (CSS Lists module): the `list-style-*` longhands
 * (position / type / image — no `list-style:` shorthand, v00.01), the
 * `marker-side`, `counter-reset` / `counter-increment` / `counter-set` properties, `content`,
 * generated-content named strings/bookmarks, running elements, and paged-media footnotes.
 */
export const counters: Rule<Theme>[] = [
  // ── list-style: each sub-property maps 1:1 to its own prefix (no `list-style:` shorthand/overload, v00.01).
  //   Set position / type / image via their explicit `list-style-*:` prefixes.
  // list-style-position — W3C `inside | outside`.
  ...makeStaticRules("list-style-position", constants.listStylePositionValues),
  [/^list-style-position:(.+)$/, ([, s]) => ({ "list-style-position": h.bracket.cssvar.global(s) }), { autocomplete: "list-style-position:[]" }],
  // list-style-type — W3C `<counter-style> | <string> | none`; `zero`→`decimal-leading-zero`.
  ...makeStaticRules("list-style-type", constants.listStyleTypeValues, { valueMap: { zero: "decimal-leading-zero" } }),
  [/^list-style-type:(.+)$/, ([, s]) => ({ "list-style-type": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-type:[]" }],
  // list-style-image — W3C `<image> | none`; `[url(…)]`/`$var`/none/global.
  [/^list-style-image:(.+)$/, ([, s]) => ({ "list-style-image": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-image:[]" }],
  // marker-side — W3C `match-self | match-parent`; `list-marker-side:` avoids the existing `marker-*` token family.
  ...makeStaticRules("list-marker-side", constants.markerSideValues, { property: "marker-side" }),
  [/^list-marker-side:(.+)$/, ([, s]) => ({ "marker-side": h.bracket.cssvar.global(s) }), { autocomplete: ["list-marker-side:match-self", "list-marker-side:match-parent", "list-marker-side:[]"] }],

  // counter-reset / counter-increment / counter-set: `none | [<name> <int>?]+`. name+int pairs via `[…]`
  // (`counter-reset:[section_1]` → `section 1`); a bare name passes through; `none`/`$var`/globals direct.
  [/^counter-reset:(.+)$/, ([, s]) => ({ "counter-reset": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["counter-reset:none", "counter-reset:[]"] }],
  [/^counter-increment:(.+)$/, ([, s]) => ({ "counter-increment": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["counter-increment:none", "counter-increment:[]"] }],
  [/^counter-set:(.+)$/, ([, s]) => ({ "counter-set": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["counter-set:none", "counter-set:[]"] }],
  // content: W3C keywords (normal/none/quote keywords) static; `empty`→`""`, `[…]` (string/image/counter/attr)/`$var`/globals via the dynamic rule.
  ...makeStaticRules("content", constants.contentValues),
  [/^content:(.+)$/, ([, v]) => ({ content: h.bracket.none.empty.cssvar.global(v) }), { autocomplete: "content:[]" }],
  // quotes: W3C `none | auto | [<string> <string>]+`. `none`/`auto` enums direct. Custom quote-pair strings need
  // quotes which `[…]` cannot emit (same limit as `content`/`font-feature`), so a pair list (e.g. `"«" "»"`) must come through a `$var`.
  ...makeStaticRules("quotes", constants.quotesValues),
  [/^quotes:(.+)$/, ([, s]) => ({ quotes: h.bracket.cssvar.global(s) }), { autocomplete: ["quotes:none", "quotes:auto", "quotes:$q"] }],

  // Generated content / paged media. Complex `<content-list>` values use `[…]`;
  // bare identifiers are only accepted where the W3C grammar calls for a custom ident.
  ...makeStaticRules("string-set", constants.stringSetValues),
  [/^string-set:(.+)$/, ([, s]) => ({ "string-set": h.bracket.cssvar.global(s) }), { autocomplete: ["string-set:none", "string-set:[heading_content(text)]", "string-set:$strings"] }],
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
