import type { Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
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

  [/^animation-duration:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-duration": theme.duration?.[d] ?? h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-duration:$duration" }],
  [/^animation-delay:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-delay": theme.duration?.[d] ?? h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-delay:$duration" }],
  [/^(?:animation-timing-function|animation-timing):(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-timing-function": theme.timing?.[d] ?? h.bracket.cssvar(d) ?? d }), { autocomplete: "animation-timing:$timing" }],
  [/^(?:animation-iteration-count|animation-count):(.+)$/, ([, d]) => ({ "animation-iteration-count": h.bracket.cssvar(d) ?? d }), { autocomplete: "animation-count:<num>" }],

  ...makeStaticRules("animation-direction", ["normal", "reverse", "alternate", "alternate-reverse", ...globalKeywords]),
  // full name + abbrev (primary name supplies the property)
  ...makeStaticRules(["animation-fill-mode", "animation-fill"], ["none", "forwards", "backwards", "both", ...globalKeywords]),
  ...makeStaticRules(["animation-play-state", "animation-play"], ["paused", "running", ...globalKeywords]),
];
