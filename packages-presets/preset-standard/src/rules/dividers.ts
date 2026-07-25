import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, notLastChildSelector } from "@teacss/rule-helpers";
import { isNonnegativeLengthValue } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { applyColor } from "../helpers";
import type { Theme } from "../types";

type DivideAxis = "x" | "y";

const DIVIDE_WIDTH_VARIABLES = {
  x: "--T-divide-x-width",
  y: "--T-divide-y-width",
} as const;
const DIVIDE_PROPERTIES: CSSValueInput[] = [
  defineProperty("--T-divide-x-width", { syntax: "<length>", initialValue: "0px" }),
  defineProperty("--T-divide-y-width", { syntax: "<length>", initialValue: "0px" }),
  defineProperty("--T-divide-style", { initialValue: "solid" }),
  defineProperty("--T-divide-color", { syntax: "<color>", initialValue: "currentColor" }),
];
const DIVIDE_COMPOSITION = {
  "border-right-width": "var(--T-divide-x-width)",
  "border-bottom-width": "var(--T-divide-y-width)",
  "border-right-style": "var(--T-divide-style)",
  "border-bottom-style": "var(--T-divide-style)",
  "border-right-color": "var(--T-divide-color)",
  "border-bottom-color": "var(--T-divide-color)",
} as const;

function divideWidthValue(value: string): string | number | undefined {
  if (value === "px") return;
  const global = h.global(value);
  if (global != null) return global;
  if (!isNonnegativeLengthValue(value)) return;
  return h.bracket.cssvar.px(value);
}

function divideDeclaration(selector: PropertyKey, declaration: Record<string, string | number>) {
  return { [selector]: notLastChildSelector, ...declaration };
}

function divideComposition(selector: PropertyKey, declaration: Record<string, string | number>): CSSValueInput[] {
  return [divideDeclaration(selector, { ...declaration, ...DIVIDE_COMPOSITION }), ...DIVIDE_PROPERTIES];
}

function divideWidth(axis: DivideAxis, value: string | number, selector: PropertyKey) {
  return divideComposition(selector, { [DIVIDE_WIDTH_VARIABLES[axis]]: value });
}

function divideColor(value: string, ctx: RuleContext<Theme>) {
  const color = applyColor("border-color", value, ctx.theme);
  const resolved = color?.["border-color"];
  return typeof resolved === "string" || typeof resolved === "number" ? divideComposition(ctx.symbols.selector, { "--T-divide-color": resolved }) : undefined;
}

export const dividers: Rule<Theme>[] = [
  [/^divide-color:(.+)$/, ([, value]: string[], ctx: RuleContext<Theme>) => divideColor(value, ctx), { autocomplete: "divide-color:$colors" }],
  [
    /^divide-style:(.+)$/,
    ([, value]: string[], { symbols }: RuleContext<Theme>) => {
      const style = h.global(value) ?? ((constants.borderStyleValues as readonly string[]).includes(value) ? value : undefined);
      return style == null ? undefined : divideComposition(symbols.selector, { "--T-divide-style": style });
    },
    { autocomplete: "divide-style:(solid|dashed|dotted|double)" },
  ],
  [
    /^divide-([xy])-width:(.+)$/,
    ([, axis, value]: RegExpMatchArray, { symbols }: RuleContext<Theme>) => {
      if (axis !== "x" && axis !== "y") return;
      let width = divideWidthValue(value);
      if (width === "0") width = "0px";
      if (width == null) return;
      return divideWidth(axis, width, symbols.selector);
    },
    { autocomplete: ["divide-(x|y)-width:<num>"] },
  ],
  [
    /^divide-([xy])$/,
    ([, axis]: RegExpMatchArray, { symbols }: RuleContext<Theme>) => {
      if (axis !== "x" && axis !== "y") return;
      return divideWidth(axis, "1px", symbols.selector);
    },
    { autocomplete: ["divide-(x|y)"] },
  ],
];
