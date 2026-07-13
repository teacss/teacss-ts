import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { directionSize, h, makeStaticRules, resolveSpacingValue } from "../helpers";
import { isNegativeNumericLiteral } from "../helpers/css-value-syntax";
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

function bracketCssVar(property: string) {
  return ([, value]: RegExpMatchArray) => ({ [property]: h.bracket.cssvar(value) });
}

function resolveScrollPaddingValue(value: string, { theme }: RuleContext<Theme>): string | number | undefined {
  const arbitrary = h.bracket(value);
  if (isNegativeNumericLiteral(arbitrary ?? value)) return;
  return resolveSpacingValue(value, theme);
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
  ...makeStaticRules("scroll", constants.scrollBehaviorValues, { property: "scroll-behavior" }),
  ...makeStaticRules("overscroll", constants.overscrollBehaviorValues, { property: "overscroll-behavior" }),
  ...makeStaticRules("overscroll-x", constants.overscrollBehaviorValues, { property: "overscroll-behavior-x" }),
  ...makeStaticRules("overscroll-y", constants.overscrollBehaviorValues, { property: "overscroll-behavior-y" }),
  ...makeStaticRules("overscroll-a", constants.overscrollBehaviorValues, { property: "overscroll-behavior-inline" }),
  ...makeStaticRules("overscroll-c", constants.overscrollBehaviorValues, { property: "overscroll-behavior-block" }),
  ...makeStaticRules("scroll-snap-type", constants.scrollSnapTypeValues, { valueMap: snapTypeMap }),
  ...makeStaticRules("scroll-snap-align", constants.scrollSnapAlignValues),
  ...makeStaticRules("scroll-snap-stop", constants.scrollSnapStopValues),
  ...makeStaticRules("scroll-timeline-axis", constants.timelineAxisValues),
  ...makeStaticRules("view-timeline-axis", constants.timelineAxisValues),

  // ── scroll marker / target grouping (Overflow L5) ────────────────────────────
  ...makeStaticRules("scroll-marker-group", constants.scrollMarkerGroupValues),
  ...makeStaticRules("scroll-target-group", constants.scrollTargetGroupValues),
  ...makeStaticRules("scroll-start-target", constants.scrollStartTargetValues),
  ...makeStaticRules("scroll-initial-target", constants.scrollInitialTargetValues),

  // scroll-margin / scroll-padding: spacing-scale, direction-suffixed, mirroring p/m.
  [/^scroll-m(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:(.+)$/, directionSize("scroll-margin"), { autocomplete: ["scroll-m:<multiplier>", "scroll-m-(x|y|a|c|s|e|u|n|t|r|b|l):<multiplier>", "scroll-m:<num>"] }],
  [/^scroll-p(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:(.+)$/, directionSize("scroll-padding", resolveScrollPaddingValue), { autocomplete: ["scroll-p:<multiplier>", "scroll-p-(x|y|a|c|s|e|u|n|t|r|b|l):<multiplier>", "scroll-p:<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first; globals come from the enums).
  [/^scroll:(.+)$/, bracketCssVar("scroll-behavior"), { autocomplete: "scroll:[]" }],
  [/^overscroll:(.+)$/, bracketCssVar("overscroll-behavior"), { autocomplete: "overscroll:[]" }],
  [/^overscroll-x:(.+)$/, bracketCssVar("overscroll-behavior-x"), { autocomplete: "overscroll-x:[]" }],
  [/^overscroll-y:(.+)$/, bracketCssVar("overscroll-behavior-y"), { autocomplete: "overscroll-y:[]" }],
  [/^overscroll-a:(.+)$/, bracketCssVar("overscroll-behavior-inline"), { autocomplete: "overscroll-a:[]" }],
  [/^overscroll-c:(.+)$/, bracketCssVar("overscroll-behavior-block"), { autocomplete: "overscroll-c:[]" }],
  [/^scroll-snap-type:(.+)$/, bracketCssVar("scroll-snap-type"), { autocomplete: "scroll-snap-type:[]" }],
  [/^scroll-snap-align:(.+)$/, bracketCssVar("scroll-snap-align"), { autocomplete: "scroll-snap-align:[]" }],
  [/^scroll-snap-stop:(.+)$/, bracketCssVar("scroll-snap-stop"), { autocomplete: "scroll-snap-stop:[]" }],
  // ── scroll-driven-animation timelines (definition side) ──────────────────────
  // *-timeline-name: `none | <dashed-ident>` (ident passthrough); *-timeline-axis: `block | inline | x | y`.
  [/^scroll-timeline-name:(.+)$/, ([, v]) => ({ "scroll-timeline-name": dashedIdentList(v) }), { autocomplete: ["scroll-timeline-name:none", "scroll-timeline-name:[]"] }],
  [/^view-timeline-name:(.+)$/, ([, v]) => ({ "view-timeline-name": dashedIdentList(v) }), { autocomplete: ["view-timeline-name:none", "view-timeline-name:[]"] }],
  [/^timeline-scope:(.+)$/, ([, v]) => ({ "timeline-scope": dashedIdentList(v) }), { autocomplete: ["timeline-scope:none", "timeline-scope:--reveal", "timeline-scope:[--reveal,--page]"] }],
  [/^scroll-timeline-axis:(.+)$/, ([, v]) => ({ "scroll-timeline-axis": h.bracket.cssvar.global(v) }), { autocomplete: "scroll-timeline-axis:[]" }],
  [/^view-timeline-axis:(.+)$/, ([, v]) => ({ "view-timeline-axis": h.bracket.cssvar.global(v) }), { autocomplete: "view-timeline-axis:[]" }],
  // view-timeline-inset: `[ auto | <length-percentage> ]{1,2}` (pairs via `[…]`).
  [/^view-timeline-inset:(.+)$/, ([, v]) => ({ "view-timeline-inset": h.auto.bracket.cssvar.global.rem(v) }), { autocomplete: "view-timeline-inset:<num>" }],
  [/^scroll-marker-group:(.+)$/, ([, v]) => ({ "scroll-marker-group": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-marker-group:before", "scroll-marker-group:after", "scroll-marker-group:[]"] }],
  [/^scroll-target-group:(.+)$/, ([, v]) => ({ "scroll-target-group": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-target-group:auto", "scroll-target-group:none"] }],
  [/^scroll-start-target:(.+)$/, ([, v]) => ({ "scroll-start-target": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-start-target:none", "scroll-start-target:auto"] }],
  [/^scroll-initial-target:(.+)$/, ([, v]) => ({ "scroll-initial-target": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-initial-target:none", "scroll-initial-target:nearest"] }],
];
