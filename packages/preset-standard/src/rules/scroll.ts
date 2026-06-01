import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, directionSize, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Scroll utilities (Master CSS "Scroll" group): `scroll-behavior`,
 * `overscroll-behavior` (+ `-x`/`-y` axes), `scroll-snap-type` / `-align` /
 * `-stop`, and the spacing-scale `scroll-margin` / `scroll-padding`.
 *
 * `scroll-margin` / `scroll-padding` mirror `p:` / `m:`: numeric values use the
 * spacing scale (`scroll-m:4` → `calc(var(--spacing) * 4)`), with direction
 * suffixes (`scroll-mt`, `scroll-mx`, …) and arbitrary values, all via the
 * shared `directionSize` handler. Enum rules carry an `[…]` / `$x` fallback.
 *
 * Also the scrollbar utilities: `scrollbar-width`, `scrollbar-gutter`, and
 * `scrollbar-color` (thumb color, reusing the shared color grammar).
 */

const directionPattern = "(?:bs|be|is|ie|x|y|r|l|t|b|s|e)?";

// `x-mandatory` → `x mandatory` (axis-strictness combos only; leaves single
// axes and global keywords like `revert-layer` untouched).
const snapTypeMap: Record<string, string> = {};
for (const axis of ["x", "y", "both", "block", "inline"]) {
  for (const strictness of ["mandatory", "proximity"]) {
    snapTypeMap[`${axis}-${strictness}`] = `${axis} ${strictness}`;
  }
}

export const scroll: Rule<Theme>[] = [
  ...makeStaticRules(["scroll-behavior", "scroll"], { values: constants.scrollBehaviorValues }),
  ...makeStaticRules(["overscroll-behavior", "overscroll"], { property: "overscroll-behavior", values: constants.overscrollBehaviorValues }),
  ...makeStaticRules(["overscroll-behavior-x", "overscroll-x"], { property: "overscroll-behavior-x", values: constants.overscrollBehaviorValues }),
  ...makeStaticRules(["overscroll-behavior-y", "overscroll-y"], { property: "overscroll-behavior-y", values: constants.overscrollBehaviorValues }),
  ...makeStaticRules(["scroll-snap-type", "scroll-snap"], { property: "scroll-snap-type", values: constants.scrollSnapTypeValues, valueMap: snapTypeMap }),
  ...makeStaticRules(["scroll-snap-align", "snap-align"], { values: constants.scrollSnapAlignValues }),
  ...makeStaticRules(["scroll-snap-stop", "snap-stop"], { values: constants.scrollSnapStopValues }),

  // scrollbar: width / gutter / color (thumb).
  ...makeStaticRules(["scrollbar-width"], { property: "scrollbar-width", values: ["auto", "thin", "none"] }),
  ...makeStaticRules(["scrollbar-gutter"], { property: "scrollbar-gutter", values: ["auto", "stable", "both-edges"], valueMap: { "both-edges": "stable both-edges" } }),
  [/^scrollbar-color:(.+)$/, colorHandler("scrollbar-color"), { autocomplete: "scrollbar-color:$colors" }],

  // scroll-margin / scroll-padding: spacing-scale, direction-suffixed, mirroring p/m.
  [new RegExp(`^scroll-m(${directionPattern}):(.+)$`), directionSize("scroll-margin"), { autocomplete: ["scroll-m:<multiplier>", "scroll-m(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "scroll-m:<num>"] }],
  [new RegExp(`^scroll-p(${directionPattern}):(.+)$`), directionSize("scroll-padding"), { autocomplete: ["scroll-p:<multiplier>", "scroll-p(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "scroll-p:<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  [/^scroll-behavior:(.+)$/, ([, v]) => ({ "scroll-behavior": h.bracket.cssvar(v) }), { autocomplete: "scroll-behavior:[]" }],
  [/^overscroll-behavior:(.+)$/, ([, v]) => ({ "overscroll-behavior": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior:[]" }],
  [/^scroll-snap-type:(.+)$/, ([, v]) => ({ "scroll-snap-type": h.bracket.cssvar(v) }), { autocomplete: "scroll-snap-type:[]" }],
];
