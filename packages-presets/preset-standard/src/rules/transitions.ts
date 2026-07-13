import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveNonnegativeTime, resolveTimingFunction } from "../helpers";
import type { Theme } from "../types";

// `transition:colors` etc → the property list it animates.
const PROPERTY_MAP: Record<string, string> = {
  none: "none",
  all: "all",
  colors: "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
  opacity: "opacity",
  shadow: "box-shadow",
  transform: "transform, translate, scale, rotate",
};
const DEFAULT_TRANSITION = "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter";

function transitionDeclarations(property: string) {
  return { "transition-property": property, "transition-timing-function": "ease", "transition-duration": "150ms" };
}

export const transitions: Rule<Theme>[] = [
  // bare `transition` → animate the common property set.
  ["transition", transitionDeclarations(DEFAULT_TRANSITION)],
  // transition-behavior
  ...makeStaticRules("transition-behavior", constants.transitionBehaviorValues),
  ...makeStaticRules("view-transition-group", constants.viewTransitionGroupValues),
  ...makeStaticRules("view-transition-scope", constants.viewTransitionScopeValues),
  [/^transition-behavior:(.+)$/, ([, v]) => ({ "transition-behavior": h.bracket.cssvar.global(v) })],
  // transition:<keyword> → property list.
  [
    /^transition:(.+)$/,
    ([, v]) => {
      const property = PROPERTY_MAP[v];
      if (property != null) return transitionDeclarations(property);
    },
    { autocomplete: ["transition:(none|all|colors|opacity|shadow|transform)"] },
  ],
  // transition-property (full name only — no `property:` abbrev)
  [/^transition-property:(.+)$/, ([, v]) => ({ "transition-property": PROPERTY_MAP[v] ?? h.bracket.cssvar.global(v) }), { autocomplete: ["transition-property:(none|all|colors|opacity|shadow|transform)"] }],

  // duration / delay (time handler, no theme scale) — full name + abbrev
  [/^transition-duration:(.+)$/, ([, d]) => ({ "transition-duration": resolveNonnegativeTime(d) }), { autocomplete: "transition-duration:<time>" }],
  [/^transition-delay:(.+)$/, ([, d]) => ({ "transition-delay": h.bracket.cssvar.global.time(d) }), { autocomplete: "transition-delay:<time>" }],

  // timing-function — theme easing curves → bracket/cssvar/global → whitelisted CSS keyword.
  // A bare token that is none of these is rejected (no blind pass-through). Full name + `timing:` abbrev.
  [
    /^transition-timing:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>) => {
      const v = resolveTimingFunction(d, theme);
      if (v != null) return { "transition-timing-function": v };
    },
    { autocomplete: "transition-timing:$timing" },
  ],
  [/^view-transition-name:(.+)$/, ([, v]) => ({ "view-transition-name": h.bracket.cssvar.none.global.customIdent(v) }), { autocomplete: ["view-transition-name:none", "view-transition-name:auto", "view-transition-name:match-element", "view-transition-name:[]"] }],
  [/^view-transition-class:(.+)$/, ([, v]) => ({ "view-transition-class": h.bracket.cssvar.none.global.customIdent(v) }), { autocomplete: ["view-transition-class:none", "view-transition-class:[]"] }],
  [/^view-transition-group:(.+)$/, ([, v]) => ({ "view-transition-group": h.bracket.cssvar.global.customIdent(v) }), { autocomplete: ["view-transition-group:normal", "view-transition-group:contain", "view-transition-group:nearest", "view-transition-group:[]"] }],
  [/^view-transition-scope:(.+)$/, ([, v]) => ({ "view-transition-scope": h.bracket.cssvar.global(v) }), { autocomplete: ["view-transition-scope:none", "view-transition-scope:all"] }],
];
