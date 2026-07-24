import type { CSSObject, Rule } from "@teacss/core";
import { h } from "@teacss/rule-helpers";
import type { Theme } from "../types";

function controlReset(display: "block" | "inline-block", textAlign: "inherit" | "start", extra: CSSObject = {}): CSSObject {
  return {
    "-webkit-appearance": "none",
    appearance: "none",
    display,
    "border-radius": 0,
    background: "none",
    color: "inherit",
    font: "inherit",
    "font-weight": "normal",
    "font-style": "normal",
    "letter-spacing": "inherit",
    "text-align": textAlign,
    "text-indent": "initial",
    ...extra,
  };
}

export const bases: Rule<Theme>[] = [
  // reset rules
  ["reset:h1", { font: "unset" }],
  ["reset:h2", { font: "unset" }],
  ["reset:h3", { font: "unset" }],
  ["reset:h4", { font: "unset" }],
  ["reset:h5", { font: "unset" }],
  ["reset:h6", { font: "unset" }],
  ["reset:a", { color: "inherit", "text-decoration": "none" }],
  ["reset:button", controlReset("inline-block", "inherit")],
  ["reset:select", controlReset("inline-block", "start")],
  ["reset:textarea", controlReset("block", "start", { cursor: "text", "white-space": "pre-wrap" })],
  ["reset:input-text", controlReset("block", "start", { cursor: "text" })],
  ["reset:li", { display: "block", "text-align": "unset" }],
  ["reset:ol", { "list-style": "none" }],
  ["reset:ul", { "list-style": "none" }],
  ["reset:menu", { "list-style": "none" }],
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: h.bracket.cssvar(value) ?? value })],
];
