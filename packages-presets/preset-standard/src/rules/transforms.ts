import type { DynamicMatcher, Rule } from "@teacss/core";
import * as constants from "../constants";
import { defineProperty, h, makeStaticRules, placementMap } from "../helpers";
import type { Theme } from "../types";

/** Resolve a translate length: number → spacing scale, `full` → 100%, else raw. */
function translateValue(value: string): string | number | undefined {
  if (value === "full") return "100%";
  const number = h.number(value);
  if (number != null) return `calc(var(--spacing) * ${number})`;
  return h.bracket.cssvar.global.none.fraction.rem(value);
}

function splitTranslateComponents(value: string): string[] | undefined {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let quote: string | undefined;

  for (let index = 0; index < value.length; index++) {
    const char = value[index];

    if (quote) {
      current += char;
      if (char === "\\") {
        index++;
        current += value[index] ?? "";
      } else if (char === quote) {
        quote = undefined;
      }
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      current += char;
      continue;
    }

    if (char === "(") {
      depth++;
      current += char;
      continue;
    }

    if (char === ")") {
      depth = Math.max(0, depth - 1);
      current += char;
      continue;
    }

    if (char === "," && depth === 0) return;

    if (/\s/.test(char) && depth === 0) {
      if (current) {
        parts.push(current);
        current = "";
      }
      continue;
    }

    current += char;
  }

  if (current) parts.push(current);
  return parts;
}

// translate is composed from per-axis vars so `translate-x` / `-y` / `-z` stack
// instead of overwriting each other. The vars are
// @property-registered (inherits: false) so a parent's axis never bleeds into a child;
// unset axes fall back to `0` via the inline fallback.
const TRANSLATE_CSS = "var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0)";
const translateProps = ["--T-translate-x", "--T-translate-y", "--T-translate-z"].map((v) => defineProperty(v));

// scale is composed the same way as translate, but the identity (unset) value is `1`.
const SCALE_CSS = "var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1)";
const scaleProps = ["--T-scale-x", "--T-scale-y", "--T-scale-z"].map((v) => defineProperty(v));

// The CSS `rotate` property can hold only ONE axis rotation, so axis rotations
// (`rotate-x/-y/-z`) and skews (`skew-x/-y`) compose through the `transform`
// property instead — each writes its own function into a shared chain so they
// stack (empty fallback drops unset slots, like the filter chain). Plain
// `rotate:<angle>` stays on the `rotate` property.
const TRANSFORM_CSS = "var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew-x,) var(--T-skew-y,)";
const transformProps = ["--T-rotate-x", "--T-rotate-y", "--T-rotate-z", "--T-skew-x", "--T-skew-y"].map((v) => defineProperty(v));

const translateMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  // `none` and global keywords are single-valued — set the property directly (var() can't carry them).
  if (value === "none") return { translate: "none" };
  const resolved = translateValue(value);
  if (resolved == null) return;
  if (typeof resolved === "string" && h.global(resolved) != null) return { translate: resolved };

  const parts = typeof resolved === "string" ? splitTranslateComponents(resolved) : [];
  if (parts == null || (axis && parts.length > 1)) return;
  if (!axis && parts.length > 1) {
    if (parts.length > 3) return;
    const vars = { "--T-translate-x": parts[0], "--T-translate-y": parts[1], ...(parts[2] ? { "--T-translate-z": parts[2] } : {}) };
    return [{ ...vars, translate: TRANSLATE_CSS }, ...translateProps];
  }

  // axis-less `translate:` sets both x and y; otherwise just the named axis. Unset axes fall back to 0.
  const vars = axis ? { [`--T-translate-${axis}`]: resolved } : { "--T-translate-x": resolved, "--T-translate-y": resolved };
  return [{ ...vars, translate: TRANSLATE_CSS }, ...translateProps];
};

const rotateMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  if (!axis && value === "none") return { rotate: "none" };
  const resolved = h.bracket.cssvar.global.degree(value);
  if (resolved == null) return;
  // global keywords can't sit inside a function/var() — apply to the composed property directly.
  if (typeof resolved === "string" && h.global(resolved) != null) return axis ? { transform: resolved } : { rotate: resolved };
  if (!axis) return { rotate: resolved };
  return [{ [`--T-rotate-${axis}`]: `rotate${axis.toUpperCase()}(${resolved})`, transform: TRANSFORM_CSS }, ...transformProps];
};

const scaleMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  // `none` and global keywords are single-valued — set the property directly (var() can't carry them).
  if (value === "none") return { scale: "none" };
  const resolved = h.bracket.cssvar.global.none.fraction.percent(value);
  if (resolved == null) return;
  if (typeof resolved === "string" && h.global(resolved) != null) return { scale: resolved };
  // axis-less `scale:` sets both x and y; otherwise just the named axis. Unset axes fall back to 1.
  const vars = axis ? { [`--T-scale-${axis}`]: resolved } : { "--T-scale-x": resolved, "--T-scale-y": resolved };
  return [{ ...vars, scale: SCALE_CSS }, ...scaleProps];
};

const skewMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  const resolved = h.bracket.cssvar.degree(value);
  if (resolved == null) return;
  const vars = axis ? { [`--T-skew-${axis}`]: `skew${axis.toUpperCase()}(${resolved})` } : { "--T-skew-x": `skewX(${resolved})`, "--T-skew-y": `skewY(${resolved})` };
  return [{ ...vars, transform: TRANSFORM_CSS }, ...transformProps];
};

export const transforms: Rule<Theme>[] = [
  // backface-visibility: `backface-visibility:` (full) + `backface-vis:` (abbrev). W3C `visible | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("backface-vis", constants.backfaceVisibilityValues, { property: "backface-visibility" }),

  // perspective / perspective-origin
  ...makeStaticRules("perspective", ["none"]),
  ...makeStaticRules("perspective-origin", constants.transformOriginValues, { valueMap: placementMap }),

  // transform-origin (full name only — no `origin:` abbrev)
  ...makeStaticRules("transform-origin", constants.transformOriginValues, { valueMap: placementMap }),

  // transform-box / transform-style / transform shorthand
  ...makeStaticRules("transform-box", constants.transformBoxValues, { valueMap: { border: "border-box", content: "content-box", fill: "fill-box", stroke: "stroke-box", view: "view-box" } }),
  ...makeStaticRules("transform-style", constants.transformStyleValues, { valueMap: { "3d": "preserve-3d" } }),
  ...makeStaticRules("transform", ["none"]),
  // zoom: number/percent/normal/reset.
  ["zoom:normal", { zoom: "normal" }],
  ["zoom:reset", { zoom: "reset" }],
  [/^backface-vis:(.+)$/, ([, s]) => ({ "backface-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "backface-vis:[]" }],
  [/^perspective:(.+)$/, ([, s]) => ({ perspective: h.bracket.cssvar.global.px.numberWithUnit(s) }), { autocomplete: "perspective:<num>" }],
  [/^perspective-origin:(.+)$/, ([, s]) => ({ "perspective-origin": h.bracket.cssvar.global(s) })],
  [/^transform-origin:(.+)$/, ([, s]) => ({ "transform-origin": h.bracket.cssvar.global(s) }), { autocomplete: "transform-origin:[]" }],

  // translate (individual property) — composed from per-axis vars so axes stack.
  [/^translate(?:-([xyz]))?:(.+)$/, translateMatcher, { autocomplete: ["translate:<num>", "translate-(x|y|z):<num>"] }],

  // rotate: plain `rotate:<angle>` uses the `rotate` property (2D); `rotate-x/-y/-z`
  // compose through the shared `transform` chain so they stack with each other and skew.
  [/^rotate(?:-([xyz]))?:(.+)$/, rotateMatcher, { autocomplete: ["rotate:<degree>", "rotate-(x|y|z):<degree>"] }],

  // scale (individual property) — composed from per-axis vars so axes stack.
  [/^scale(?:-([xyz]))?:(.+)$/, scaleMatcher, { autocomplete: ["scale:<num>", "scale-(x|y|z):<num>"] }],

  // skew (transform property) — composes through the shared transform chain with rotate.
  // axis-less `skew:` sets both x and y (each its own skewX()/skewY()); `skew-x`/`-y` set one.
  [/^skew(?:-([xy]))?:(.+)$/, skewMatcher, { autocomplete: ["skew:<degree>", "skew-(x|y):<degree>"] }],
  [/^transform:(.+)$/, ([, s]) => ({ transform: h.bracket.cssvar.global(s) }), { autocomplete: "transform:[]" }],
  [/^zoom:(.+)$/, ([, v]) => ({ zoom: h.bracket.cssvar.global.percent(v) }), { autocomplete: "zoom:<percent>" }],
];
