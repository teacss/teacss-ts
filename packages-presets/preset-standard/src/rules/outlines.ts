import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeShorthandRules, makeStaticRules } from "../helpers";
import { DEFAULT_BORDER_RULE } from "../primitives";
import type { Theme } from "../types";

export const outlines: Rule<Theme>[] = [
  ...makeShorthandRules("outline", DEFAULT_BORDER_RULE),
  ...makeStaticRules("outline-width", constants.outlineWidthValues),
  ...makeStaticRules("outline-style", constants.outlineStyleValues),

  [/^outline-width:(.+)$/, ([, v]) => ({ "outline-width": h.bracket.cssvar.px(v) }), { autocomplete: "outline-width:<num>" }],
  [/^outline-style:(.+)$/, ([, v]) => ({ "outline-style": h.bracket.cssvar(v) }), { autocomplete: "outline-style:[]" }],
  [/^outline-offset:(.+)$/, ([, v]) => ({ "outline-offset": h.bracket.cssvar.global.px(v) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color"), { autocomplete: "outline-color:$colors" }],
  [/^outline:(.+)$/, ([, v]) => ({ outline: h.bracket.cssvar.global(v) }), { autocomplete: "outline:[]" }],
];
