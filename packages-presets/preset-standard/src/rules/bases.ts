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

// Resets are baseline normalization: they live in the `resets` layer (ordered
// before shortcuts) so any later layer that sets the same property wins.
const RESET_META = { layer: "resets" } as const;

export const bases: Rule<Theme>[] = [
  // reset rules
  ["reset:h1", { font: "unset" }, RESET_META],
  ["reset:h2", { font: "unset" }, RESET_META],
  ["reset:h3", { font: "unset" }, RESET_META],
  ["reset:h4", { font: "unset" }, RESET_META],
  ["reset:h5", { font: "unset" }, RESET_META],
  ["reset:h6", { font: "unset" }, RESET_META],
  ["reset:a", { color: "inherit", "text-decoration": "none" }, RESET_META],
  ["reset:button", controlReset("inline-block", "inherit"), RESET_META],
  ["reset:select", controlReset("inline-block", "start"), RESET_META],
  ["reset:textarea", controlReset("block", "start", { cursor: "text", "white-space": "pre-wrap" }), RESET_META],
  ["reset:input-text", controlReset("block", "start", { cursor: "text" }), RESET_META],
  ["reset:li", { display: "block", "text-align": "unset" }, RESET_META],
  ["reset:ol", { "list-style": "none" }, RESET_META],
  ["reset:ul", { "list-style": "none" }, RESET_META],
  ["reset:menu", { "list-style": "none" }, RESET_META],
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: h.bracket.cssvar(value) ?? value })],
];
