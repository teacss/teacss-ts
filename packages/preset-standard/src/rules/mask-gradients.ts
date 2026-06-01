import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, linearMap, numberResolver, resolveColor } from "../helpers";
import type { Theme } from "../types";

/**
 * Mask gradient image engine (teasim "Effect" mask gradients): edge masks
 * (`mask-t/r/b/l/x/y-from/to`) and `mask-linear/radial/conic-from/to`. Composes
 * `--T-mask-{linear,radial,conic}` into `mask-image`, mirroring teasim's
 * `--ts-mask-*` var system with the `--T-` prefix.
 */

const MASK_INITIAL = "linear-gradient(#fff, #fff)";
const baseMaskImage: CSSObject = {
  "mask-image": "var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic)",
  "mask-composite": "intersect",
};

function isColor(val: string, theme: Theme): boolean {
  if (!val) return false;
  if (val.startsWith("[") || val.startsWith("$") || val === "current" || val === "transparent") return true;
  // palette name-NN
  const dash = val.lastIndexOf("-");
  if (dash > 0 && /^\d{2}$/.test(val.slice(dash + 1)) && theme.colors?.[val.slice(0, dash)]) return true;
  return /^#|^rgb|^hsl|^oklch|^oklab/.test(val);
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
      if (numberResolver(val) != null) {
        css[`--T-mask-${dir}-${direction}-position`] = `calc(var(--spacing) * ${h.bracket.cssvar.fraction.number(val)})`;
      } else if (val) {
        css[`--T-mask-${dir}-${direction}-position`] = h.bracket.cssvar.fraction.rem(val) ?? "";
      }
      if (isColor(val, theme)) css[`--T-mask-${dir}-${direction}-color`] = resolveColor(val, theme);
      props.push(
        ...["from", "to"].flatMap((p) => [
          defineProperty(`--T-mask-${dir}-${p}-position`, { syntax: "<length-percentage>", initialValue: p === "from" ? "0%" : "100%" }),
          defineProperty(`--T-mask-${dir}-${p}-color`, { syntax: "<color>", initialValue: p === "from" ? "black" : "transparent" }),
        ]),
      );
    }
    props.push(...["top", "right", "bottom", "left"].map((d) => defineProperty(`--T-mask-${d}`, { initialValue: MASK_INITIAL })));
  } else {
    // mask-linear/radial/conic
    if (direction == null) {
      if (gradient === "radial") {
        css["--T-mask-radial"] = "radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)))";
        css["--T-mask-radial-size"] = h.bracket.cssvar.rem(val) ?? "";
      } else {
        css[`--T-mask-${gradient}`] = `${gradient}-gradient(var(--T-mask-${gradient}-stops, var(--T-mask-${gradient}-position)))`;
        css[`--T-mask-${gradient}-position`] = numberResolver(val) != null ? `calc(1deg * ${h.bracket.cssvar.number(val)})` : (h.bracket.cssvar.fraction(val) ?? "");
      }
    } else {
      const prefix: Record<string, string> = { linear: "", radial: "var(--T-mask-radial-shape) var(--T-mask-radial-size) at ", conic: "from " };
      css[`--T-mask-${gradient}-stops`] = `${prefix[gradient]}var(--T-mask-${gradient}-position), var(--T-mask-${gradient}-from-color) var(--T-mask-${gradient}-from-position), var(--T-mask-${gradient}-to-color) var(--T-mask-${gradient}-to-position)`;
      css[`--T-mask-${gradient}`] = `${gradient}-gradient(var(--T-mask-${gradient}-stops))`;
      if (isColor(val, theme)) {
        css[`--T-mask-${gradient}-${direction}-color`] = resolveColor(val, theme);
      } else if (numberResolver(val) != null) {
        css[`--T-mask-${gradient}-${direction}-position`] = `calc(var(--spacing) * ${h.bracket.cssvar.fraction.number(val)})`;
      } else if (val) {
        css[`--T-mask-${gradient}-${direction}-position`] = h.bracket.cssvar.fraction.rem(val) ?? "";
      }
    }
    if (gradient === "radial") {
      props.push(defineProperty("--T-mask-radial-shape", { initialValue: "ellipse" }), defineProperty("--T-mask-radial-size", { initialValue: "farthest-corner" }));
    }
    props.push(
      ...["from", "to"].flatMap((p) => [
        defineProperty(`--T-mask-${gradient}-position`, { initialValue: gradient === "radial" ? "center" : "0deg" }),
        defineProperty(`--T-mask-${gradient}-${p}-position`, { syntax: "<length-percentage>", initialValue: p === "from" ? "0%" : "100%" }),
        defineProperty(`--T-mask-${gradient}-${p}-color`, { syntax: "<color>", initialValue: p === "from" ? "black" : "transparent" }),
      ]),
    );
  }

  return [css, ...props];
}

export const maskGradients: Rule<Theme>[] = [
  [/^mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to)(?:-(.+))?$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], m[2], m[3] ?? ""], ctx)) as never, { autocomplete: ["mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):$colors", "mask-(linear|radial|conic|x|y|t|b|l|r)-(from|to):<percent>"] }],
  // bare angle/size (NOT the from/to forms, which the rule above handles)
  [/^mask-(linear|radial|conic)-((?!from-|to-)(?:from|to|.+))$/, ((m: string[], ctx: RuleContext<Theme>) => handleMaskImage([m[0], m[1], undefined as unknown as string, m[2]], ctx)) as never],
  [/^mask-radial-at:(.+)$/, ([, s]) => ({ "--T-mask-radial-position": h.bracket.cssvar(s) })],
];
