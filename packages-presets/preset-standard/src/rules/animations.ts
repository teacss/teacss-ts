import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { decodeCssIdentifier, getOwn, h, makeGlobalRules } from "@teacss/rule-helpers";
import { cssNumberRe, inferNumericFunction, isCssLengthPercentageValue, simpleCssLengthPercentageRe, splitTopLevelCommas, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { resolveKeywordList, resolveNonnegativeTime, resolveTime } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { resolveTimingFunction } from "../helpers";
import type { Theme } from "../types";

/**
 * Animation utilities. `animation:<name>` is the named-animation helper — it resolves
 * a `theme.animation` keyframes entry into the full `animation` shorthand (duration /
 * timing / count from the theme), and emits the matching `@keyframes` ON DEMAND (only
 * for names actually used). `animation:[…]` / `$var` are the
 * raw shorthand escape hatch (verbatim, no theme expansion / @keyframes — bring your own keyframes).
 * Duration/delay use the time handler; timing-function shares the `--timing-*` theme easings with
 * transitions.
 */
/** Resolve a theme animation name to its shorthand and @keyframes block. */
function resolveAnimation(animation: Theme["animation"], name: string) {
  if (animation == null || !isKeyframesName(name)) return undefined;
  const keyframes = getOwn(animation, "keyframes");
  const body = getOwn(keyframes, name);
  if (body == null) return undefined;
  const durations = getOwn(animation, "durations");
  const timingFns = getOwn(animation, "timingFns");
  const iterations = getOwn(animation, "iterations");
  // `<name> <duration> <timing> <iteration-count>`. Duration defaults to `1s` (so it actually runs); timing/iterations omitted if unset.
  const shorthand = [quoteAnimationName(name), getOwn(durations, name) ?? "1s", getOwn(timingFns, name), getOwn(iterations, name)].filter((value) => value != null && value !== "").join(" ");
  return { shorthand, keyframes: body };
}

/** Keep generated keyframes in the normal utility pipeline so postprocessors can inspect their body. */
function keyframesRule(name: string, body: string, symbols: RuleContext<Theme>["symbols"]): CSSValueInput {
  const trimmedBody = body.trim();
  const contents = trimmedBody.startsWith("{") && trimmedBody.endsWith("}") ? trimmedBody.slice(1, -1) : trimmedBody;
  return {
    [symbols.shortcutsNoMerge]: true,
    [symbols.variants]: () => [],
    [symbols.selector]: () => `@keyframes ${name}`,
    [symbols.sort]: -1,
    [symbols.noMerge]: true,
    [symbols.noScope]: true,
    [symbols.body]: contents,
  };
}

const animationRangeNames = ["normal", "cover", "contain", "entry", "exit", "entry-crossing", "exit-crossing", "scroll"] as const;
const animationTimelineAxes = new Set(["block", "inline", "x", "y"]);
const animationTimelineScrollers = new Set(["root", "nearest", "self"]);
const animationDirectionValues = new Set(["normal", "reverse", "alternate", "alternate-reverse"]);
const animationFillValues = new Set(["none", "forwards", "backwards", "both"]);
const animationPlayValues = new Set(["paused", "running"]);
const animationCompositionValues = new Set(["replace", "add", "accumulate"]);

function resolveAnimationIteration(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  const items = splitTopLevelCommas(candidate);
  const valid =
    items.length > 0 &&
    items.every((item) => {
      if (item === "infinite") return true;
      if (cssNumberRe.test(item)) return Number(item) >= 0;
      const type = inferNumericFunction(item, new Set());
      return type === "number" || type === "unknown";
    });
  return valid ? candidate : undefined;
}

function animationTimelineFunctionArguments(value: string, name: "scroll" | "view"): string[] | undefined {
  const prefix = `${name}(`;
  if (!value.startsWith(prefix) || !value.endsWith(")")) return undefined;
  return splitTopLevelWhitespace(value.slice(prefix.length, -1));
}

function isScrollTimelineFunction(value: string): boolean {
  const components = animationTimelineFunctionArguments(value, "scroll");
  if (components == null || components.length > 2) return false;
  let axisSeen = false;
  let scrollerSeen = false;
  for (const component of components) {
    if (animationTimelineAxes.has(component) && !axisSeen) axisSeen = true;
    else if (animationTimelineScrollers.has(component) && !scrollerSeen) scrollerSeen = true;
    else return false;
  }
  return true;
}

function isViewTimelineInset(components: string[]): boolean {
  return components.length <= 2 && components.every((component) => component === "auto" || isCssLengthPercentageValue(component));
}

function isViewTimelineFunction(value: string): boolean {
  const components = animationTimelineFunctionArguments(value, "view");
  if (components == null || components.length > 3) return false;
  if (isViewTimelineInset(components)) return true;
  if (animationTimelineAxes.has(components[0])) return isViewTimelineInset(components.slice(1));
  return animationTimelineAxes.has(components.at(-1) ?? "") && isViewTimelineInset(components.slice(0, -1));
}

function resolveAnimationTimeline(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary;
  const candidate = value;
  const items = splitTopLevelCommas(candidate);
  const valid = items.length > 0 && items.every((item) => item === "auto" || item === "none" || /^--[-_a-zA-Z][-_a-zA-Z0-9]*$/.test(item) || isScrollTimelineFunction(item) || isViewTimelineFunction(item));
  return valid ? candidate : undefined;
}

function isKeyframesName(value: string): boolean {
  return decodeCssIdentifier(value).toLowerCase() !== "none" && h.customIdent(value) != null;
}

function quoteAnimationName(value: string): string {
  const name = decodeCssIdentifier(value);
  // biome-ignore lint/suspicious/noControlCharactersInRegex: CSS strings must escape control characters.
  return `"${name.replace(/[\0-\x1f\x7f"\\]/g, (character) => (character === "\0" ? "�" : character === '"' || character === "\\" ? `\\${character}` : `\\${character.charCodeAt(0).toString(16)} `))}"`;
}

function resolveAnimationName(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary;
  return value === "none" || isKeyframesName(value) ? value : undefined;
}

function isAnimationRangeEndpoint(components: string[]): boolean {
  if (components.length === 1) return (animationRangeNames as readonly string[]).includes(components[0]) || isCssLengthPercentageValue(components[0]);
  return components.length === 2 && components[0] !== "normal" && (animationRangeNames as readonly string[]).includes(components[0]) && isCssLengthPercentageValue(components[1]);
}

function resolveAnimationRangeEndpoint(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    const items = splitTopLevelCommas(arbitrary);
    return items.length > 0 && items.every((item) => isAnimationRangeEndpoint(splitTopLevelWhitespace(item))) ? arbitrary : undefined;
  }
  return value === "0" || simpleCssLengthPercentageRe.test(value) || (animationRangeNames as readonly string[]).includes(value) ? value : undefined;
}

// `animation:<name>` is the primary shorthand rule, not a fallback. Keep it before
// its longhand rules so explicit longhands are emitted later and remain effective.
const animationShorthandRule: Rule<Theme> = [
  /^animation:(.+)$/,
  ([, v], { symbols, theme }: RuleContext<Theme>): CSSValueInput[] | CSSObject | undefined => {
    if (v === "none") return { animation: "none" };
    // `[…]` / `$var` / CSS-wide keyword → raw shorthand, verbatim (no theme expansion, no @keyframes).
    const raw = h.bracket.cssvar.global(v);
    if (raw != null) return { animation: raw };
    // bare → theme keyframe name → shorthand + on-demand @keyframes.
    const animation = getOwn(theme as unknown as Record<string, Theme["animation"]>, "animation");
    const resolved = resolveAnimation(animation, v);
    if (!resolved) return;
    return [{ animation: resolved.shorthand }, keyframesRule(v, resolved.keyframes, symbols)];
  },
  { autocomplete: "animation:$animation.keyframes" },
];

export const animations: Rule<Theme>[] = [
  animationShorthandRule,
  // animation:<name> — named theme animation → full shorthand (duration/timing/count from the theme)
  // + on-demand @keyframes (emitted only for names used). `animation:none`
  // resets. `animation:[…]` / `animation:$var` are the raw shorthand escape hatch — verbatim, no theme
  // expansion or @keyframes (you supply timing & keyframes yourself) — consistent with `[…]` elsewhere.
  // Keep shorthand constituents after `animation:` in generated CSS so they
  // remain effective when authors compose a preset with explicit longhands.
  ...makeGlobalRules("animation-direction", ["normal", "reverse", "alternate", "alternate-reverse"]),
  // canonical short names (drop trailing -mode/-state); property is the real CSS name.
  ...makeGlobalRules("animation-fill", ["none", "forwards", "backwards", "both"], { property: "animation-fill-mode" }),
  ...makeGlobalRules("animation-play", ["paused", "running"], { property: "animation-play-state" }),
  // animation-composition: `replace | add | accumulate`.
  ...makeGlobalRules("animation-composition", constants.animationCompositionValues),
  [/^animation-direction:(.+)$/, ([, v]) => ({ "animation-direction": resolveKeywordList(v, animationDirectionValues) })],
  [/^animation-fill:(.+)$/, ([, v]) => ({ "animation-fill-mode": resolveKeywordList(v, animationFillValues) })],
  [/^animation-play:(.+)$/, ([, v]) => ({ "animation-play-state": resolveKeywordList(v, animationPlayValues) })],
  // animation-name:<value> — references one or more already-defined @keyframes names.
  // Resource generation belongs only to named `animation:<name>` theme utilities.
  [/^animation-name:(.+)$/, ([, v]) => ({ "animation-name": resolveAnimationName(v) }), { autocomplete: ["animation-name:none", "animation-name:$animation.keyframes", "animation-name:[]"] }],

  [/^animation-duration:(.+)$/, ([, d]) => ({ "animation-duration": resolveNonnegativeTime(d, ["auto"]) }), { autocomplete: "animation-duration:<time>" }],
  [/^animation-delay:(.+)$/, ([, d]) => ({ "animation-delay": resolveTime(d) }), { autocomplete: "animation-delay:<time>" }],
  [
    /^animation-timing:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>) => {
      const v = resolveTimingFunction(d, theme);
      if (v != null) return { "animation-timing-function": v };
    },
    { autocomplete: "animation-timing:$timing" },
  ],
  // iteration-count: `<number> | infinite` (+ bracket / cssvar / global). No blind pass-through.
  [
    /^animation-iteration:(.+)$/,
    ([, d]) => {
      const v = resolveAnimationIteration(d);
      if (v != null) return { "animation-iteration-count": v };
    },
    { autocomplete: "animation-iteration:<num>" },
  ],
  [/^animation-composition:(.+)$/, ([, s]) => ({ "animation-composition": resolveKeywordList(s, animationCompositionValues) }), { autocomplete: "animation-composition:[]" }],
  // animation-timeline: `auto | none | <dashed-ident> | scroll()/view()` (functions via `[…]`).
  [/^animation-timeline:(.+)$/, ([, s]) => ({ "animation-timeline": resolveAnimationTimeline(s) }), { autocomplete: ["animation-timeline:(auto|none)", "animation-timeline:--timeline", "animation-timeline:[scroll()]", "animation-timeline:[view()]", "animation-timeline:[]"] }],
  // animation-range endpoints: `normal | <length-percentage> | <range-name> <length-percentage>?` (lists via `[…]`).
  [
    /^animation-range-start:(.+)$/,
    ([, s]) => ({ "animation-range-start": resolveAnimationRangeEndpoint(s) }),
    { autocomplete: ["animation-range-start:(normal|cover|contain|entry|exit|entry-crossing|exit-crossing|scroll)", "animation-range-start:<length>", "animation-range-start:<percentage>", "animation-range-start:[]"] },
  ],
  [/^animation-range-end:(.+)$/, ([, s]) => ({ "animation-range-end": resolveAnimationRangeEndpoint(s) }), { autocomplete: ["animation-range-end:(normal|cover|contain|entry|exit|entry-crossing|exit-crossing|scroll)", "animation-range-end:<length>", "animation-range-end:<percentage>", "animation-range-end:[]"] }],
];
