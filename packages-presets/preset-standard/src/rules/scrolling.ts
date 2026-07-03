import type { Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { directionSize, h, makeStaticRules, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

/**
 * Scroll utilities: `scroll-behavior`,
 * `overscroll-behavior` (+ `-x`/`-y` axes), `scroll-snap-type` / `-align` /
 * `-stop`, and the spacing-scale `scroll-margin` / `scroll-padding`.
 *
 * `scroll-margin` / `scroll-padding` mirror `p:` / `m:`: numeric values use the
 * spacing scale (`scroll-m:4` → `calc(var(--spacing) * 4)`), with direction
 * suffixes (`scroll-mt`, `scroll-mx`, …) and arbitrary values, all via the
 * shared `directionSize` handler. Enum rules carry an `[…]` / `$x` fallback.
 *
 * Also the scrollbar utilities: `scrollbar-width`, `scrollbar-gutter`,
 * `scrollbar-color` (the two-value shorthand), and the composable halves
 * `scrollbar-thumb` / `scrollbar-track` (each sets one component var of
 * `scrollbar-color`, reusing the shared color grammar — they stack).
 */

const directionPattern = "(?:bs|be|is|ie|x|y|r|l|t|b)?";

// `scrollbar-color` is `<thumb> <track>`. `scrollbar-thumb:` / `scrollbar-track:` set one half each
// through a component var; the unused half falls back to `transparent`, so the two compose when used
// together (`scrollbar-thumb:X scrollbar-track:Y` → `scrollbar-color: X Y`).
const SCROLLBAR_COLOR_COMPOSITE = "var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent)";
const scrollbarColor = ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => {
  if (value === "auto" || (globalKeywords as readonly string[]).includes(value)) return { "scrollbar-color": value };

  const cssVar = h.cssvar(value);
  if (cssVar != null) return { "scrollbar-color": cssVar };

  const color = resolveStopColor(value, theme);
  if (color == null) return undefined;
  if (value.startsWith("[") && value.endsWith("]")) return { "scrollbar-color": color };
  return { "--T-scrollbar-thumb": color, "scrollbar-color": SCROLLBAR_COLOR_COMPOSITE };
};
const scrollbarHalf =
  (part: "thumb" | "track") =>
  ([, value]: RegExpMatchArray, { theme }: RuleContext<Theme>) => {
    const color = resolveStopColor(value, theme);
    // Invalid palette reference (e.g. `red-20`) — emit no declaration.
    if (color == null) return undefined;
    return { [`--T-scrollbar-${part}`]: color, "scrollbar-color": SCROLLBAR_COLOR_COMPOSITE };
  };

function dashedIdentList(value: string): string | undefined {
  if (value.startsWith("[") && value.endsWith("]")) {
    return value
      .slice(1, -1)
      .replace(/(^|[^\\])_/g, "$1 ")
      .replace(/\\_/g, "_");
  }
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  if (value === "none" || (globalKeywords as readonly string[]).includes(value)) return value;
  const parts = value.split(",");
  return parts.every((part) => part.startsWith("--") && part.length > 2) ? value : undefined;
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
  ...makeStaticRules("scroll-behavior", constants.scrollBehaviorValues),
  ...makeStaticRules("overscroll-behavior", constants.overscrollBehaviorValues),
  ...makeStaticRules("overscroll-behavior-x", constants.overscrollBehaviorValues),
  ...makeStaticRules("overscroll-behavior-y", constants.overscrollBehaviorValues),
  ...makeStaticRules("overscroll-behavior-block", constants.overscrollBehaviorValues),
  ...makeStaticRules("overscroll-behavior-inline", constants.overscrollBehaviorValues),
  ...makeStaticRules("snap-type", constants.scrollSnapTypeValues, { valueMap: snapTypeMap, property: "scroll-snap-type" }),
  ...makeStaticRules("snap-align", constants.scrollSnapAlignValues, { property: "scroll-snap-align" }),
  ...makeStaticRules("snap-stop", constants.scrollSnapStopValues, { property: "scroll-snap-stop" }),

  // scrollbar: width / gutter / color (thumb).
  ...makeStaticRules("scrollbar-width", ["auto", "thin", "none", ...globalKeywords]),
  ...makeStaticRules("scrollbar-gutter", ["auto", "stable", "both-edges", ...globalKeywords], { valueMap: { "both-edges": "stable both-edges" } }),
  [/^scrollbar-color:(.+)$/, scrollbarColor, { autocomplete: "scrollbar-color:$colors" }],
  // Composable halves of `scrollbar-color: <thumb> <track>` — each sets one component var; unused half → transparent.
  [/^scrollbar-thumb:(.+)$/, scrollbarHalf("thumb"), { autocomplete: "scrollbar-thumb:$colors" }],
  [/^scrollbar-track:(.+)$/, scrollbarHalf("track"), { autocomplete: "scrollbar-track:$colors" }],
  // No `scrollbar:` overload (v00.01): set width via `scrollbar-width:`, thumb/track color via `scrollbar-color:` or the `scrollbar-thumb:`/`scrollbar-track:` halves.

  // scroll-margin / scroll-padding: spacing-scale, direction-suffixed, mirroring p/m.
  [new RegExp(`^scroll-m(${directionPattern}):(.+)$`), directionSize("scroll-margin"), { autocomplete: ["scroll-m:<multiplier>", "scroll-m(x|y|t|r|b|l|is|ie|bs|be):<multiplier>", "scroll-m:<num>"] }],
  [new RegExp(`^scroll-p(${directionPattern}):(.+)$`), directionSize("scroll-padding"), { autocomplete: ["scroll-p:<multiplier>", "scroll-p(x|y|t|r|b|l|is|ie|bs|be):<multiplier>", "scroll-p:<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first; globals come from the enums).
  [/^scroll-behavior:(.+)$/, ([, v]) => ({ "scroll-behavior": h.bracket.cssvar(v) }), { autocomplete: "scroll-behavior:[]" }],
  [/^overscroll-behavior:(.+)$/, ([, v]) => ({ "overscroll-behavior": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior:[]" }],
  [/^overscroll-behavior-x:(.+)$/, ([, v]) => ({ "overscroll-behavior-x": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior-x:[]" }],
  [/^overscroll-behavior-y:(.+)$/, ([, v]) => ({ "overscroll-behavior-y": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior-y:[]" }],
  [/^overscroll-behavior-block:(.+)$/, ([, v]) => ({ "overscroll-behavior-block": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior-block:[]" }],
  [/^overscroll-behavior-inline:(.+)$/, ([, v]) => ({ "overscroll-behavior-inline": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior-inline:[]" }],
  [/^snap-type:(.+)$/, ([, v]) => ({ "scroll-snap-type": h.bracket.cssvar(v) }), { autocomplete: "snap-type:[]" }],
  [/^snap-align:(.+)$/, ([, v]) => ({ "scroll-snap-align": h.bracket.cssvar(v) }), { autocomplete: "snap-align:[]" }],
  [/^snap-stop:(.+)$/, ([, v]) => ({ "scroll-snap-stop": h.bracket.cssvar(v) }), { autocomplete: "snap-stop:[]" }],
  [/^scrollbar-width:(.+)$/, ([, v]) => ({ "scrollbar-width": h.bracket.cssvar(v) }), { autocomplete: "scrollbar-width:[]" }],
  [/^scrollbar-gutter:(.+)$/, ([, v]) => ({ "scrollbar-gutter": h.bracket.cssvar(v) }), { autocomplete: "scrollbar-gutter:[]" }],

  // ── scroll-driven-animation timelines (definition side) ──────────────────────
  // *-timeline-name: `none | <dashed-ident>` (ident passthrough); *-timeline-axis: `block | inline | x | y`.
  [/^scroll-timeline-name:(.+)$/, ([, v]) => ({ "scroll-timeline-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["scroll-timeline-name:none", "scroll-timeline-name:[]"] }],
  [/^view-timeline-name:(.+)$/, ([, v]) => ({ "view-timeline-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["view-timeline-name:none", "view-timeline-name:[]"] }],
  [/^timeline-scope:(.+)$/, ([, v]) => ({ "timeline-scope": dashedIdentList(v) }), { autocomplete: ["timeline-scope:none", "timeline-scope:--reveal", "timeline-scope:[--reveal,--page]"] }],
  ...makeStaticRules("scroll-timeline-axis", constants.timelineAxisValues),
  [/^scroll-timeline-axis:(.+)$/, ([, v]) => ({ "scroll-timeline-axis": h.bracket.cssvar.global(v) }), { autocomplete: "scroll-timeline-axis:[]" }],
  ...makeStaticRules("view-timeline-axis", constants.timelineAxisValues),
  [/^view-timeline-axis:(.+)$/, ([, v]) => ({ "view-timeline-axis": h.bracket.cssvar.global(v) }), { autocomplete: "view-timeline-axis:[]" }],
  // view-timeline-inset: `[ auto | <length-percentage> ]{1,2}` (pairs via `[…]`).
  [/^view-timeline-inset:(.+)$/, ([, v]) => ({ "view-timeline-inset": h.auto.bracket.cssvar.global.rem(v) }), { autocomplete: "view-timeline-inset:<num>" }],
  // shorthands: `<name> <axis>?` (idents passthrough; combos via `[…]`).
  [/^scroll-timeline:(.+)$/, ([, v]) => ({ "scroll-timeline": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: "scroll-timeline:[]" }],
  [/^view-timeline:(.+)$/, ([, v]) => ({ "view-timeline": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: "view-timeline:[]" }],

  // ── scroll marker / target grouping (Overflow L5) ────────────────────────────
  ...makeStaticRules("scroll-marker-group", constants.scrollMarkerGroupValues),
  [/^scroll-marker-group:(.+)$/, ([, v]) => ({ "scroll-marker-group": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-marker-group:before", "scroll-marker-group:after", "scroll-marker-group:[]"] }],
  ...makeStaticRules("scroll-target-group", constants.scrollTargetGroupValues),
  [/^scroll-target-group:(.+)$/, ([, v]) => ({ "scroll-target-group": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-target-group:auto", "scroll-target-group:none"] }],
  ...makeStaticRules("scroll-start-target", constants.scrollStartTargetValues),
  [/^scroll-start-target:(.+)$/, ([, v]) => ({ "scroll-start-target": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-start-target:none", "scroll-start-target:auto"] }],
  ...makeStaticRules("scroll-initial-target", constants.scrollInitialTargetValues),
  [/^scroll-initial-target:(.+)$/, ([, v]) => ({ "scroll-initial-target": h.bracket.cssvar.global(v) }), { autocomplete: ["scroll-initial-target:none", "scroll-initial-target:nearest"] }],
];
