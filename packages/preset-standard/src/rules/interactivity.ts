import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, hyphenToSpace, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

export const interactivity: Rule<Theme>[] = [
  // Static enum rules first; dynamic arbitrary-value fallbacks follow below.
  ...makeStaticRules("appearance", constants.appearanceValues),
  ...makeStaticRules(["color-scheme", "scheme"], constants.colorSchemeValues, { valueMap: hyphenToSpace(["light-dark", "dark-light", "only-dark", "only-light"]) }),
  ...makeStaticRules("cursor", constants.cursorValues),
  ...makeStaticRules("field-sizing", constants.fieldSizingValues),
  ...makeStaticRules("pointer-events", constants.pointerEventsValues),
  ...makeStaticRules("resize", constants.resizeValues, { valueMap: { x: "horizontal", y: "vertical" } }),
  ...makeStaticRules("touch-action", constants.touchActionValues),
  ...makeStaticRules("user-select", constants.userSelectValues),
  // Emit the unprefixed `user-drag`; browser-specific prefixing is handled by PostCSS.
  ...makeStaticRules("user-drag", constants.userDragValues),

  // Dynamic arbitrary-value / css-var fallbacks. Static enums above win first
  // (exact rulesStaticMap match); these only run when no enum matched. A null
  // handler result (un-parseable value) is dropped by the engine.
  // `appearance:[foo]` -> appearance:foo, `appearance:$x` -> appearance:var(--x).
  [/^appearance:(.+)$/, ([, v]) => ({ appearance: h.bracket.cssvar(v) }), { autocomplete: "appearance:[]" }],
  [/^(?:color-scheme|scheme):(.+)$/, ([, v]) => ({ "color-scheme": h.bracket.cssvar(v) }), { autocomplete: ["color-scheme:[]", "scheme:[]"] }],
  [/^cursor:(.+)$/, ([, v]) => ({ cursor: h.bracket.cssvar(v) }), { autocomplete: "cursor:[]" }],
  [/^field-sizing:(.+)$/, ([, v]) => ({ "field-sizing": h.bracket.cssvar(v) }), { autocomplete: "field-sizing:[]" }],
  [/^pointer-events:(.+)$/, ([, v]) => ({ "pointer-events": h.bracket.cssvar(v) }), { autocomplete: "pointer-events:[]" }],
  [/^resize:(.+)$/, ([, v]) => ({ resize: h.bracket.cssvar(v) }), { autocomplete: "resize:[]" }],
  [/^touch-action:(.+)$/, ([, v]) => ({ "touch-action": h.bracket.cssvar(v) }), { autocomplete: "touch-action:[]" }],
  [/^user-select:(.+)$/, ([, v]) => ({ "user-select": h.bracket.cssvar(v) }), { autocomplete: "user-select:[]" }],
  [/^user-drag:(.+)$/, ([, v]) => ({ "user-drag": h.bracket.cssvar(v) }), { autocomplete: "user-drag:[]" }],

  // accent-color (full + `accent:` shorthand). A color rule: reuses the shared
  // color grammar (palette `name-NN`, `[…]`, `$var`, `current`, `/NN` opacity,
  // raw passthrough). The CSS keyword `auto` passes through as a raw value.
  [/^(?:accent-color|accent):([^-].*)$/, colorHandler("accent-color"), { autocomplete: ["(accent-color|accent):$colors", "(accent-color|accent):auto"] }],

  // caret-color (full + `caret:` shorthand). Same color grammar as accent-color;
  // the CSS keyword `auto` passes through as a raw value.
  [/^(?:caret-color|caret):([^-].*)$/, colorHandler("caret-color"), { autocomplete: ["(caret-color|caret):$colors", "(caret-color|caret):auto"] }],
  // caret-shape: `auto | bar | block | underscore`.
  ...makeStaticRules("caret-shape", constants.caretShapeValues),
  [/^caret-shape:(.+)$/, ([, v]) => ({ "caret-shape": h.bracket.cssvar.global(v) }), { autocomplete: "caret-shape:[]" }],
  // print-color-adjust: `economy | exact`.
  ...makeStaticRules("print-color-adjust", constants.printColorAdjustValues),
  [/^print-color-adjust:(.+)$/, ([, v]) => ({ "print-color-adjust": h.bracket.cssvar.global(v) }), { autocomplete: "print-color-adjust:[]" }],
];
