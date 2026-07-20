import type { Rule } from "@teacss/core";
import { h } from "../helpers";
import type { Theme } from "../types";

export const bases: Rule<Theme>[] = [
  // reset rules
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
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: h.bracket.cssvar(value) ?? value })],
];
