import type { Rule, RuleContext } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { areCssSubstitutionFallbacksValid, isCssLengthValue, isNonnegativeCssLengthPercentageValue, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { directionMaximumComponents, directionSize, resolveSpacingValue } from "../helpers";
import type { DirectionKey } from "../helpers/mappings";
import type { Theme } from "../types";

/**
 * Scroll utilities: `scroll`,
 * `overscroll` (+ `-x`/`-y` axes), `scroll-snap-type` / `-align` /
 * `-stop`, and the spacing-scale `scroll-margin` / `scroll-padding`.
 *
 * `scroll-margin` / `scroll-padding` mirror `p:` / `m:`: numeric values use the
 * spacing scale (`scroll-m:4` → `calc(var(--spacing) * 4)`), with direction
 * suffixes (`scroll-m-t`, `scroll-m-x`, …) and arbitrary values, all via the
 * shared `directionSize` handler. Enum rules carry an `[…]` / `$x` fallback.
 *
 * Also the scrollbar utilities: `scrollbar-width`, `scrollbar-gutter`,
 * `scrollbar-color` (the two-value shorthand), and the composable halves
 * `scrollbar-thumb` / `scrollbar-track` (each sets one component var of
 * `scrollbar-color`, reusing the shared color grammar — they stack).
 */

function dashedIdentList(value: string): string | undefined {
  let candidate = value;
  if (value.startsWith("[") && value.endsWith("]")) {
    candidate = value
      .slice(1, -1)
      .replace(/(^|[^\\])_/g, "$1 ")
      .replace(/\\_/g, "_");
  }
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  if (value === "none" || h.global(value) != null) return value;
  const parts = candidate.split(",").map((part) => part.trim());
  return parts.every((part) => part.startsWith("--") && h.customIdent(part) != null) ? parts.join(",") : undefined;
}

// scroll-padding components are `auto | <length-percentage [0,∞]>`.
function isScrollPaddingSyntax(value: string, maximumComponents: number): boolean {
  if (h.global(value.trim()) != null) return true;
  const components = splitTopLevelWhitespace(value);
  return components.length >= 1 && components.length <= maximumComponents && components.every((component) => component === "auto" || isNonnegativeCssLengthPercentageValue(component));
}

function isScrollPaddingValue(value: string, maximumComponents: number): boolean {
  return areCssSubstitutionFallbacksValid(value, (candidate) => isScrollPaddingSyntax(candidate, maximumComponents));
}

function resolveScrollPaddingValue(value: string, { theme }: RuleContext<Theme>, direction: DirectionKey): string | number | undefined {
  const maximumComponents = directionMaximumComponents(direction);
  const variable = h.cssvar(value);
  if (variable != null) {
    const separator = value.indexOf("|");
    if (separator < 0) return variable;
    const fallback = value.slice(separator + 1);
    return h.global(fallback) != null || isScrollPaddingValue(fallback, maximumComponents) ? variable : undefined;
  }

  const global = h.global(value);
  if (global != null) return global;

  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isScrollPaddingValue(arbitrary, maximumComponents) ? arbitrary : undefined;

  // Negative spacing-scale keys, numbers, and fractions resolve to negative
  // lengths, which the [0,∞] range forbids.
  if (value.startsWith("-")) return;
  const fraction = h.fraction(value);
  if (typeof fraction === "string" && fraction.startsWith("-")) return;

  const resolved = resolveSpacingValue(value, theme);
  return resolved != null && isScrollPaddingValue(String(resolved), maximumComponents) ? resolved : undefined;
}

function isScrollMarginSyntax(value: string, maximumComponents: number): boolean {
  if (h.global(value.trim()) != null) return true;
  const components = splitTopLevelWhitespace(value);
  return components.length >= 1 && components.length <= maximumComponents && components.every(isCssLengthValue);
}

function isScrollMarginValue(value: string, maximumComponents: number): boolean {
  return areCssSubstitutionFallbacksValid(value, (candidate) => isScrollMarginSyntax(candidate, maximumComponents));
}

function resolveScrollMarginValue(value: string, { theme }: RuleContext<Theme>, direction: DirectionKey): string | number | undefined {
  if (value === "auto" || value === "full") return;

  const maximumComponents = directionMaximumComponents(direction);
  const variable = h.cssvar(value);
  if (variable != null) {
    const separator = value.indexOf("|");
    if (separator < 0) return variable;
    const fallback = value.slice(separator + 1);
    return h.global(fallback) != null || isScrollMarginValue(fallback, maximumComponents) ? variable : undefined;
  }

  const global = h.global(value);
  if (global != null) return global;

  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isScrollMarginValue(arbitrary, maximumComponents) ? arbitrary : undefined;

  const resolved = resolveSpacingValue(value, theme);
  return resolved != null && isScrollMarginValue(String(resolved), maximumComponents) ? resolved : undefined;
}

// `x-mandatory` → `x mandatory` (axis-strictness combos only; leaves single
// axes and global keywords like `revert-layer` untouched).
const snapTypeMap: Record<string, string> = {};
for (const axis of ["x", "y", "both", "block", "inline"]) {
  for (const strictness of ["mandatory", "proximity"]) {
    snapTypeMap[`${axis}-${strictness}`] = `${axis} ${strictness}`;
  }
}

export const scrolling: Rule<Theme>[] = [
  ...makeGlobalRules("scroll", constants.scrollBehaviorValues, { property: "scroll-behavior" }),
  ...makeGlobalRules("overscroll", constants.overscrollBehaviorValues, { property: "overscroll-behavior" }),
  ...makeGlobalRules("overscroll-x", constants.overscrollBehaviorValues, { property: "overscroll-behavior-x" }),
  ...makeGlobalRules("overscroll-y", constants.overscrollBehaviorValues, { property: "overscroll-behavior-y" }),
  ...makeGlobalRules("overscroll-a", constants.overscrollBehaviorValues, { property: "overscroll-behavior-inline" }),
  ...makeGlobalRules("overscroll-c", constants.overscrollBehaviorValues, { property: "overscroll-behavior-block" }),
  ...makeGlobalRules("scroll-snap-type", constants.scrollSnapTypeValues, { valueMap: snapTypeMap }),
  ...makeGlobalRules("scroll-snap-align", constants.scrollSnapAlignValues),
  ...makeGlobalRules("scroll-snap-stop", constants.scrollSnapStopValues),
  ...makeGlobalRules("scroll-timeline-axis", constants.timelineAxisValues),
  ...makeGlobalRules("view-timeline-axis", constants.timelineAxisValues),

  // ── scroll marker / target grouping (Overflow L5) ────────────────────────────
  ...makeGlobalRules("scroll-marker-group", constants.scrollMarkerGroupValues),
  ...makeGlobalRules("scroll-target-group", constants.scrollTargetGroupValues),
  ...makeGlobalRules("scroll-initial-target", constants.scrollInitialTargetValues),

  // scroll-margin / scroll-padding: spacing-scale, direction-suffixed, mirroring p/m.
  [/^scroll-m(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:(.+)$/, directionSize("scroll-margin", resolveScrollMarginValue), { autocomplete: ["scroll-m:<multiplier>", "scroll-m-(x|y|a|c|s|e|u|n|t|r|b|l):<multiplier>", "scroll-m:<num>"] }],
  [/^scroll-p(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:(.+)$/, directionSize("scroll-padding", resolveScrollPaddingValue), { autocomplete: ["scroll-p:<multiplier>", "scroll-p-(x|y|a|c|s|e|u|n|t|r|b|l):<multiplier>", "scroll-p:<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums win first; CSS-wide keywords use exact dynamic rules).
  makeArbitraryValueRule(/^scroll:(.+)$/, "scroll-behavior", "scroll:[]"),
  makeArbitraryValueRule(/^overscroll:(.+)$/, "overscroll-behavior", "overscroll:[]"),
  makeArbitraryValueRule(/^overscroll-x:(.+)$/, "overscroll-behavior-x", "overscroll-x:[]"),
  makeArbitraryValueRule(/^overscroll-y:(.+)$/, "overscroll-behavior-y", "overscroll-y:[]"),
  makeArbitraryValueRule(/^overscroll-a:(.+)$/, "overscroll-behavior-inline", "overscroll-a:[]"),
  makeArbitraryValueRule(/^overscroll-c:(.+)$/, "overscroll-behavior-block", "overscroll-c:[]"),
  makeArbitraryValueRule(/^scroll-snap-type:(.+)$/, "scroll-snap-type", "scroll-snap-type:[]"),
  makeArbitraryValueRule(/^scroll-snap-align:(.+)$/, "scroll-snap-align", "scroll-snap-align:[]"),
  makeArbitraryValueRule(/^scroll-snap-stop:(.+)$/, "scroll-snap-stop", "scroll-snap-stop:[]"),
  // ── scroll-driven-animation timelines (definition side) ──────────────────────
  // *-timeline-name: `none | <dashed-ident>` (ident passthrough); *-timeline-axis: `block | inline | x | y`.
  [/^scroll-timeline-name:(.+)$/, ([, v]) => ({ "scroll-timeline-name": dashedIdentList(v) }), { autocomplete: ["scroll-timeline-name:none", "scroll-timeline-name:[]"] }],
  [/^view-timeline-name:(.+)$/, ([, v]) => ({ "view-timeline-name": dashedIdentList(v) }), { autocomplete: ["view-timeline-name:none", "view-timeline-name:[]"] }],
  [/^timeline-scope:(.+)$/, ([, v]) => ({ "timeline-scope": dashedIdentList(v) }), { autocomplete: ["timeline-scope:none", "timeline-scope:--reveal", "timeline-scope:[--reveal,--page]"] }],
  makeGlobalValueRule(/^scroll-timeline-axis:(.+)$/, "scroll-timeline-axis", "scroll-timeline-axis:[]"),
  makeGlobalValueRule(/^view-timeline-axis:(.+)$/, "view-timeline-axis", "view-timeline-axis:[]"),
  // view-timeline-inset: `[ auto | <length-percentage> ]{1,2}` (pairs via `[…]`);
  // bare numbers use the spacing scale like `gap:` / `p:`.
  [/^view-timeline-inset:(.+)$/, ([, v]) => ({ "view-timeline-inset": h.auto.bracket.cssvar.global.spacing.rem(v) }), { autocomplete: "view-timeline-inset:<num>" }],
  makeGlobalValueRule(/^scroll-marker-group:(.+)$/, "scroll-marker-group", ["scroll-marker-group:before", "scroll-marker-group:after", "scroll-marker-group:[]"]),
  makeGlobalValueRule(/^scroll-target-group:(.+)$/, "scroll-target-group", ["scroll-target-group:auto", "scroll-target-group:none"]),
  makeGlobalValueRule(/^scroll-initial-target:(.+)$/, "scroll-initial-target", ["scroll-initial-target:none", "scroll-initial-target:nearest"]),
];
