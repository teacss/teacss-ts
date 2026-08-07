import type { CSSObject } from "@teacss/core";
import type { CustomShortcut } from "../types";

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

// Checkboxes and radios are void elements: they render no text, so the
// typography half of `controlReset` would emit nothing but noise. The radius
// keeps the shape the native appearance encoded — square for a checkbox,
// round for a radio — which is also what makes the two profiles differ.
function boxControlReset(borderRadius: 0 | "50%"): CSSObject {
  return {
    "-webkit-appearance": "none",
    appearance: "none",
    display: "inline-block",
    "border-radius": borderRadius,
    background: "none",
    color: "inherit",
  };
}

// Resets are baseline normalization: they live in the `resets` layer (ordered
// before the shortcuts layer) so any later layer that sets the same property
// wins.
const RESET_META = { layer: "resets" } as const;

// Reset profiles are bare-name shortcuts, not `property:value` utilities:
// `reset` is not a CSS property, and each profile is an opaque
// multi-declaration bundle whose output cannot be inferred from the token.
//
// They expand to declarations rather than to a token list because no token
// spells `-webkit-appearance`, `font: inherit`, `font: unset`, or the
// `list-style` shorthand — a token expansion would silently change the emitted
// CSS. Only behavior that existing utilities cannot express keeps a name;
// element deltas that are plain token combinations carry no profile: use
// `text-color:inherit decoration-line:none` for links and
// `d:block text-align:unset` for list items.
//
// `reset-input` covers text-like inputs. Checkboxes and radios have their own
// profiles because their reset is a different, smaller bundle — not because
// the same declarations were given two names.
export const resetShortcuts: CustomShortcut[] = [
  ["reset-heading", [{ font: "unset" }], RESET_META],
  ["reset-list", [{ "list-style": "none" }], RESET_META],
  ["reset-button", [controlReset("inline-block", "inherit")], RESET_META],
  ["reset-select", [controlReset("inline-block", "start")], RESET_META],
  ["reset-textarea", [controlReset("block", "start", { cursor: "text", "white-space": "pre-wrap" })], RESET_META],
  ["reset-input", [controlReset("block", "start", { cursor: "text" })], RESET_META],
  ["reset-checkbox", [boxControlReset(0)], RESET_META],
  ["reset-radio", [boxControlReset("50%")], RESET_META],
];
