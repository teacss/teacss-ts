import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { applyColor, h, notLastChildSelector } from "../helpers";
import type { Theme } from "../types";

const divideSides = (axis: string): string[] => (axis === "x" ? ["-left", "-right"] : ["-top", "-bottom"]);

function divideWidth(axis: string, v: string | number, selector: PropertyKey) {
  return { [selector]: notLastChildSelector, ...Object.fromEntries(divideSides(axis).map((side) => [`border${side}-width`, v])) };
}

function divideColor(value: string, ctx: RuleContext<Theme>) {
  const r = applyColor("border-color", value, ctx.theme);
  if (!r) return;
  return { [ctx.symbols.selector]: notLastChildSelector, ...r };
}

export const dividers: Rule<Theme>[] = [
  [/^divide-color:(.+)$/, (([, v]: string[], ctx: RuleContext<Theme>) => divideColor(v, ctx)) as never, { autocomplete: "divide-color:$colors" }],
  [
    /^divide-style:(.+)$/,
    (([, s]: string[], { symbols }: RuleContext<Theme>): Record<string, string> | undefined => {
      if (!(constants.borderStyleValues as readonly string[]).includes(s)) return;
      return { [symbols.selector]: notLastChildSelector, "border-style": s };
    }) as never,
    { autocomplete: "divide-style:(solid|dashed|dotted|double)" },
  ],
  [
    /^divide-([xy])-width:(.+)$/,
    (([, axis, s]: string[], { symbols }: RuleContext<Theme>) => {
      if (s === "px") return;
      let v = h.bracket.cssvar.global.px(s);
      if (v === "0") v = "0px";
      if (v == null) return;
      return divideWidth(axis, v, symbols.selector);
    }) as never,
    { autocomplete: ["divide-(x|y)-width:<num>"] },
  ],
  [/^divide-([xy])$/, (([, axis]: string[], { symbols }: RuleContext<Theme>) => divideWidth(axis, "1px", symbols.selector)) as never, { autocomplete: ["divide-(x|y)"] }],
];
