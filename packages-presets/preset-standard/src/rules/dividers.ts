import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { applyColor, h, notLastChildSelector } from "../helpers";
import type { Theme } from "../types";

type DivideAxis = "x" | "y";

const DIVIDE_WIDTH_PROPERTIES = {
  x: ["border-left-width", "border-right-width"],
  y: ["border-top-width", "border-bottom-width"],
} as const;

function divideDeclaration(selector: PropertyKey, declaration: Record<string, string | number>) {
  return { [selector]: notLastChildSelector, ...declaration };
}

function divideWidth(axis: DivideAxis, value: string | number, selector: PropertyKey) {
  const [startProperty, endProperty] = DIVIDE_WIDTH_PROPERTIES[axis];
  return divideDeclaration(selector, { [startProperty]: value, [endProperty]: value });
}

function divideColor(value: string, ctx: RuleContext<Theme>) {
  const color = applyColor("border-color", value, ctx.theme);
  return color == null ? undefined : divideDeclaration(ctx.symbols.selector, color);
}

export const dividers: Rule<Theme>[] = [
  [/^divide-color:(.+)$/, (([, value]: string[], ctx: RuleContext<Theme>) => divideColor(value, ctx)) as never, { autocomplete: "divide-color:$colors" }],
  [
    /^divide-style:(.+)$/,
    (([, value]: string[], { symbols }: RuleContext<Theme>) => {
      if (!(constants.borderStyleValues as readonly string[]).includes(value)) return;
      return divideDeclaration(symbols.selector, { "border-style": value });
    }) as never,
    { autocomplete: "divide-style:(solid|dashed|dotted|double)" },
  ],
  [
    /^divide-([xy])-width:(.+)$/,
    (([, axis, value]: [string, DivideAxis, string], { symbols }: RuleContext<Theme>) => {
      if (value === "px") return;
      let width = h.bracket.cssvar.global.px(value);
      if (width === "0") width = "0px";
      if (width == null) return;
      return divideWidth(axis, width, symbols.selector);
    }) as never,
    { autocomplete: ["divide-(x|y)-width:<num>"] },
  ],
  [/^divide-([xy])$/, (([, axis]: [string, DivideAxis], { symbols }: RuleContext<Theme>) => divideWidth(axis, "1px", symbols.selector)) as never, { autocomplete: ["divide-(x|y)"] }],
];
