import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Transition utilities: transition (shorthand keywords), transition-behavior,
 * duration, delay, timing-function.
 *
 * Duration/delay have no theme scale (time handler only). `timing` keeps a theme
 * scale of named easing curves; anything else (CSS keyword, bracket, cssvar) falls
 * through as-is. `transition:<kw>` maps to a property list.
 */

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
  // transition-property (full name only — no `property:` abbrev)
  [/^transition-property:(.+)$/, ([, v]) => ({ "transition-property": PROPERTY_MAP[v] ?? h.bracket.cssvar.global(v) }), { autocomplete: ["transition-property:(none|all|colors|opacity|shadow|transform)"] }],

  // duration / delay (time handler, no theme scale) — full name + abbrev
  [/^(?:transition-duration|duration):(.+)$/, ([, d]) => ({ "transition-duration": h.bracket.cssvar.global.time(d) }), { autocomplete: "duration:<time>" }],
  [/^(?:transition-delay|delay):(.+)$/, ([, d]) => ({ "transition-delay": h.bracket.cssvar.global.time(d) }), { autocomplete: "delay:<time>" }],

  // timing-function — theme easing curves → bracket/cssvar/global → whitelisted CSS keyword.
  // A bare token that is none of these is rejected (no blind pass-through). Full name + `timing:` abbrev.
  [
    /^(?:transition-timing-function|timing):(.+)$/,
    ([, d], { theme }: RuleContext<Theme>) => {
      // themed easing → reference the `--timing-<key>` var emitted by the preflight.
      const v = theme.timing?.[d] != null ? `var(--timing-${d})` : (h.bracket.cssvar.global(d) ?? ((constants.easingKeywords as readonly string[]).includes(d) ? d : undefined));
      if (v != null) return { "transition-timing-function": v };
    },
    { autocomplete: "timing:$timing" },
  ],
];
