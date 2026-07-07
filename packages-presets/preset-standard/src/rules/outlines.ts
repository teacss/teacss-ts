import { LAYER_PRIMITIVES, type Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

export const outlines: Rule<Theme>[] = [
  ["outline", { outline: "1px solid var(--color-border, #D9D9D9)" }, { layer: LAYER_PRIMITIVES }],
  ...makeStaticRules("outline-width", constants.outlineWidthValues),
  ...makeStaticRules("outline-style", constants.outlineStyleValues),

  [/^outline-width:(.+)$/, ([, v]) => ({ "outline-width": h.bracket.cssvar.px(v) }), { autocomplete: "outline-width:<num>" }],
  [/^outline-style:(.+)$/, ([, v]) => ({ "outline-style": h.bracket.cssvar(v) }), { autocomplete: "outline-style:[]" }],
  [/^outline-offset:(.+)$/, ([, v]) => ({ "outline-offset": h.bracket.cssvar.global.px(v) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color"), { autocomplete: "outline-color:$paletteColors" }],
  [/^outline:(.+)$/, ([, v]) => ({ outline: h.bracket.cssvar.global(v) }), { autocomplete: "outline:[]" }],
];
