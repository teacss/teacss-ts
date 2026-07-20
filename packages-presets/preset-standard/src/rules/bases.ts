import type { Rule } from "@teacss/core";
import { h } from "../helpers";
import type { Theme } from "../types";

// `$name:value` — name is everything after `$` up to the first `:` (the token
// parser already split property/value, so `match[1]` is the name, `match[2]` value).
const variableDefineRE = /^\$([\w-]+):(.+)$/;

function variableDefine([, name, value]: RegExpMatchArray) {
  // Custom property, verbatim name (no namespace mapping); value runs through the
  // shared bracket / `$`-ref handler, falling back to the raw value for single tokens.
  return { [`--${name}`]: h.bracket.cssvar(value) ?? value };
}

export const bases: Rule<Theme>[] = [
  [
    "reset:html",
    {
      "box-sizing": "border-box",
      margin: 0,
      padding: 0,
      border: "0 solid",
      color: "var(--default-font-color, #111827)",
      "font-family": "var(--font-family-sans, ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji')",
      "font-size": "var(--default-font-size, 16px)",
      "font-weight": 400,
      "font-style": "normal",
      "line-height": 1.5,
      "letter-spacing": 0,
      "tab-size": 4,
      "overflow-wrap": "break-word",
      "-webkit-text-size-adjust": "100%",
      "-webkit-tap-highlight-color": "transparent",
      "-webkit-font-smoothing": "antialiased",
      "-moz-osx-font-smoothing": "grayscale",
      "font-feature-settings": "normal",
      "font-variation-settings": "normal",
    },
  ],
  ["reset:li", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", display: "block", "text-align": "unset" }],
  ["reset:ol", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", "list-style": "none" }],
  ["reset:ul", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", "list-style": "none" }],
  ["reset:menu", { "box-sizing": "border-box", margin: 0, padding: 0, border: "0 solid", "list-style": "none" }],
  [variableDefineRE, variableDefine],
];
