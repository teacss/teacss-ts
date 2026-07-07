import { type CSSObject, type CSSValueInput, type Rule, type RuleContext } from "@teacss/core";
import { defineProperty, gradientAnglePattern, gradientRadialShapeSizes, gradientRadialShapes, h, isGradientAngle, resolveGradientAngle, resolveGradientDirective, resolveGradientInterpolation, resolveStopColor } from "../helpers";
import type { Theme } from "../types";

const GRADIENT_TYPES = ["linear", "radial", "conic"] as const;

const bgGradientProps: CSSValueInput[] = [
  defineProperty("--T-bg-gradient-position"),
  defineProperty("--T-bg-gradient-shape"),
  defineProperty("--T-bg-gradient-size"),
  defineProperty("--T-bg-gradient-at"),
  defineProperty("--T-bg-gradient-interp"),
  defineProperty("--T-bg-gradient-from", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-bg-gradient-via", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-bg-gradient-to", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-bg-gradient-stops"),
  defineProperty("--T-bg-gradient-via-stops"),
  defineProperty("--T-bg-gradient-from-position", { syntax: "<length-percentage>", initialValue: "0%" }),
  defineProperty("--T-bg-gradient-via-position", { syntax: "<length-percentage>", initialValue: "50%" }),
  defineProperty("--T-bg-gradient-to-position", { syntax: "<length-percentage>", initialValue: "100%" }),
];

const BG_FIRST = "var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab)";
const BG_STOPS = `var(--T-bg-gradient-via-stops, ${BG_FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position))`;
const BG_VIA_STOPS = `${BG_FIRST}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position)`;

const borderGradientProps: CSSValueInput[] = [
  defineProperty("--T-border-gradient-position"),
  defineProperty("--T-border-gradient-shape"),
  defineProperty("--T-border-gradient-size"),
  defineProperty("--T-border-gradient-at"),
  defineProperty("--T-border-gradient-interp"),
  defineProperty("--T-border-gradient-from", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-via", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-to", { syntax: "<color>", initialValue: "#0000" }),
  defineProperty("--T-border-gradient-stops"),
  defineProperty("--T-border-gradient-via-stops"),
  defineProperty("--T-border-gradient-from-position", { syntax: "<length-percentage>", initialValue: "0%" }),
  defineProperty("--T-border-gradient-via-position", { syntax: "<length-percentage>", initialValue: "50%" }),
  defineProperty("--T-border-gradient-to-position", { syntax: "<length-percentage>", initialValue: "100%" }),
];

const BORDER_FIRST = "var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab)";
const BORDER_STOPS = `var(--T-border-gradient-via-stops, ${BORDER_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position))`;
const BORDER_VIA_STOPS = `${BORDER_FIRST}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position)`;

function isAnglePosition(pos: string): boolean {
  return isGradientAngle(pos);
}

function isRadialPosition(pos: string): boolean {
  return pos[0] === "[" || gradientRadialShapeSizes.has(pos);
}

function bgGradientImage(type: string): Record<string, string> {
  return { "background-image": `${type}-gradient(var(--T-bg-gradient-stops))` };
}

function borderGradientImage(type: string): Record<string, string> {
  return { "border-image-source": `${type}-gradient(var(--T-border-gradient-stops))`, "border-image-slice": "1" };
}

function addInterpolation(css: CSSObject, variable: string, modifier: string | undefined): boolean {
  if (modifier == null) return true;
  const interpolation = resolveGradientInterpolation(modifier);
  if (interpolation == null) return false;
  css[variable] = interpolation;
  return true;
}

function bgGradientColor([, pos, raw]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const asPos = h.bracket.cssvar.percent(raw);
  if (asPos != null && raw.endsWith("%")) return [{ [`--T-bg-gradient-${pos}-position`]: asPos }, ...bgGradientProps];

  const color = resolveStopColor(raw, theme);
  if (!color) return;
  const css: Record<string, string> = { [`--T-bg-gradient-${pos}`]: color };
  if (pos === "from" || pos === "to") css["--T-bg-gradient-stops"] = BG_STOPS;
  else if (pos === "via") {
    css["--T-bg-gradient-via-stops"] = BG_VIA_STOPS;
    css["--T-bg-gradient-stops"] = "var(--T-bg-gradient-via-stops)";
  }
  return [css, ...bgGradientProps];
}

function borderGradientColor([, pos, raw]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined {
  const asPos = h.bracket.cssvar.percent(raw);
  if (asPos != null && raw.endsWith("%")) return [{ [`--T-border-gradient-${pos}-position`]: asPos }, ...borderGradientProps];

  const color = resolveStopColor(raw, theme);
  if (!color) return;
  const css: Record<string, string> = { [`--T-border-gradient-${pos}`]: color };
  if (pos === "from" || pos === "to") css["--T-border-gradient-stops"] = BORDER_STOPS;
  else if (pos === "via") {
    css["--T-border-gradient-via-stops"] = BORDER_VIA_STOPS;
    css["--T-border-gradient-stops"] = "var(--T-border-gradient-via-stops)";
  }
  return [css, ...borderGradientProps];
}

const bgGradientMatcher = new RegExp(`^bg-(linear|radial|conic):(${gradientAnglePattern}|\\[.+?\\]|[a-z][a-z0-9-]*)(?:\\/(.+))?$`);
const borderGradientMatcher = new RegExp(`^border-(linear|radial|conic):(${gradientAnglePattern}|\\[.+?\\]|[a-z][a-z0-9-]*)(?:\\/(.+))?$`);

export const gradients: Rule<Theme>[] = [
  ...GRADIENT_TYPES.map((type) => [`bg-${type}`, bgGradientImage(type)] as Rule<Theme>),
  ...GRADIENT_TYPES.map((type) => [`border-${type}`, borderGradientImage(type)] as Rule<Theme>),

  [
    /^bg-linear-to:([^/]+)(?:\/(.+))?$/,
    (([, side, mod]: string[]) => {
      const position = resolveGradientDirective("to", side);
      if (position == null) return;
      const css: Record<string, string> = { "--T-bg-gradient-position": position };
      if (!addInterpolation(css, "--T-bg-gradient-interp", mod)) return;
      Object.assign(css, bgGradientImage("linear"));
      return css;
    }) as never,
    { autocomplete: ["bg-linear-to:(top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    /^bg-(radial|conic)-at:([^/]+)(?:\/(.+))?$/,
    (([, type, pos, mod]: string[]) => {
      const at = resolveGradientDirective("at", pos);
      if (at == null) return;
      const css: Record<string, string> = { "--T-bg-gradient-at": at };
      if (!addInterpolation(css, "--T-bg-gradient-interp", mod)) return;
      Object.assign(css, bgGradientImage(type));
      return css;
    }) as never,
    { autocomplete: ["bg-(radial|conic)-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    bgGradientMatcher,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = {};
      const isPos = type === "radial" ? isRadialPosition : isAnglePosition;
      if (!isPos(pos)) {
        const interp = resolveGradientInterpolation(pos);
        if (interp == null) return;
        css["--T-bg-gradient-interp"] = interp;
      } else if (type === "radial") {
        if (pos[0] === "[") css["--T-bg-gradient-size"] = h.bracket(pos) ?? "";
        else if (gradientRadialShapes.has(pos)) css["--T-bg-gradient-shape"] = pos;
        else css["--T-bg-gradient-size"] = pos;
      } else {
        const angle = resolveGradientAngle(pos, type === "conic");
        if (angle == null) return;
        css["--T-bg-gradient-position"] = angle;
      }
      if (!addInterpolation(css, "--T-bg-gradient-interp", mod)) return;
      Object.assign(css, bgGradientImage(type));
      return css;
    }) as never,
    { autocomplete: ["bg-(linear|radial|conic)", "bg-(linear|radial|conic):<num>", "bg-radial:(circle|ellipse|closest-side|farthest-corner)"] },
  ],
  [/^bg-(from|via|to):(.+)$/, bgGradientColor as never, { autocomplete: ["bg-(from|via|to):$colors"] }],
  [/^bg-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-bg-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["bg-(from|via|to)-position:<percent>"] }],

  [
    /^border-linear-to:([^/]+)(?:\/(.+))?$/,
    (([, side, mod]: string[]) => {
      const position = resolveGradientDirective("to", side);
      if (position == null) return;
      const css: Record<string, string> = { "--T-border-gradient-position": position, ...borderGradientImage("linear") };
      if (!addInterpolation(css, "--T-border-gradient-interp", mod)) return;
      return css;
    }) as never,
    { autocomplete: ["border-linear-to:(top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    /^border-(radial|conic)-at:([^/]+)(?:\/(.+))?$/,
    (([, type, pos, mod]: string[]) => {
      const at = resolveGradientDirective("at", pos);
      if (at == null) return;
      const css: Record<string, string> = { "--T-border-gradient-at": at, ...borderGradientImage(type) };
      if (!addInterpolation(css, "--T-border-gradient-interp", mod)) return;
      return css;
    }) as never,
    { autocomplete: ["border-(radial|conic)-at:(center|top|bottom|left|right|top-left|top-right|bottom-left|bottom-right)"] },
  ],
  [
    borderGradientMatcher,
    (([, type, pos, mod]: string[]) => {
      const css: Record<string, string> = {};
      const isPos = type === "radial" ? isRadialPosition : isAnglePosition;
      if (!isPos(pos)) {
        const interp = resolveGradientInterpolation(pos);
        if (interp == null) return;
        css["--T-border-gradient-interp"] = interp;
      } else if (type === "radial") {
        if (pos[0] === "[") css["--T-border-gradient-size"] = h.bracket(pos) ?? "";
        else if (gradientRadialShapes.has(pos)) css["--T-border-gradient-shape"] = pos;
        else css["--T-border-gradient-size"] = pos;
      } else {
        const angle = resolveGradientAngle(pos, type === "conic");
        if (angle == null) return;
        css["--T-border-gradient-position"] = angle;
      }
      if (!addInterpolation(css, "--T-border-gradient-interp", mod)) return;
      Object.assign(css, borderGradientImage(type));
      return css;
    }) as never,
    { autocomplete: ["border-(linear|radial|conic)", "border-(linear|radial|conic):<num>", "border-radial:(circle|ellipse|closest-side|farthest-corner)"] },
  ],
  [/^border-(from|via|to):(.+)$/, borderGradientColor as never, { autocomplete: ["border-(from|via|to):$colors"] }],
  [/^border-(from|via|to)-position:(.+)$/, (([, pos, v]: string[]) => ({ [`--T-border-gradient-${pos}-position`]: h.bracket.cssvar.percent(v) })) as never, { autocomplete: ["border-(from|via|to)-position:<percent>"] }],
];
