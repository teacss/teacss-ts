import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import { splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

/**
 * List & counter utilities (CSS Lists module): the `list-style-*` longhands
 * (position / type / image — no `list-style:` shorthand, v00.01), the
 * `marker-side`, `counter-reset` / `counter-increment` / `counter-set` properties, `content`,
 * generated-content named strings/bookmarks, running elements, and paged-media footnotes.
 */
function resolveCounterValue(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (value === "none") return value;
  const candidate = h.bracket(value) ?? value;
  const components = splitTopLevelWhitespace(candidate);
  if (components.length === 0) return;
  let hasName = false;
  let previousWasInteger = false;
  for (const component of components) {
    if (/^[+-]?\d+$/.test(component)) {
      if (!hasName || previousWasInteger) return;
      previousWasInteger = true;
      continue;
    }
    if (component === "none" || h.customIdent(component) == null) return;
    hasName = true;
    previousWasInteger = false;
  }
  return candidate;
}

export const contents: Rule<Theme>[] = [
  // ── list-style: each sub-property maps 1:1 to its own prefix (no `list-style:` shorthand/overload, v00.01).
  //   Set position / type / image via their explicit `list-style-*:` prefixes.
  // list-style-position — W3C `inside | outside`.
  ...makeStaticRules("list-style-position", constants.listStylePositionValues),
  // list-style-type — W3C `<counter-style> | <string> | none`; `zero`→`decimal-leading-zero`.
  ...makeStaticRules("list-style-type", constants.listStyleTypeValues, { valueMap: { zero: "decimal-leading-zero" } }),
  // marker-side — W3C `match-self | match-parent`; `list-marker-side:` avoids the existing `marker-*` token family.
  ...makeStaticRules("list-marker-side", constants.markerSideValues, { property: "marker-side" }),
  // content: W3C keywords (normal/none/quote keywords) static; `empty`→`""`, `[…]` (string/image/counter/attr)/`$var`/globals via the dynamic rule.
  ...makeStaticRules("content", constants.contentValues),
  // quotes: W3C `none | auto | [<string> <string>]+`. `none`/`auto` enums direct. Custom quote-pair strings need
  // quotes which `[…]` cannot emit (same limit as `content`/`font-feature`), so a pair list (e.g. `"«" "»"`) must come through a `$var`.
  ...makeStaticRules("quotes", constants.quotesValues),

  // Generated content / paged media. Complex `<content-list>` values use `[…]`;
  // bare identifiers are only accepted where the W3C grammar calls for a custom ident.
  ...makeStaticRules("string-set", constants.stringSetValues),
  [/^list-style-position:(.+)$/, ([, s]) => ({ "list-style-position": h.bracket.cssvar.global(s) }), { autocomplete: "list-style-position:[]" }],
  [/^list-style-type:(.+)$/, ([, s]) => ({ "list-style-type": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-type:[]" }],
  // list-style-image — W3C `<image> | none`; `[url(…)]`/`$var`/none/global.
  [/^list-style-image:(.+)$/, ([, s]) => ({ "list-style-image": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-image:[]" }],
  [/^list-marker-side:(.+)$/, ([, s]) => ({ "marker-side": h.bracket.cssvar.global(s) }), { autocomplete: ["list-marker-side:match-self", "list-marker-side:match-parent", "list-marker-side:[]"] }],

  // counter-reset / counter-increment / counter-set: `none | [<name> <int>?]+`. name+int pairs via `[…]`
  // (`counter-reset:[section_1]` → `section 1`); a bare name passes through; `none`/`$var`/globals direct.
  [/^counter-reset:(.+)$/, ([, s]) => ({ "counter-reset": resolveCounterValue(s) }), { autocomplete: ["counter-reset:none", "counter-reset:[]"] }],
  [/^counter-increment:(.+)$/, ([, s]) => ({ "counter-increment": resolveCounterValue(s) }), { autocomplete: ["counter-increment:none", "counter-increment:[]"] }],
  [/^counter-set:(.+)$/, ([, s]) => ({ "counter-set": resolveCounterValue(s) }), { autocomplete: ["counter-set:none", "counter-set:[]"] }],
  [/^content:(.+)$/, ([, v]) => ({ content: h.bracket.none.empty.cssvar.global(v) }), { autocomplete: "content:[]" }],
  [/^quotes:(.+)$/, ([, s]) => ({ quotes: h.bracket.cssvar.global(s) }), { autocomplete: ["quotes:none", "quotes:auto", "quotes:$q"] }],
  [/^string-set:(.+)$/, ([, s]) => ({ "string-set": h.bracket.cssvar.global(s) }), { autocomplete: ["string-set:none", "string-set:[heading_content(text)]", "string-set:$strings"] }],
];
