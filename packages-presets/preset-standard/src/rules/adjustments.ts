import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, hyphenToSpace, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

function resolveInterestDelay(value: string): string | number | undefined {
  return h.bracket.cssvar.global(value) ?? (value === "normal" ? value : h.time(value));
}

export const adjustments: Rule<Theme>[] = [
  // Static enum rules first; dynamic arbitrary-value fallbacks follow below.
  ...makeStaticRules("appearance", constants.appearanceValues),
  ...makeStaticRules("color-scheme", constants.colorSchemeValues, { valueMap: hyphenToSpace(["light-dark", "dark-light", "only-dark", "only-light"]) }),
  ...makeStaticRules("cursor", constants.cursorValues),
  ...makeStaticRules("field-sizing", constants.fieldSizingValues),
  ...makeStaticRules("pointer-events", constants.pointerEventsValues),
  ...makeStaticRules("resize", constants.resizeValues, { valueMap: { x: "horizontal", y: "vertical" } }),
  ...makeStaticRules("touch-action", constants.touchActionValues),
  ...makeStaticRules("user-select", constants.userSelectValues),
  ...makeStaticRules("user-drag", constants.userDragValues),
  ...makeStaticRules("caret-shape", constants.caretShapeValues),
  ...makeStaticRules("caret-animation", constants.caretAnimationValues),
  ...makeStaticRules("interactivity", constants.interactivityValues),
  ...makeStaticRules("window-drag", constants.windowDragValues),
  ...makeStaticRules("forced-color-adjust", constants.forcedColorAdjustValues),
  ...makeStaticRules("print-color-adjust", constants.printColorAdjustValues),

  // Dynamic arbitrary-value / css-var fallbacks. Static enums above win first
  [/^appearance:(.+)$/, ([, v]) => ({ appearance: h.bracket.cssvar(v) }), { autocomplete: "appearance:[]" }],
  [/^color-scheme:(.+)$/, ([, v]) => ({ "color-scheme": h.bracket.cssvar(v) }), { autocomplete: ["color-scheme:[]"] }],
  [/^cursor:(.+)$/, ([, v]) => ({ cursor: h.bracket.cssvar(v) }), { autocomplete: "cursor:[]" }],
  [/^field-sizing:(.+)$/, ([, v]) => ({ "field-sizing": h.bracket.cssvar(v) }), { autocomplete: "field-sizing:[]" }],
  [/^pointer-events:(.+)$/, ([, v]) => ({ "pointer-events": h.bracket.cssvar(v) }), { autocomplete: "pointer-events:[]" }],
  [/^resize:(.+)$/, ([, v]) => ({ resize: h.bracket.cssvar(v) }), { autocomplete: "resize:[]" }],
  [/^touch-action:(.+)$/, ([, v]) => ({ "touch-action": h.bracket.cssvar(v) }), { autocomplete: "touch-action:[]" }],
  [/^user-select:(.+)$/, ([, v]) => ({ "user-select": h.bracket.cssvar(v) }), { autocomplete: "user-select:[]" }],
  [/^user-drag:(.+)$/, ([, v]) => ({ "user-drag": h.bracket.cssvar(v) }), { autocomplete: "user-drag:[]" }],
  [/^caret-animation:(.+)$/, ([, v]) => ({ "caret-animation": h.bracket.cssvar.global(v) }), { autocomplete: "caret-animation:[]" }],
  [/^interactivity:(.+)$/, ([, v]) => ({ interactivity: h.bracket.cssvar.global(v) }), { autocomplete: "interactivity:[]" }],
  [/^interest-delay:(.+)$/, ([, v]) => ({ "interest-delay": resolveInterestDelay(v) }), { autocomplete: ["interest-delay:<ms>", "interest-delay:normal", "interest-delay:[]"] }],
  [/^interest-delay-start:(.+)$/, ([, v]) => ({ "interest-delay-start": resolveInterestDelay(v) }), { autocomplete: ["interest-delay-start:<ms>", "interest-delay-start:normal"] }],
  [/^interest-delay-end:(.+)$/, ([, v]) => ({ "interest-delay-end": resolveInterestDelay(v) }), { autocomplete: ["interest-delay-end:<ms>", "interest-delay-end:normal"] }],
  [/^window-drag:(.+)$/, ([, v]) => ({ "window-drag": h.bracket.cssvar.global(v) }), { autocomplete: "window-drag:[]" }],
  [/^accent-color:([^-].*)$/, colorHandler("accent-color"), { autocomplete: ["accent-color:$paletteColors", "accent-color:auto"] }],
  [/^caret-color:([^-].*)$/, colorHandler("caret-color"), { autocomplete: ["caret-color:$paletteColors", "caret-color:auto"] }],
  [/^caret-shape:(.+)$/, ([, v]) => ({ "caret-shape": h.bracket.cssvar.global(v) }), { autocomplete: "caret-shape:[]" }],
  [/^print-color-adjust:(.+)$/, ([, v]) => ({ "print-color-adjust": h.bracket.cssvar.global(v) }), { autocomplete: "print-color-adjust:[]" }],
];
