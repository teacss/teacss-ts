import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import { isNonnegativeLengthValue } from "../helpers/shadow-syntax";
import type { Theme } from "../types";

function outlineWidth(value: string): string | number | undefined {
  if (value === "px") return;
  const global = h.global(value);
  if (global != null) return global;
  if (!isNonnegativeLengthValue(value)) return;
  return h.bracket.cssvar.px(value);
}

export const outlines: Rule<Theme>[] = [
  ...makeStaticRules("outline-width", constants.outlineWidthValues),
  ...makeStaticRules("outline-style", constants.outlineStyleValues),

  [/^outline-width:(.+)$/, ([, v]) => ({ "outline-width": outlineWidth(v) }), { autocomplete: "outline-width:<num>" }],
  [/^outline-style:(.+)$/, ([, v]) => ({ "outline-style": h.bracket.cssvar(v) }), { autocomplete: "outline-style:[]" }],
  [/^outline-offset:(.+)$/, ([, v]) => ({ "outline-offset": v === "px" ? undefined : h.bracket.cssvar.global.px(v) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color"), { autocomplete: "outline-color:$colors" }],
  [/^outline:(.+)$/, ([, v]) => ({ outline: h.bracket.cssvar.global(v) }), { autocomplete: "outline:[]" }],
];
