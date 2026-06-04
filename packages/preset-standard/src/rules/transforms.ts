import type { CSSObject, Rule } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { h, makeStaticRules, placementMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Transform utilities. Uses the modern
 * individual transform properties (`translate` / `rotate` / `scale`) where
 * possible; `skew` goes through the `transform` property. Plus perspective,
 * perspective-origin, transform-origin, transform-box, transform-style,
 * backface-visibility.
 */

/** Resolve a translate length: number → spacing scale, `full` → 100%, else raw. */
function translateValue(b: string): string | number | undefined {
  if (b === "full") return "100%";
  const n = h.number(b);
  if (n != null) return `calc(var(--spacing) * ${n})`;
  return h.bracket.cssvar.global.none.fraction.rem(b);
}

export const transforms: Rule<Theme>[] = [
  // backface-visibility: `backface-visibility:` (full) + `backface-vis:` (abbrev). W3C `visible | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules(["backface-visibility", "backface-vis"], constants.backfaceVisibilityValues),
  [/^(?:backface-visibility|backface-vis):(.+)$/, ([, s]) => ({ "backface-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "backface-visibility:[]" }],

  // perspective / perspective-origin
  ...makeStaticRules("perspective", ["none"]),
  [/^perspective:(.+)$/, ([, s]) => ({ perspective: h.bracket.cssvar.global.px.numberWithUnit(s) }), { autocomplete: "perspective:<num>" }],
  ...makeStaticRules("perspective-origin", constants.transformOriginValues, { valueMap: placementMap }),
  [/^perspective-origin:(.+)$/, ([, s]) => ({ "perspective-origin": h.bracket.cssvar.global(s) })],

  // transform-origin (full name only — no `origin:` abbrev)
  ...makeStaticRules("transform-origin", constants.transformOriginValues, { valueMap: placementMap }),
  [/^transform-origin:(.+)$/, ([, s]) => ({ "transform-origin": h.bracket.cssvar.global(s) }), { autocomplete: "transform-origin:[]" }],

  // translate (individual property)
  [
    /^translate(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): CSSObject | undefined => {
      if (b === "none") return { translate: "none" };
      const v = translateValue(b);
      if (v == null) return;
      // global keywords (and `none`) are single-valued — never doubled across axes.
      if (typeof v === "string" && (globalKeywords as readonly string[]).includes(v)) return { translate: v };
      if (!axis) return { translate: `${v} ${v}` };
      const slots = { x: [v, "0"], y: ["0", v], z: ["0", "0", v] }[axis]!;
      return { translate: slots.join(" ") };
    }) as never,
    { autocomplete: ["translate:<num>", "translate-(x|y|z):<num>"] },
  ],

  // rotate (individual property; axis → `x deg` form)
  [
    /^rotate(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): CSSObject | undefined => {
      if (b === "none") return { rotate: "none" };
      const v = h.bracket.cssvar.global.degree(b);
      if (v == null) return;
      // global keywords are single-valued — never carry an axis prefix.
      if (typeof v === "string" && (globalKeywords as readonly string[]).includes(v)) return { rotate: v };
      return { rotate: axis ? `${axis} ${v}` : v };
    }) as never,
    { autocomplete: ["rotate:<degree>", "rotate-(x|y|z):<degree>"] },
  ],

  // scale (individual property)
  [
    /^scale(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): CSSObject | undefined => {
      if (b === "none") return { scale: "none" };
      const v = h.bracket.cssvar.global.none.fraction.percent(b);
      if (v == null) return;
      // global keywords are single-valued — never doubled across axes.
      if (typeof v === "string" && (globalKeywords as readonly string[]).includes(v)) return { scale: v };
      if (!axis) return { scale: v };
      const slots = { x: [v, "1"], y: ["1", v], z: ["1", "1", v] }[axis]!;
      return { scale: slots.join(" ") };
    }) as never,
    { autocomplete: ["scale:<num>", "scale-(x|y|z):<num>"] },
  ],

  // skew (transform property)
  [
    /^skew-([xy]):(.+)$/,
    (([, axis, b]: string[]): CSSObject | undefined => {
      const v = h.bracket.cssvar.degree(b);
      if (v == null) return;
      return { transform: `skew${axis.toUpperCase()}(${v})` };
    }) as never,
  ],

  // transform-box / transform-style / transform shorthand
  ...makeStaticRules("transform", constants.transformBoxValues, { property: "transform-box", valueMap: { border: "border-box", content: "content-box", fill: "fill-box", stroke: "stroke-box", view: "view-box" } }),
  ...makeStaticRules("transform", constants.transformStyleValues, { property: "transform-style", valueMap: { "3d": "preserve-3d" } }),
  ...makeStaticRules("transform", ["none"]),
  [/^transform:(.+)$/, ([, s]) => ({ transform: h.bracket.cssvar.global(s) }), { autocomplete: "transform:[]" }],

  // zoom: number/percent/normal/reset.
  ["zoom:normal", { zoom: "normal" }],
  ["zoom:reset", { zoom: "reset" }],
  [/^zoom:(.+)$/, ([, v]) => ({ zoom: h.bracket.cssvar.global.percent(v) }), { autocomplete: "zoom:<percent>" }],
];
