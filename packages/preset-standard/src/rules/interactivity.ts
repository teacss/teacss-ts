import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, hyphenToSpace, makeStaticRules } from "../helpers";
import type { Theme } from "../types";
import { colorHandler } from "./colors";

export const interactivity: Rule<Theme>[] = [
  // Static enum rules first; dynamic arbitrary-value fallbacks follow below.
  ...makeStaticRules(["appearance"], { values: constants.appearanceValues }),
  ...makeStaticRules(["color-scheme"], { values: constants.colorSchemeValues, valueMap: hyphenToSpace(["light-dark", "only-dark", "only-light"]) }),
  ...makeStaticRules(["cursor"], { values: constants.cursorValues }),
  ...makeStaticRules(["field-sizing"], { values: constants.fieldSizingValues }),
  ...makeStaticRules(["pointer-events"], { values: constants.pointerEventsValues }),
  ...makeStaticRules(["resize"], { values: constants.resizeValues, valueMap: { x: "horizontal", y: "vertical" } }),
  ...makeStaticRules(["scroll-behavior", "scroll"], { values: constants.scrollBehaviorValues }),
  ...makeStaticRules(["scroll-snap-align", "snap-align"], { values: constants.scrollSnapAlignValues }),
  ...makeStaticRules(["scroll-snap-stop", "snap-stop"], { values: constants.scrollSnapStopValues }),
  ...makeStaticRules(["touch-action"], { values: constants.touchActionValues }),
  ...makeStaticRules(["user-select"], { values: constants.userSelectValues }),
  // user-drag has no standard property — only the -webkit- prefixed one is real.
  ...makeStaticRules(["user-drag"], { property: "-webkit-user-drag", values: constants.userDragValues }),
  ...makeStaticRules(["will-change"], { values: constants.willChangeValues, valueMap: { scroll: "scroll-position" } }),
  ...makeStaticRules(["contain"], { values: constants.containValues }),

  // Dynamic arbitrary-value / css-var fallbacks. Static enums above win first
  // (exact rulesStaticMap match); these only run when no enum matched. A null
  // handler result (un-parseable value) is dropped by the engine.
  // `appearance:[foo]` -> appearance:foo, `appearance:$x` -> appearance:var(--x).
  [/^appearance:(.+)$/, ([, v]) => ({ appearance: h.bracket.cssvar(v) }), { autocomplete: "appearance:[]" }],
  [/^color-scheme:(.+)$/, ([, v]) => ({ "color-scheme": h.bracket.cssvar(v) }), { autocomplete: "color-scheme:[]" }],
  [/^cursor:(.+)$/, ([, v]) => ({ cursor: h.bracket.cssvar(v) }), { autocomplete: "cursor:[]" }],
  [/^field-sizing:(.+)$/, ([, v]) => ({ "field-sizing": h.bracket.cssvar(v) }), { autocomplete: "field-sizing:[]" }],
  [/^pointer-events:(.+)$/, ([, v]) => ({ "pointer-events": h.bracket.cssvar(v) }), { autocomplete: "pointer-events:[]" }],
  [/^resize:(.+)$/, ([, v]) => ({ resize: h.bracket.cssvar(v) }), { autocomplete: "resize:[]" }],
  [/^touch-action:(.+)$/, ([, v]) => ({ "touch-action": h.bracket.cssvar(v) }), { autocomplete: "touch-action:[]" }],
  [/^user-select:(.+)$/, ([, v]) => ({ "user-select": h.bracket.cssvar(v) }), { autocomplete: "user-select:[]" }],
  [/^user-drag:(.+)$/, ([, v]) => ({ "-webkit-user-drag": h.bracket.cssvar(v) }), { autocomplete: "user-drag:[]" }],

  // accent-color (full + `accent:` shorthand). A color rule: reuses the shared
  // color grammar (palette `name-NN`, `[…]`, `$var`, `current`, `/NN` opacity,
  // raw passthrough). The CSS keyword `auto` passes through as a raw value.
  [/^accent-color:([^-].*)$/, colorHandler("accent-color"), { autocomplete: ["accent-color:$colors", "accent-color:<color>", "accent-color:auto"] }],
  [/^accent:([^-].*)$/, colorHandler("accent-color"), { autocomplete: ["accent:$colors", "accent:<color>", "accent:auto"] }],

  // caret-color (full + `caret:` shorthand). Same color grammar as accent-color;
  // the CSS keyword `auto` passes through as a raw value.
  [/^caret-color:([^-].*)$/, colorHandler("caret-color"), { autocomplete: ["caret-color:$colors", "caret-color:<color>", "caret-color:auto"] }],
  [/^caret:([^-].*)$/, colorHandler("caret-color"), { autocomplete: ["caret:$colors", "caret:<color>", "caret:auto"] }],
];
