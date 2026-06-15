import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { colorHandler, directionSize, h, isDefiniteColor, makeStaticRules } from "../helpers";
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
  ...makeStaticRules(["scroll-behavior", "scroll"], constants.scrollBehaviorValues),
  ...makeStaticRules(["overscroll-behavior", "overscroll"], constants.overscrollBehaviorValues),
  ...makeStaticRules(["overscroll-behavior-x", "overscroll-x"], constants.overscrollBehaviorValues),
  ...makeStaticRules(["overscroll-behavior-y", "overscroll-y"], constants.overscrollBehaviorValues),
  ...makeStaticRules(["scroll-snap-type", "snap-type"], constants.scrollSnapTypeValues, { valueMap: snapTypeMap }),
  ...makeStaticRules(["scroll-snap-align", "snap-align"], constants.scrollSnapAlignValues),
  ...makeStaticRules(["scroll-snap-stop", "snap-stop"], constants.scrollSnapStopValues),

  // scrollbar: width / gutter / color (thumb).
  ...makeStaticRules("scrollbar-width", ["auto", "thin", "none", ...globalKeywords]),
  ...makeStaticRules("scrollbar-gutter", ["auto", "stable", "both-edges", ...globalKeywords], { valueMap: { "both-edges": "stable both-edges" } }),
  [/^scrollbar-color:(.+)$/, colorHandler("scrollbar-color"), { autocomplete: "scrollbar-color:$colors" }],
  // `scrollbar:` overloaded abbrev — dispatches *definite* values only (v0 principle):
  //   a scrollbar-width keyword (`auto`/`thin`/`none`) → scrollbar-width; a definite color
  //   FORMAT (hex / fn / palette / `current`[/NN]) → scrollbar-color (thumb). Ambiguous values
  //   (bare idents like `red`/`stable`, `$x`/`[…]`/globals) → nothing; use the explicit
  //   `scrollbar-width:` / `scrollbar-color:` prefix (incl. `scrollbar-color:auto`).
  [
    /^scrollbar:(.+)$/,
    ((m: RegExpMatchArray, ctx: RuleContext<Theme>): CSSObject | undefined => {
      const v = m[1];
      if (v[0] === "$" || v[0] === "[" || (globalKeywords as readonly string[]).includes(v)) return undefined;
      if (v === "auto" || v === "thin" || v === "none") return { "scrollbar-width": v };
      if (isDefiniteColor(v, ctx.theme)) return colorHandler("scrollbar-color")(m, ctx) as CSSObject;
      return undefined;
    }) as never,
    { autocomplete: ["scrollbar:auto", "scrollbar:thin", "scrollbar:none", "scrollbar:$colors"] },
  ],

  // scroll-margin / scroll-padding: spacing-scale, direction-suffixed, mirroring p/m.
  [new RegExp(`^scroll-m(${directionPattern}):(.+)$`), directionSize("scroll-margin"), { autocomplete: ["scroll-m:<multiplier>", "scroll-m(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "scroll-m:<num>"] }],
  [new RegExp(`^scroll-p(${directionPattern}):(.+)$`), directionSize("scroll-padding"), { autocomplete: ["scroll-p:<multiplier>", "scroll-p(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "scroll-p:<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first; globals come from the enums).
  [/^(?:scroll-behavior|scroll):(.+)$/, ([, v]) => ({ "scroll-behavior": h.bracket.cssvar(v) }), { autocomplete: "scroll-behavior:[]" }],
  [/^(?:overscroll-behavior|overscroll):(.+)$/, ([, v]) => ({ "overscroll-behavior": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior:[]" }],
  [/^(?:overscroll-behavior-x|overscroll-x):(.+)$/, ([, v]) => ({ "overscroll-behavior-x": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior-x:[]" }],
  [/^(?:overscroll-behavior-y|overscroll-y):(.+)$/, ([, v]) => ({ "overscroll-behavior-y": h.bracket.cssvar(v) }), { autocomplete: "overscroll-behavior-y:[]" }],
  [/^(?:scroll-snap-type|snap-type):(.+)$/, ([, v]) => ({ "scroll-snap-type": h.bracket.cssvar(v) }), { autocomplete: "scroll-snap-type:[]" }],
  [/^(?:scroll-snap-align|snap-align):(.+)$/, ([, v]) => ({ "scroll-snap-align": h.bracket.cssvar(v) }), { autocomplete: "scroll-snap-align:[]" }],
  [/^(?:scroll-snap-stop|snap-stop):(.+)$/, ([, v]) => ({ "scroll-snap-stop": h.bracket.cssvar(v) }), { autocomplete: "scroll-snap-stop:[]" }],
  [/^scrollbar-width:(.+)$/, ([, v]) => ({ "scrollbar-width": h.bracket.cssvar(v) }), { autocomplete: "scrollbar-width:[]" }],
  [/^scrollbar-gutter:(.+)$/, ([, v]) => ({ "scrollbar-gutter": h.bracket.cssvar(v) }), { autocomplete: "scrollbar-gutter:[]" }],

  // ── scroll-driven-animation timelines (definition side) ──────────────────────
  // *-timeline-name: `none | <dashed-ident>` (ident passthrough); *-timeline-axis: `block | inline | x | y`.
  [/^scroll-timeline-name:(.+)$/, ([, v]) => ({ "scroll-timeline-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["scroll-timeline-name:none", "scroll-timeline-name:[]"] }],
  [/^view-timeline-name:(.+)$/, ([, v]) => ({ "view-timeline-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["view-timeline-name:none", "view-timeline-name:[]"] }],
  ...makeStaticRules("scroll-timeline-axis", constants.timelineAxisValues),
  [/^scroll-timeline-axis:(.+)$/, ([, v]) => ({ "scroll-timeline-axis": h.bracket.cssvar.global(v) }), { autocomplete: "scroll-timeline-axis:[]" }],
  ...makeStaticRules("view-timeline-axis", constants.timelineAxisValues),
  [/^view-timeline-axis:(.+)$/, ([, v]) => ({ "view-timeline-axis": h.bracket.cssvar.global(v) }), { autocomplete: "view-timeline-axis:[]" }],
  // view-timeline-inset: `[ auto | <length-percentage> ]{1,2}` (pairs via `[…]`).
  [/^view-timeline-inset:(.+)$/, ([, v]) => ({ "view-timeline-inset": h.auto.bracket.cssvar.global.rem(v) }), { autocomplete: "view-timeline-inset:<num>" }],
  // shorthands: `<name> <axis>?` (idents passthrough; combos via `[…]`).
  [/^scroll-timeline:(.+)$/, ([, v]) => ({ "scroll-timeline": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: "scroll-timeline:[]" }],
  [/^view-timeline:(.+)$/, ([, v]) => ({ "view-timeline": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: "view-timeline:[]" }],
];
