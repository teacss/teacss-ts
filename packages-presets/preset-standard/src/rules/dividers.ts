import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, notLastChildSelector } from "@teacss/rule-helpers";
import { splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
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
  // --T-divide-color is registered with universal syntax and NO initial-value: a
  // `currentColor` initial-value is not computationally independent, so browsers
  // would drop the whole @property rule and the variable would inherit, bleeding
  // an outer divide color into nested divide containers. Unset, the var() is
  // guaranteed-invalid and each border-*-color falls back to its initial
  // currentcolor, preserving the default behavior with `inherits: false` intact.
  defineProperty("--T-divide-color"),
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
  // Slot prefixes reject CSS-wide values; brackets stay raw within the
  // single-value budget.
  if (h.global(value) != null) return;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  if (!isNonnegativeLengthValue(value)) return;
  return h.cssvar.px(value);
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
  const color = applyColor("--T-divide-color", value, ctx.theme);
  const resolved = color?.["--T-divide-color"];
  return typeof resolved === "string" || typeof resolved === "number" ? divideComposition(ctx.symbols.selector, { "--T-divide-color": resolved }) : undefined;
}

export const dividers: Rule<Theme>[] = [
  [/^divide-color:(.+)$/, ([, value]: string[], ctx: RuleContext<Theme>) => divideColor(value, ctx), { autocomplete: "divide-color:$colors" }],
  [
    /^divide-style:(.+)$/,
    ([, value]: string[], { symbols }: RuleContext<Theme>) => {
      // Slot prefixes reject CSS-wide values, so no `.global` arm here.
      const style = h.bracket.cssvar(value) ?? ((constants.borderStyleValues as readonly string[]).includes(value) ? value : undefined);
      return style == null ? undefined : divideComposition(symbols.selector, { "--T-divide-style": style });
    },
    { autocomplete: ["divide-style:(solid|dashed|dotted|double)", "divide-style:[]", "divide-style:<cssvar>"] },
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
