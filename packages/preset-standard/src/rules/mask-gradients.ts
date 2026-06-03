import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, linearMap, numberResolver, placementMap, resolveColor, splitOpacity } from "../helpers";
import type { Theme } from "../types";

/**
 * Mask gradient image engine: edge masks (`mask-t/r/b/l/x/y-from/to`) and
 * `mask-linear/radial/conic-from/to`. Composes `--T-mask-{linear,radial,conic}`
 * into `mask-image` via the `--T-mask-*` var system.
 */

const MASK_INITIAL = "linear-gradient(#fff, #fff)";
const baseMaskImage: CSSObject = {
  "mask-image": "var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic)",
  "mask-composite": "intersect",
};

/**
 * A mask stop value is either a color or a position. Resolve it into the right var
 * (mirrors bg-from's `gradientColor`): bare number → spacing-scale position; `%` → position;
 * otherwise a color (named / palette / hex / `current` / `$var`) with optional `/NN` opacity → color-mix.
 */
function applyMaskStop(css: CSSObject, posKey: string, colorKey: string, val: string, theme: Theme): void {
  if (!val) return;
  if (numberResolver(val) != null) {
    css[posKey] = `calc(var(--spacing) * ${h.bracket.cssvar.fraction.number(val)})`;
    return;
  }
  const [colorPart, opacity] = splitOpacity(val);
  const resolved = resolveColor(colorPart, theme);
  if (resolved != null && !val.endsWith("%")) {
    css[colorKey] = opacity != null && /^\d{1,3}$/.test(opacity) ? `color-mix(in oklab, ${resolved} ${Math.min(100, Number(opacity))}%, transparent)` : resolved;
  } else {
    css[posKey] = h.bracket.cssvar.fraction.rem(val) ?? "";
  }
}

function handleMaskImage([, gradient = "", direction, val = ""]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const css: CSSObject = { ...baseMaskImage };
  const props: (CSSValueInput | string)[] = [];
  props.push(...["linear", "radial", "conic"].map((g) => defineProperty(`--T-mask-${g}`, { initialValue: MASK_INITIAL })));

  if (gradient in linearMap) {
    // edge masks: mask-t/r/b/l/x/y → directional linear gradients
    css["--T-mask-linear"] = "var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top)";
    for (const dir of linearMap[gradient]) {
      css[`--T-mask-${dir}`] = `linear-gradient(to ${dir}, var(--T-mask-${dir}-from-color) var(--T-mask-${dir}-from-position), var(--T-mask-${dir}-to-color) var(--T-mask-${dir}-to-position))`;
      applyMaskStop(css, `--T-mask-${dir}-${direction}-position`, `--T-mask-${dir}-${direction}-color`, val, theme);
      props.push(...["from", "to"].flatMap((p) => [defineProperty(`--T-mask-${dir}-${p}-position`, { syntax: "<length-percentage>", initialValue: p === "from" ? "0%" : "100%" }), defineProperty(`--T-mask-${dir}-${p}-color`, { syntax: "<color>", initialValue: p === "from" ? "black" : "transparent" })]));
    }
    props.push(...["top", "right", "bottom", "left"].map((d) => defineProperty(`--T-mask-${d}`, { initialValue: MASK_INITIAL })));
  } else {
    // mask-linear/radial/conic
    if (direction == null) {
      if (gradient === "radial") {
        // `mask-radial:<size>` → ending-shape size (length). The `at <position>` uses the explicit `mask-radial-at:` prefix.
        css["--T-mask-radial"] = "radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)))";
        css["--T-mask-radial-size"] = h.bracket.cssvar.rem(val) ?? "";
      } else {
        css[`--T-mask-${gradient}`] = `${gradient}-gradient(var(--T-mask-${gradient}-stops, var(--T-mask-${gradient}-position)))`;
        // bare number → calc(1deg * n); angle with explicit unit (30deg/0.5turn) → as-is; else fraction/arbitrary.
        css[`--T-mask-${gradient}-position`] =
          numberResolver(val) != null ? `calc(1deg * ${h.bracket.cssvar.number(val)})` : /^[\d.]+(deg|grad|rad|turn)$/.test(val) ? val : (h.bracket.cssvar.fraction(val) ?? "");
      }
    } else {
      // color/position stop: from | to | via. `via` switches in a 3-stop chain through the
      // `--T-mask-<g>-via-stops` conditional fallback (same mechanism as bg-via).
      const base =
        gradient === "radial"
          ? "var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position)"
          : gradient === "conic"
            ? "from var(--T-mask-conic-position) at var(--T-mask-conic-at)"
            : "var(--T-mask-linear-position)";
      const stop = (p: string) => `var(--T-mask-${gradient}-${p}-color) var(--T-mask-${gradient}-${p}-position)`;
      if (direction === "via") {
        css[`--T-mask-${gradient}-via-stops`] = `${base}, ${stop("from")}, ${stop("via")}, ${stop("to")}`;
        css[`--T-mask-${gradient}-stops`] = `var(--T-mask-${gradient}-via-stops)`;
      } else {
        css[`--T-mask-${gradient}-stops`] = `var(--T-mask-${gradient}-via-stops, ${base}, ${stop("from")}, ${stop("to")})`;
      }
      css[`--T-mask-${gradient}`] = `${gradient}-gradient(var(--T-mask-${gradient}-stops))`;
      applyMaskStop(css, `--T-mask-${gradient}-${direction}-position`, `--T-mask-${gradient}-${direction}-color`, val, theme);
    }
    if (gradient === "radial") {
      props.push(defineProperty("--T-mask-radial-shape", { initialValue: "ellipse" }), defineProperty("--T-mask-radial-size", { initialValue: "farthest-corner" }));
    }
    if (gradient === "conic") props.push(defineProperty("--T-mask-conic-at", { initialValue: "center" }));
    // linear/conic `-position` is a pure angle → typed `<angle>` so it interpolates (transition/@keyframes a rotating
    // mask). radial `-position` is the center (keyword/length mix), so it stays untyped.
    props.push(
      gradient === "radial" ? defineProperty("--T-mask-radial-position", { initialValue: "center" }) : defineProperty(`--T-mask-${gradient}-position`, { syntax: "<angle>", initialValue: "0deg" }),
      defineProperty(`--T-mask-${gradient}-via-stops`),
    );
    props.push(
      ...["from", "via", "to"].flatMap((p) => [
        defineProperty(`--T-mask-${gradient}-${p}-position`, { syntax: "<length-percentage>", initialValue: p === "from" ? "0%" : p === "via" ? "50%" : "100%" }),
        defineProperty(`--T-mask-${gradient}-${p}-color`, { syntax: "<color>", initialValue: p === "from" ? "black" : "transparent" }),
      ]),
    );
  }

  return [css, ...props];
}

/** `mask-(radial|conic)-at:<pos>` placement value → spaced (arbitrary `[…]`, `$var`, keyword). */
const resolvePlacement = (s: string): string => h.bracket.cssvar(s) ?? placementMap[s] ?? s.replace(/-/g, " ");

export const maskGradients: Rule<Theme>[] = [
  // `mask-<key>` is the key; the stop value (color or position) is after `:`.
  //   color stops: mask-linear-from:<color> · mask-conic-to:<color> · mask-t-from:50% (edges)
  //   via (3-stop middle): mask-(linear|radial|conic)-via:<color> — not on edge masks
  //   position: mask-radial-at:<pos> / mask-conic-at:<pos> (placement keyword → spaced)
  //   gradient setup (bare/default + value): mask-linear · mask-linear:45 · mask-radial:closest-side · mask-conic:90
  [/^mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):(.+)$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], m[2], m[3]], ctx)) as never, { autocomplete: ["mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):$colors", "mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):<percent>"] }],
  // `via` (middle color stop): linear/radial/conic only (edge masks stay from/to).
  [/^mask-(linear|radial|conic)-via:(.+)$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], "via", m[2]], ctx)) as never, { autocomplete: ["mask-(linear|radial|conic)-via:$colors", "mask-(linear|radial|conic)-via:<percent>"] }],
  [/^mask-radial-at:(.+)$/, ([, s]) => ({ "--T-mask-radial-position": resolvePlacement(s) }), { autocomplete: "mask-radial-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" }],
  [/^mask-conic-at:(.+)$/, ([, s]) => ({ "--T-mask-conic-at": resolvePlacement(s) }), { autocomplete: "mask-conic-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)" }],
  [/^mask-(linear|radial|conic)(?::(.+))?$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], undefined as unknown as string, m[2] ?? ""], ctx)) as never, { autocomplete: ["mask-(linear|radial|conic)", "mask-(linear|radial|conic):<num>"] }],
];
