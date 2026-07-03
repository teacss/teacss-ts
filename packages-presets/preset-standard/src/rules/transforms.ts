import type { CSSObject, CSSValueInput, Rule } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { defineProperty, h, makeStaticRules, placementMap } from "../helpers";
import type { Theme } from "../types";

/** Resolve a translate length: number → spacing scale, `full` → 100%, else raw. */
function translateValue(b: string): string | number | undefined {
  if (b === "full") return "100%";
  const n = h.number(b);
  if (n != null) return `calc(var(--spacing) * ${n})`;
  return h.bracket.cssvar.global.none.fraction.rem(b);
}

function splitTopLevelWhitespace(value: string): string[] {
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

function hasTopLevelComma(value: string): boolean {
  let depth = 0;
  let quote: string | undefined;

  for (let index = 0; index < value.length; index++) {
    const char = value[index];

    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      continue;
    }

    if (char === "(") depth++;
    else if (char === ")") depth = Math.max(0, depth - 1);
    else if (char === "," && depth === 0) return true;
  }

  return false;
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

export const transforms: Rule<Theme>[] = [
  // backface-visibility: `backface-visibility:` (full) + `backface-vis:` (abbrev). W3C `visible | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("backface-vis", constants.backfaceVisibilityValues, { property: "backface-visibility" }),
  [/^backface-vis:(.+)$/, ([, s]) => ({ "backface-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "backface-vis:[]" }],

  // perspective / perspective-origin
  ...makeStaticRules("perspective", ["none"]),
  [/^perspective:(.+)$/, ([, s]) => ({ perspective: h.bracket.cssvar.global.px.numberWithUnit(s) }), { autocomplete: "perspective:<num>" }],
  ...makeStaticRules("perspective-origin", constants.transformOriginValues, { valueMap: placementMap }),
  [/^perspective-origin:(.+)$/, ([, s]) => ({ "perspective-origin": h.bracket.cssvar.global(s) })],

  // transform-origin (full name only — no `origin:` abbrev)
  ...makeStaticRules("transform-origin", constants.transformOriginValues, { valueMap: placementMap }),
  [/^transform-origin:(.+)$/, ([, s]) => ({ "transform-origin": h.bracket.cssvar.global(s) }), { autocomplete: "transform-origin:[]" }],

  // translate (individual property) — composed from per-axis vars so axes stack.
  [
    /^translate(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): (CSSObject | CSSValueInput)[] | CSSObject | undefined => {
      // `none` and global keywords are single-valued — set the property directly (var() can't carry them).
      if (b === "none") return { translate: "none" };
      const v = translateValue(b);
      if (v == null) return;
      if (typeof v === "string" && (globalKeywords as readonly string[]).includes(v)) return { translate: v };
      if (typeof v === "string" && hasTopLevelComma(v)) return;
      const parts = typeof v === "string" ? splitTopLevelWhitespace(v) : [];
      if (axis && parts.length > 1) return;
      if (!axis && parts.length > 1) {
        if (parts.length > 3) return;
        const vars = { "--T-translate-x": parts[0], "--T-translate-y": parts[1], ...(parts[2] ? { "--T-translate-z": parts[2] } : {}) };
        return [{ ...vars, translate: TRANSLATE_CSS }, ...translateProps];
      }
      // axis-less `translate:` sets both x and y; otherwise just the named axis. Unset axes fall back to 0.
      const vars = axis ? { [`--T-translate-${axis}`]: v } : { "--T-translate-x": v, "--T-translate-y": v };
      return [{ ...vars, translate: TRANSLATE_CSS }, ...translateProps];
    }) as never,
    { autocomplete: ["translate:<num>", "translate-(x|y|z):<num>"] },
  ],

  // rotate: plain `rotate:<angle>` uses the `rotate` property (2D); `rotate-x/-y/-z`
  // compose through the shared `transform` chain so they stack with each other and skew.
  [
    /^rotate(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): (CSSObject | CSSValueInput)[] | CSSObject | undefined => {
      if (!axis && b === "none") return { rotate: "none" };
      const v = h.bracket.cssvar.global.degree(b);
      if (v == null) return;
      // global keywords can't sit inside a function/var() — apply to the composed property directly.
      if (typeof v === "string" && (globalKeywords as readonly string[]).includes(v)) return axis ? { transform: v } : { rotate: v };
      if (!axis) return { rotate: v };
      return [{ [`--T-rotate-${axis}`]: `rotate${axis.toUpperCase()}(${v})`, transform: TRANSFORM_CSS }, ...transformProps];
    }) as never,
    { autocomplete: ["rotate:<degree>", "rotate-(x|y|z):<degree>"] },
  ],

  // scale (individual property) — composed from per-axis vars so axes stack.
  [
    /^scale(?:-([xyz]))?:(.+)$/,
    (([, axis, b]: string[]): (CSSObject | CSSValueInput)[] | CSSObject | undefined => {
      // `none` and global keywords are single-valued — set the property directly (var() can't carry them).
      if (b === "none") return { scale: "none" };
      const v = h.bracket.cssvar.global.none.fraction.percent(b);
      if (v == null) return;
      if (typeof v === "string" && (globalKeywords as readonly string[]).includes(v)) return { scale: v };
      // axis-less `scale:` sets both x and y; otherwise just the named axis. Unset axes fall back to 1.
      const vars = axis ? { [`--T-scale-${axis}`]: v } : { "--T-scale-x": v, "--T-scale-y": v };
      return [{ ...vars, scale: SCALE_CSS }, ...scaleProps];
    }) as never,
    { autocomplete: ["scale:<num>", "scale-(x|y|z):<num>"] },
  ],

  // skew (transform property) — composes through the shared transform chain with rotate.
  // axis-less `skew:` sets both x and y (each its own skewX()/skewY()); `skew-x`/`-y` set one.
  [
    /^skew(?:-([xy]))?:(.+)$/,
    (([, axis, b]: string[]): (CSSObject | CSSValueInput)[] | undefined => {
      const v = h.bracket.cssvar.degree(b);
      if (v == null) return;
      const vars = axis ? { [`--T-skew-${axis}`]: `skew${axis.toUpperCase()}(${v})` } : { "--T-skew-x": `skewX(${v})`, "--T-skew-y": `skewY(${v})` };
      return [{ ...vars, transform: TRANSFORM_CSS }, ...transformProps];
    }) as never,
    { autocomplete: ["skew:<degree>", "skew-(x|y):<degree>"] },
  ],

  // transform-box / transform-style / transform shorthand
  ...makeStaticRules("transform-box", constants.transformBoxValues, { valueMap: { border: "border-box", content: "content-box", fill: "fill-box", stroke: "stroke-box", view: "view-box" } }),
  ...makeStaticRules("transform-style", constants.transformStyleValues, { valueMap: { "3d": "preserve-3d" } }),
  ...makeStaticRules("transform", ["none"]),
  [/^transform:(.+)$/, ([, s]) => ({ transform: h.bracket.cssvar.global(s) }), { autocomplete: "transform:[]" }],

  // ── CSS Motion Path (offset-*) ───────────────────────────────────────────────
  // offset-path: `none | <ray()> | <url> | <basic-shape> | <coord-box>`. `none`/`$var`/globals direct;
  // ray()/shapes via `[ray(45deg)]` / `[circle(50%)]`; coord-box keywords (e.g. `border-box`) via `?? s`.
  // NOTE `path("...")` needs a quoted string the `[…]` form cannot emit — supply it via a `$var`.
  [/^offset-path:(.+)$/, ([, s]) => ({ "offset-path": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["offset-path:none", "offset-path:[ray(45deg)]", "offset-path:[circle(50%)]"] }],
  // offset-distance: `<length-percentage>`. Bare number → rem; `%` passes through; `$var`/globals.
  [/^offset-distance:(.+)$/, ([, s]) => ({ "offset-distance": h.bracket.cssvar.global.rem(s) }), { autocomplete: "offset-distance:<num>" }],
  // offset-rotate: `[auto|reverse] || <angle>`. `auto`/`reverse`/`90deg` via `?? s`; combos via `[auto_90deg]`; `$var`/globals.
  [/^offset-rotate:(.+)$/, ([, s]) => ({ "offset-rotate": h.bracket.cssvar.global(s) ?? s }), { autocomplete: ["offset-rotate:auto", "offset-rotate:reverse", "offset-rotate:[auto_90deg]"] }],
  // offset-anchor: `auto | <position>`. `auto`/`$var`/globals direct; positions via `[top_left]`; keyword positions via `?? s`.
  [/^offset-anchor:(.+)$/, ([, s]) => ({ "offset-anchor": h.bracket.cssvar.global.auto(s) ?? s }), { autocomplete: ["offset-anchor:auto", "offset-anchor:[top_left]"] }],
  // offset-position: `normal | auto | <position>`. `auto`/`$var`/globals direct; `normal` via `?? s`; positions via `[top_left]`.
  [/^offset-position:(.+)$/, ([, s]) => ({ "offset-position": h.bracket.cssvar.global.auto(s) ?? s }), { autocomplete: ["offset-position:normal", "offset-position:auto", "offset-position:[top_left]"] }],

  // zoom: number/percent/normal/reset.
  ["zoom:normal", { zoom: "normal" }],
  ["zoom:reset", { zoom: "reset" }],
  [/^zoom:(.+)$/, ([, v]) => ({ zoom: h.bracket.cssvar.global.percent(v) }), { autocomplete: "zoom:<percent>" }],
];
