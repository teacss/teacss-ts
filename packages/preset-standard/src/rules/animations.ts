import type { Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Animation utilities (teasim/Master CSS "Animation" group), explicit sub-property
 * form (clearer than teasim's overloaded `animate-*`): animation shorthand/name,
 * duration, delay, timing-function, direction, fill-mode, iteration-count,
 * play-state.
 *
 * teasim's theme.animation keyframes/durations scales are not ported (keyframes
 * are user-defined); `animation:<name>` sets the name, arbitrary values supported.
 */
export const animations: Rule<Theme>[] = [
  ["animation:none", { animation: "none" }],
  [/^animation:(.+)$/, ([, v]) => ({ animation: h.bracket.cssvar(v) ?? v })],
  [/^animation-name:(.+)$/, ([, v]) => ({ "animation-name": h.bracket.cssvar(v) ?? v })],

  [/^animation-duration:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-duration": theme.duration?.[d] ?? h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-duration:$duration" }],
  [/^animation-delay:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-delay": theme.duration?.[d] ?? h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-delay:$duration" }],
  [/^animation-timing:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-timing-function": theme.timing?.[d] ?? h.bracket.cssvar(d) ?? d }), { autocomplete: "animation-timing:$timing" }],
  [/^animation-count:(.+)$/, ([, d]) => ({ "animation-iteration-count": h.bracket.cssvar(d) ?? d }), { autocomplete: "animation-count:<num>" }],

  ...makeStaticRules(false, "animation-direction", ["normal", "reverse", "alternate", "alternate-reverse", ...globalKeywords]),
  ...makeStaticRules(false, "animation-fill", ["none", "forwards", "backwards", "both", ...globalKeywords], { property: "animation-fill-mode" }),
  ...makeStaticRules(false, "animation-play", ["paused", "running", ...globalKeywords], { property: "animation-play-state" }),
];
