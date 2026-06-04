import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Transition utilities: transition (shorthand keywords), transition-behavior,
 * duration, delay, timing-function.
 *
 * No property/duration/timing theme scales; values resolve via the value handler
 * (time / bracket / cssvar) plus a property keyword map.
 */

// `transition:colors` etc → the property list it animates.
const PROPERTY_MAP: Record<string, string> = {
  none: "none",
  all: "all",
  colors: "color, background-color, border-color, text-decoration-color, fill, stroke",
  opacity: "opacity",
  shadow: "box-shadow",
  transform: "transform, translate, scale, rotate",
};
const DEFAULT_TRANSITION = "color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter";

export const transitions: Rule<Theme>[] = [
  // bare `transition` → animate the common property set.
  ["transition", { "transition-property": DEFAULT_TRANSITION, "transition-timing-function": "ease", "transition-duration": "150ms" }],
  // transition:<keyword> → property list.
  [
    /^transition:(.+)$/,
    ([, v]) => {
      const p = PROPERTY_MAP[v] ?? h.bracket.cssvar.global(v);
      if (p != null) return { "transition-property": p, "transition-timing-function": "ease", "transition-duration": "150ms" };
    },
    { autocomplete: ["transition:(none|all|colors|opacity|shadow|transform)"] },
  ],
  // transition-behavior
  ...makeStaticRules("transition-behavior", constants.transitionBehaviorValues, { valueMap: { discrete: "allow-discrete" } }),
  // transition-property (full name + `property:` abbrev)
  [/^(?:transition-property|property):(.+)$/, ([, v]) => ({ "transition-property": PROPERTY_MAP[v] ?? h.bracket.cssvar.global(v) }), { autocomplete: ["transition-property:(none|all|colors|opacity|shadow|transform)"] }],

  // duration / delay (theme scale → time handler) — full name + abbrev
  [/^(?:transition-duration|duration):(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "transition-duration": theme.duration?.[d] ?? h.bracket.cssvar.global.time(d) }), { autocomplete: "duration:$duration" }],
  [/^(?:transition-delay|delay):(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "transition-delay": theme.duration?.[d] ?? h.bracket.cssvar.global.time(d) }), { autocomplete: "delay:$duration" }],

  // timing-function (theme easing curves → keyword → arbitrary) — full name + `timing:` abbrev
  [/^(?:transition-timing-function|timing):(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "transition-timing-function": theme.timing?.[d] ?? h.bracket.cssvar(d) ?? d }), { autocomplete: "timing:$timing" }],
];
