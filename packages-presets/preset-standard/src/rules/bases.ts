import type { Rule } from "@teacss/core";
import { h } from "../helpers";
import type { Theme } from "../types";

export const bases: Rule<Theme>[] = [
  // reset rules
  ["reset:li", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", display: "block", "text-align": "unset" }],
  ["reset:ol", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", "list-style": "none" }],
  ["reset:ul", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", "list-style": "none" }],
  ["reset:menu", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", "list-style": "none" }],
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: h.bracket.cssvar(value) ?? value })],
];
