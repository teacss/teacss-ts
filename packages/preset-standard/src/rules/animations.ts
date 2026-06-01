import type { Rule, RuleContext } from "@teacss/core";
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
  [/^animation:(.+)$/, ([, v]) => ({ animation: h.bracket.cssvar(v) ?? v }), { autocomplete: "animation:<name>" }],
  [/^animation-name:(.+)$/, ([, v]) => ({ "animation-name": h.bracket.cssvar(v) ?? v }), { autocomplete: "animation-name:<name>" }],

  [/^animation-duration:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-duration": theme.duration?.[d] ?? h.bracket.cssvar.time(d) }), { autocomplete: "animation-duration:<time>" }],
  [/^animation-delay:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-delay": theme.duration?.[d] ?? h.bracket.cssvar.time(d) }), { autocomplete: "animation-delay:<time>" }],
  [/^animation-timing:(.+)$/, ([, d], { theme }: RuleContext<Theme>) => ({ "animation-timing-function": theme.timing?.[d] ?? h.bracket.cssvar(d) ?? d }), { autocomplete: "animation-timing:<timing>" }],
  [/^animation-count:(.+)$/, ([, d]) => ({ "animation-iteration-count": h.bracket.cssvar(d) ?? d }), { autocomplete: "animation-count:<num>" }],

  ...makeStaticRules(["animation-direction"], { property: "animation-direction", values: ["normal", "reverse", "alternate", "alternate-reverse"] }),
  ...makeStaticRules(["animation-fill"], { property: "animation-fill-mode", values: ["none", "forwards", "backwards", "both"] }),
  ...makeStaticRules(["animation-play"], { property: "animation-play-state", values: ["paused", "running"] }),
];
