import type { Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { boxMap, colorHandler, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import { numberWithUnitRE } from "../helpers/regex";
import type { Theme } from "../types";

const bgColor = colorHandler("background-color");
const isGlobalKeyword = (v: string) => (globalKeywords as readonly string[]).includes(v);

/**
 * Background utilities (teasim/Master CSS "Background" group), non-gradient part.
 * `bg:` is overloaded (like `text:`) and dispatches by value format: the static
 * `bg:` position keywords (`bg:center`, `bg:top-left`, …) and `<length-percentage>`
 * values (`bg:50%`, `bg:10px` — anything with a unit) → background-position;
 * colors (palette / named / hex / `current`) → {@link colorHandler} →
 * background-color. `background-color` also takes the `bg-color:` full name.
 *
 * `bg:` dispatches ONLY format-unambiguous values. Values whose type can't be told
 * from their format — global keywords (`bg:inherit`), css vars (`bg:$x`), and
 * arbitrary brackets (`bg:[…]`) — emit nothing; they must use the explicit
 * `bg-color:` / `bg-position:` prefix. Gradients are a separate follow-up.
 */
export const backgrounds: Rule<Theme>[] = [
  // background-color: `bg-color:` (full) + `bg:` (abbrev). `bg` replaces `background` across this group — no spelled-out `background-*` prefixes.
  // `bg:` is overloaded (the static `bg:` position keywords below win first; color is the dynamic fallback), so it must NOT
  // resolve globals — `bg:inherit` is ambiguous (color vs position) and emits nothing; use `bg-color:`/`bg-position:` for globals.
  [/^bg-color:([^-].*)$/, bgColor, { autocomplete: "bg-color:$colors" }],
  [
    /^bg:([^-].*)$/,
    (m: RegExpMatchArray, ctx: RuleContext<Theme>) => {
      const v = m[1];
      // `bg:` only dispatches values whose type is unambiguous from their format.
      // Ambiguous formats — globals, css vars (`$x`), arbitrary `[…]` — are NOT resolved
      // here; they must use the explicit `bg-color:` / `bg-position:`.
      if (isGlobalKeyword(v) || v[0] === "$" || v[0] === "[") return undefined;
      if (v.match(numberWithUnitRE)?.[2]) return { "background-position": v }; // <length-percentage> → position
      return bgColor(m, ctx); // palette / named / hex / current → background-color
    },
    { autocomplete: "bg:$colors" },
  ],
  ...makeStaticRules("bg-position", constants.backgroundPositionValues, { property: "background-position", valueMap: placementMap }),
  // `bg:` position keywords (no globals — `bg:inherit` stays background-color; use `bg-position:` for global/length/arbitrary).
  ...makeStaticRules("bg", constants.placementKeywords, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules("bg-origin", constants.backgroundOriginValues, { property: "background-origin", valueMap: boxMap }),
  ...makeStaticRules("bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat", valueMap: repeatMap }),
  ...makeStaticRules("bg-clip", constants.backgroundClipValues, { property: "background-clip", valueMap: boxMap }),
  ...makeStaticRules("bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules("bg-attach", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules("bg-blend", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  ...makeStaticRules("bg-size", constants.backgroundSizeValues, { property: "background-size", valueMap: { full: "100%" } }),

  // Arbitrary-value / css-var fallbacks.
  // background-position: `bg-position:` (full) + `bg:` (keyword overload). Keywords/combos static; <length-percentage> (`rem`)/`[…]`/`$var`/global via fallback.
  [/^bg-position:(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar.global(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attach:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],
  [/^bg-blend:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],
];
