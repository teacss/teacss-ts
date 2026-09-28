import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, notLastChildSelector } from "@teacss/rule-helpers";
import { splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { isNonnegativeLengthValue } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { applyColor } from "../helpers";
import type { Theme } from "../types";

type DivideAxis = "x" | "y" | "inline" | "block";

const DIVIDE_WIDTH_VARIABLES = {
  x: "--T-divide-x-width",
  y: "--T-divide-y-width",
  inline: "--T-divide-inline-width",
  block: "--T-divide-block-width",
} as const;
const DIVIDE_EDGE = { x: "right", y: "bottom", inline: "inline-end", block: "block-end" } as const;

function divideProperties(): CSSValueInput[] {
  return [
    ...Object.values(DIVIDE_WIDTH_VARIABLES).map((name) => defineProperty(name, { syntax: "<length>", initialValue: "0px" })),
    defineProperty("--T-divide-style", { initialValue: "solid" }),
    defineProperty("--T-divide-color"),
    defineProperty("--T-divide-inline-style"),
    defineProperty("--T-divide-block-style"),
    defineProperty("--T-divide-inline-color"),
    defineProperty("--T-divide-block-color"),
  ];
}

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

function divideSlot(selector: PropertyKey, declaration: Record<string, string | number>): CSSValueInput[] {
  return [divideDeclaration(selector, declaration), ...divideProperties()];
}

function divideWidth(axis: DivideAxis, value: string | number, selector: PropertyKey) {
  const edge = DIVIDE_EDGE[axis];
  const style = axis === "inline" || axis === "block" ? `var(--T-divide-${axis}-style, var(--T-divide-style))` : "var(--T-divide-style)";
  const color = axis === "inline" || axis === "block" ? `var(--T-divide-${axis}-color, var(--T-divide-color, currentColor))` : "var(--T-divide-color, currentColor)";
  return divideSlot(selector, {
    [DIVIDE_WIDTH_VARIABLES[axis]]: value,
    [`border-${edge}-width`]: `var(${DIVIDE_WIDTH_VARIABLES[axis]})`,
    [`border-${edge}-style`]: style,
    [`border-${edge}-color`]: color,
  });
}

function divideColor(value: string, variable: string, ctx: RuleContext<Theme>) {
  const color = applyColor(variable, value, ctx.theme);
  const resolved = color?.[variable];
  return typeof resolved === "string" || typeof resolved === "number" ? divideSlot(ctx.symbols.selector, { [variable]: resolved }) : undefined;
}

export const dividers: Rule<Theme>[] = [
  [/^divide-(?:(inline|block)-)?color:(.+)$/, ([, axis, value]: string[], ctx: RuleContext<Theme>) => divideColor(value, axis ? `--T-divide-${axis}-color` : "--T-divide-color", ctx), { autocomplete: ["divide-color:$colors", "divide-(inline|block)-color:$colors"] }],
  [
    /^divide-(?:(inline|block)-)?style:(.+)$/,
    ([, axis, value]: string[], { symbols }: RuleContext<Theme>) => {
      // Slot prefixes reject CSS-wide values, so no `.global` arm here.
      const style = h.bracket.cssvar(value) ?? ((constants.borderStyleValues as readonly string[]).includes(value) ? value : undefined);
      const variable = axis ? `--T-divide-${axis}-style` : "--T-divide-style";
      return style == null ? undefined : divideSlot(symbols.selector, { [variable]: style });
    },
    { autocomplete: ["divide-style:(solid|dashed|dotted|double)", "divide-style:[]", "divide-style:<cssvar>", "divide-(inline|block)-style:(solid|dashed|dotted|double)", "divide-(inline|block)-style:[]", "divide-(inline|block)-style:<cssvar>"] },
  ],
  [
    /^divide-(x|y|inline|block)-width:(.+)$/,
    ([, axis, value]: RegExpMatchArray, { symbols }: RuleContext<Theme>) => {
      let width = divideWidthValue(value);
      if (width === "0") width = "0px";
      if (width == null) return;
      return divideWidth(axis as DivideAxis, width, symbols.selector);
    },
    { autocomplete: ["divide-(x|y|inline|block)-width:<num>"] },
  ],
];
