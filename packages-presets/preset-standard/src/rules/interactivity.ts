import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, hyphenToSpace, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

function resolveInterestDelay(value: string): string | number | undefined {
  return h.bracket.cssvar.global(value) ?? (value === "normal" ? value : h.time(value));
}

export const interactivity: Rule<Theme>[] = [
  // Static enum rules first; dynamic arbitrary-value fallbacks follow below.
  ...makeStaticRules("appearance", constants.appearanceValues),
  ...makeStaticRules("color-scheme", constants.colorSchemeValues, { valueMap: hyphenToSpace(["light-dark", "dark-light", "only-dark", "only-light"]) }),
  ...makeStaticRules("cursor", constants.cursorValues),
  ...makeStaticRules("field-sizing", constants.fieldSizingValues),
  ...makeStaticRules("pointer-events", constants.pointerEventsValues),
  ...makeStaticRules("resize", constants.resizeValues, { valueMap: { x: "horizontal", y: "vertical" } }),
  ...makeStaticRules("touch-action", constants.touchActionValues),
  ...makeStaticRules("user-select", constants.userSelectValues),
  // Emit the unprefixed `user-drag`; browser-specific prefixing is handled by PostCSS.
  ...makeStaticRules("user-drag", constants.userDragValues),
  ...makeStaticRules("caret-animation", constants.caretAnimationValues),
  ...makeStaticRules("interactivity", constants.interactivityValues),
  ...makeStaticRules("nav-up", constants.navValues),
  ...makeStaticRules("nav-right", constants.navValues),
  ...makeStaticRules("nav-down", constants.navValues),
  ...makeStaticRules("nav-left", constants.navValues),
  ...makeStaticRules("window-drag", constants.windowDragValues),
  ...makeStaticRules("spatial-navigation-contain", constants.spatialNavigationContainValues),
  ...makeStaticRules("spatial-navigation-action", constants.spatialNavigationActionValues),
  ...makeStaticRules("spatial-navigation-function", constants.spatialNavigationFunctionValues),
  ...makeStaticRules("dynamic-range-limit", constants.dynamicRangeLimitValues),

  // Dynamic arbitrary-value / css-var fallbacks. Static enums above win first
  // (exact rulesStaticMap match); these only run when no enum matched. A null
  // handler result (un-parseable value) is dropped by the engine.
  // `appearance:[foo]` -> appearance:foo, `appearance:$x` -> appearance:var(--x).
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
  [/^nav-(up|right|down|left):(.+)$/, ([, side, v]) => ({ [`nav-${side}`]: h.bracket.cssvar.global(v) }), { autocomplete: "nav-(up|right|down|left):[]" }],
  [/^window-drag:(.+)$/, ([, v]) => ({ "window-drag": h.bracket.cssvar.global(v) }), { autocomplete: "window-drag:[]" }],
  [/^spatial-navigation-contain:(.+)$/, ([, v]) => ({ "spatial-navigation-contain": h.bracket.cssvar.global(v) }), { autocomplete: ["spatial-navigation-contain:auto", "spatial-navigation-contain:contain"] }],
  [/^spatial-navigation-action:(.+)$/, ([, v]) => ({ "spatial-navigation-action": h.bracket.cssvar.global(v) }), { autocomplete: ["spatial-navigation-action:auto", "spatial-navigation-action:focus", "spatial-navigation-action:scroll"] }],
  [/^spatial-navigation-function:(.+)$/, ([, v]) => ({ "spatial-navigation-function": h.bracket.cssvar.global(v) }), { autocomplete: ["spatial-navigation-function:normal", "spatial-navigation-function:grid"] }],
  [/^dynamic-range-limit:(.+)$/, ([, v]) => ({ "dynamic-range-limit": h.bracket.cssvar.global(v) }), { autocomplete: ["dynamic-range-limit:standard", "dynamic-range-limit:no-limit", "dynamic-range-limit:constrained", "dynamic-range-limit:[]"] }],

  // accent-color (full + `accent:` shorthand). A color rule: reuses the shared
  // color grammar (palette `name-NN`, `[…]`, `$var`, `current`, `/NN` opacity,
  // raw passthrough). The CSS keyword `auto` passes through as a raw value.
  [/^accent-color:([^-].*)$/, colorHandler("accent-color"), { autocomplete: ["accent-color:$colors", "accent-color:auto"] }],

  // caret-color (full + `caret:` shorthand). Same color grammar as accent-color;
  // the CSS keyword `auto` passes through as a raw value.
  [/^caret-color:([^-].*)$/, colorHandler("caret-color"), { autocomplete: ["caret-color:$colors", "caret-color:auto"] }],
  // caret-shape: `auto | bar | block | underscore`.
  ...makeStaticRules("caret-shape", constants.caretShapeValues),
  [/^caret-shape:(.+)$/, ([, v]) => ({ "caret-shape": h.bracket.cssvar.global(v) }), { autocomplete: "caret-shape:[]" }],
  // print-color-adjust: `economy | exact`.
  ...makeStaticRules("print-color-adjust", constants.printColorAdjustValues),
  [/^print-color-adjust:(.+)$/, ([, v]) => ({ "print-color-adjust": h.bracket.cssvar.global(v) }), { autocomplete: "print-color-adjust:[]" }],
];
