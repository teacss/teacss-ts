import type { CSSObject, CSSValueInput, Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, defineProperty, h } from "../helpers";
import type { Theme } from "../types";

const OUTLINE_STYLE_VAR = "var(--T-outline-style, solid)";
const OUTLINE_STYLE_PROP = defineProperty("--T-outline-style");

function outlineOutput(css: CSSObject): (CSSValueInput | string)[] {
  return [css, OUTLINE_STYLE_PROP];
}

function outlineWidthOutput(width: string | number): (CSSValueInput | string)[] {
  return outlineOutput({ "outline-width": width, "outline-style": OUTLINE_STYLE_VAR });
}

export const outlines: Rule<Theme>[] = [
  ["outline", outlineWidthOutput("1px")],
  [
    /^outline-width:(.+)$/,
    (([, d]: string[]) => {
      const w = (constants.outlineWidthKeywords as readonly string[]).includes(d) ? d : h.bracket.cssvar.global.px(d);
      return w == null ? undefined : outlineWidthOutput(w);
    }) as never,
    { autocomplete: ["outline-width:<num>", "outline-width:(thin|medium|thick)"] },
  ],
  [
    /^outline-style:(.+)$/,
    (([, s]: string[]) => {
      const v = (constants.outlineStyleValues as readonly string[]).includes(s) ? s : h.bracket.cssvar(s);
      return v == null ? undefined : outlineOutput({ "--T-outline-style": v, "outline-style": v });
    }) as never,
    { autocomplete: "outline-style:[]" },
  ],
  [/^outline-offset:(.+)$/, ([, d]) => ({ "outline-offset": h.bracket.cssvar.global.px(d) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color"), { autocomplete: "outline-color:$colors" }],
  [
    /^outline:(.+)$/,
    ([, v]) => {
      const out = h.bracket.cssvar.global(v);
      return out == null ? undefined : { outline: out };
    },
    { autocomplete: "outline:[]" },
  ],
];
