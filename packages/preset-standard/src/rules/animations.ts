import type { Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Animation utilities, explicit sub-property form (one property per utility, not an
 * overloaded `animate-*`): animation shorthand/name, duration, delay, timing-function,
 * direction, fill-mode, iteration-count, play-state.
 *
 * No keyframes/durations theme scales (keyframes are user-defined); `animation:<name>`
 * sets the name, arbitrary values supported.
 */
export const animations: Rule<Theme>[] = [
  ["animation:none", { animation: "none" }],
  [/^animation:(.+)$/, ([, v]) => ({ animation: h.bracket.cssvar(v) ?? v })],
  [/^animation-name:(.+)$/, ([, v]) => ({ "animation-name": h.bracket.cssvar(v) ?? v })],

  [/^animation-duration:(.+)$/, ([, d]) => ({ "animation-duration": h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-duration:<time>" }],
  [/^animation-delay:(.+)$/, ([, d]) => ({ "animation-delay": h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-delay:<time>" }],
  [
    /^(?:animation-timing-function|animation-timing):(.+)$/,
    ([, d], { theme }: RuleContext<Theme>) => {
      // themed easing → reference the `--timing-<key>` var emitted by the preflight.
      const v = theme.timing?.[d] != null ? `var(--timing-${d})` : (h.bracket.cssvar.global(d) ?? ((constants.easingKeywords as readonly string[]).includes(d) ? d : undefined));
      if (v != null) return { "animation-timing-function": v };
    },
    { autocomplete: "animation-timing:$timing" },
  ],
  [/^(?:animation-iteration-count|animation-count):(.+)$/, ([, d]) => ({ "animation-iteration-count": h.bracket.cssvar(d) ?? d }), { autocomplete: "animation-count:<num>" }],

  ...makeStaticRules("animation-direction", ["normal", "reverse", "alternate", "alternate-reverse", ...globalKeywords]),
  // full name + abbrev (primary name supplies the property)
  ...makeStaticRules(["animation-fill-mode", "animation-fill"], ["none", "forwards", "backwards", "both", ...globalKeywords]),
  ...makeStaticRules(["animation-play-state", "animation-play"], ["paused", "running", ...globalKeywords]),
];
