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

// Reset profiles are bare class names, not `property:value` utilities: `reset`
// is not a CSS property, and each profile is an opaque multi-declaration
// bundle whose output cannot be inferred from the token. Only behavior that
// existing utilities cannot express keeps a name — `reset-heading` needs the
// `font` shorthand and `reset-list` the `list-style` shorthand, while the
// control profiles need `-webkit-appearance` and `font: inherit`. Element
// deltas that are plain token combinations carry no profile: use
// `text-color:inherit decoration-line:none` for links and
// `d:block text-align:unset` for list items.
export const bases: Rule<Theme>[] = [
  // reset rules
  ["reset-heading", { font: "unset" }, RESET_META],
  ["reset-list", { "list-style": "none" }, RESET_META],
  ["reset-button", controlReset("inline-block", "inherit"), RESET_META],
  ["reset-select", controlReset("inline-block", "start"), RESET_META],
  ["reset-textarea", controlReset("block", "start", { cursor: "text", "white-space": "pre-wrap" }), RESET_META],
  ["reset-input-text", controlReset("block", "start", { cursor: "text" }), RESET_META],
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: h.bracket.cssvar(value) ?? value })],
];
