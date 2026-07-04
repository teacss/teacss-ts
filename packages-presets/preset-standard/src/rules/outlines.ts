import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, defineProperty, h } from "../helpers";
import type { Theme } from "../types";

const OUTLINE_STYLE_VAR = "var(--T-outline-style, solid)";
const OUTLINE_STYLE_PROP = defineProperty("--T-outline-style");

export const outlines: Rule<Theme>[] = [
  ["outline", [{ "outline-width": "1px", "outline-style": OUTLINE_STYLE_VAR }, OUTLINE_STYLE_PROP] as never],
  [
    /^outline-width:(.+)$/,
    (([, d]: string[]) => {
      const w = (constants.outlineWidthKeywords as readonly string[]).includes(d) ? d : h.bracket.cssvar.global.px(d);
      return w == null ? undefined : [{ "outline-width": w, "outline-style": OUTLINE_STYLE_VAR }, OUTLINE_STYLE_PROP];
    }) as never,
    { autocomplete: ["outline-width:<num>", "outline-width:(thin|medium|thick)"] },
  ],
  [
    /^outline-style:(.+)$/,
    (([, s]: string[]) => {
      const v = (constants.outlineStyleValues as readonly string[]).includes(s) ? s : h.bracket.cssvar(s);
      return v == null ? undefined : [{ "--T-outline-style": v, "outline-style": v }, OUTLINE_STYLE_PROP];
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
