import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Text utilities — every `text-*` longhand plus the overloaded `text:` prefix,
 * in TeaCSS colon syntax. Split out of `typography.ts` alongside `fonts.ts`.
 *
 * `text:` is overloaded: static enums (align / transform / wrap / overflow /
 * orientation) win first via rulesStaticMap; the dynamic `text:` color fallback
 * runs last. Each longhand also exposes its full `text-…:` prefix (which takes
 * globals / arbitrary), and the decoration family additionally provides the
 * `decoration:` / `decoration-{line,style,color,thickness}:` abbreviations.
 */
export const texts: Rule<Theme>[] = [
  // ── text: align / transform / wrap / overflow / orientation ──────────────
  // text-align: `text-align:` (full) + `text:` (abbrev). The full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-align", "text"], constants.textAlignValues),
  [/^text-align:(.+)$/, ([, s]) => ({ "text-align": h.bracket.cssvar.global(s) }), { autocomplete: "text-align:[]" }],
  // text-transform: `text-transform:` (full) + `text:` (abbrev; `normalcase`→`none`). Full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-transform", "text"], constants.textTransformValues, { valueMap: { normalcase: "none" } }),
  [/^text-transform:(.+)$/, ([, s]) => ({ "text-transform": h.bracket.cssvar.global(s) }), { autocomplete: "text-transform:[]" }],
  // text-wrap: `text-wrap:` (full) + `text:` (abbrev). Full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-wrap", "text"], constants.textWrapValues),
  [/^text-wrap:(.+)$/, ([, s]) => ({ "text-wrap": h.bracket.cssvar.global(s) }), { autocomplete: "text-wrap:[]" }],
  // text-orientation: `text-orientation:` (full) + `text:` (abbrev). Full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-orientation", "text"], constants.textOrientationValues),
  [/^text-orientation:(.+)$/, ([, s]) => ({ "text-orientation": h.bracket.cssvar.global(s) }), { autocomplete: "text-orientation:[]" }],
  // text-overflow: `text-overflow:` (full) + `text:` (abbrev; `truncate`→`ellipsis`). Full prefix also takes string/globals/arbitrary.
  ...makeStaticRules(["text-overflow", "text"], constants.textOverflowValues, { valueMap: { truncate: "ellipsis" } }),
  [/^text-overflow:(.+)$/, ([, s]) => ({ "text-overflow": h.bracket.cssvar.global(s) }), { autocomplete: "text-overflow:[]" }],
  ["text-truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  // color: `text-color:` (full name) + `text:` (abbrev). Dynamic color (palette / arbitrary / $x / current / /NN). On `text:` the static text-* enums win first; color is the last fallback.
  [/^(?:text-color|text):(.+)$/, colorHandler("color"), { autocomplete: "text-color:$colors" }],
  [/^text-indent:(.+)$/, ([, s]) => ({ "text-indent": h.bracket.cssvar.global.fraction.rem(s) }), { autocomplete: "text-indent:<num>" }],

  // ── text decoration: `text-decoration-{line,style,color,thickness}:` (full) + `decoration-{line,style,color,thickness}:` (abbrev) + `decoration:` (overloaded family abbrev) ──
  ...makeStaticRules(["text-decoration-line", "decoration-line", "decoration"], constants.decorationLineValues, { valueMap: { strikeline: "line-through" } }),
  [/^(?:text-decoration-line|decoration-line):(.+)$/, ([, s]) => ({ "text-decoration-line": h.bracket.cssvar.global(s) }), { autocomplete: "text-decoration-line:[]" }],
  ...makeStaticRules(["text-decoration-style", "decoration-style", "decoration"], constants.decorationStyleValues),
  [/^(?:text-decoration-style|decoration-style):(.+)$/, ([, s]) => ({ "text-decoration-style": h.bracket.cssvar.global(s) }), { autocomplete: "text-decoration-style:[]" }],
  [/^(?:text-decoration-color|decoration-color):(.+)$/, colorHandler("text-decoration-color"), { autocomplete: "text-decoration-color:$colors" }],
  [/^decoration:(.+)$/, colorHandler("text-decoration-color"), { autocomplete: "decoration:$colors" }],
  // text-decoration-thickness: `text-decoration-thickness:` (full) + `decoration-thickness:` (abbrev); auto/from-font also via `decoration:` family.
  ...makeStaticRules("decoration", constants.decorationThicknessValues, { property: "text-decoration-thickness" }),
  [
    /^(?:text-decoration-thickness|decoration-thickness):(.+)$/,
    ([, b]) => ({ "text-decoration-thickness": b === "auto" || b === "from-font" ? b : h.bracket.cssvar.global.px(b) }),
    { autocomplete: ["(text-decoration-thickness|decoration-thickness):<num>", "(text-decoration-thickness|decoration-thickness):(auto|from-font)"] },
  ],
  // text-underline-offset: `text-underline-offset:` (full) + `underline-offset:` (abbrev); auto | <length>(bare→px) | <percentage> | [...] | $var | globals.
  [/^(?:text-underline-offset|underline-offset):(.+)$/, ([, s]) => ({ "text-underline-offset": h.auto.bracket.cssvar.global.px(s) }), { autocomplete: "(text-underline-offset|underline-offset):<num>" }],

  // ── text-stroke (non-standard `-webkit-text-stroke-*`) ───────────────────────
  // longhands: `text-stroke-width:` (bare→px) and `text-stroke-color:` (color grammar).
  [/^text-stroke-width:(.+)$/, ([, s]) => ({ "-webkit-text-stroke-width": h.bracket.cssvar.global.px(s) }), { autocomplete: "text-stroke-width:<num>" }],
  [/^text-stroke-color:(.+)$/, colorHandler("-webkit-text-stroke-color"), { autocomplete: "text-stroke-color:$colors" }],
  // shorthand: `text-stroke:` → `-webkit-text-stroke` (bare number → px width; `[2px_red]` for width+color; `$var`/globals).
  [/^text-stroke:(.+)$/, ([, s]) => ({ "-webkit-text-stroke": h.bracket.cssvar.global.px(s) }), { autocomplete: "text-stroke:<num>" }],
];
