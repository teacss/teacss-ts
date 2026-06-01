import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, placementMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Transform utilities (teasim/Master CSS "Transform" group). Uses the modern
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
  return h.bracket.cssvar.none.fraction.rem(b);
}

export const transforms: Rule<Theme>[] = [
  // backface-visibility
  ...makeStaticRules(["backface"], { property: "backface-visibility", values: constants.backfaceVisibilityValues }),

  // perspective / perspective-origin
  ...makeStaticRules(["perspective"], { property: "perspective", values: ["none"] }),
  [/^perspective:(.+)$/, ([, s]) => ({ perspective: h.bracket.cssvar.px.numberWithUnit(s) }), { autocomplete: "perspective:<num>" }],
  ...makeStaticRules(["perspective-origin"], { property: "perspective-origin", values: constants.transformOriginValues, valueMap: placementMap }),
  [/^perspective-origin:(.+)$/, ([, s]) => ({ "perspective-origin": h.bracket.cssvar(s) })],

  // transform-origin (origin: shorthand)
  ...makeStaticRules(["transform-origin", "origin"], { property: "transform-origin", values: constants.transformOriginValues, valueMap: placementMap }),
  [/^origin:(.+)$/, ([, s]) => ({ "transform-origin": h.bracket.cssvar(s) })],

  // translate (individual property)
  [
    /^translate(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): CSSObject | undefined => {
      if (b === "none") return { translate: "none" };
      const v = translateValue(b);
      if (v == null) return;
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
      const v = h.bracket.cssvar.degree(b);
      if (v == null) return;
      return { rotate: axis ? `${axis} ${v}` : v };
    }) as never,
    { autocomplete: ["rotate:<deg>", "rotate-(x|y|z):<deg>"] },
  ],

  // scale (individual property)
  [
    /^scale(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): CSSObject | undefined => {
      if (b === "none") return { scale: "none" };
      const v = h.bracket.cssvar.none.fraction.percent(b);
      if (v == null) return;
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
    { autocomplete: ["skew-(x|y):<deg>"] },
  ],

  // transform-box / transform-style / transform shorthand
  ...makeStaticRules(["transform"], { property: "transform-box", values: constants.transformBoxValues, valueMap: { border: "border-box", content: "content-box", fill: "fill-box", stroke: "stroke-box", view: "view-box" } }),
  ...makeStaticRules(["transform"], { property: "transform-style", values: constants.transformStyleValues, valueMap: { "3d": "preserve-3d" } }),
  ...makeStaticRules(["transform"], { property: "transform", values: ["none"] }),
  [/^transform:(.+)$/, ([, s]) => ({ transform: h.bracket.cssvar(s) }), { autocomplete: "transform:[]" }],

  // zoom (Tailwind v4): number/percent/normal/reset.
  ["zoom:normal", { zoom: "normal" }],
  ["zoom:reset", { zoom: "reset" }],
  [/^zoom:(.+)$/, ([, v]) => ({ zoom: h.bracket.cssvar.percent(v) }), { autocomplete: "zoom:<percent>" }],
];
