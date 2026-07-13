import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { h, makeStaticRules, resolveNonnegativeTime, resolveTime, resolveTimingFunction } from "../helpers";
import { cssNumberRe, inferNumericFunction, isCssLengthPercentageValue, splitTopLevelCommas, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

/**
 * Animation utilities. `animation:<name>` is the named-animation helper — it resolves
 * a `theme.animation` keyframes entry into the full `animation` shorthand (duration /
 * timing / count from the theme) plus any per-name extra declarations, and emits the
 * matching `@keyframes` ON DEMAND (only for names actually used). `animation:[…]` / `$var` are the
 * raw shorthand escape hatch (verbatim, no theme expansion / @keyframes — bring your own keyframes).
 * Duration/delay use the time handler; timing-function shares the `--timing-*` theme easings with
 * transitions.
 */
/** Resolve a theme animation name → its shorthand, @keyframes block, and extra declarations. */
function resolveAnimation(animation: Theme["animation"], name: string) {
  if (animation == null) return undefined;
  const body = animation.keyframes?.[name];
  if (body == null) return undefined;
  const { durations, timingFns, iterations, properties } = animation;
  // `<name> <duration> <timing> <iteration-count>`. Duration defaults to `1s` (so it actually runs); timing/iterations omitted if unset.
  const shorthand = [name, durations?.[name] ?? "1s", timingFns?.[name], iterations?.[name]].filter(Boolean).join(" ");
  return { shorthand, keyframes: body, extra: properties?.[name] as Record<string, string> | undefined };
}

/** Keep generated keyframes in the normal utility pipeline so postprocessors can inspect their body. */
function keyframesRule(name: string, body: string, symbols: RuleContext<Theme>["symbols"]): CSSValueInput {
  const trimmedBody = body.trim();
  const contents = trimmedBody.startsWith("{") && trimmedBody.endsWith("}") ? trimmedBody.slice(1, -1) : trimmedBody;
  return {
    [symbols.variants]: () => [],
    [symbols.selector]: () => `@keyframes ${name}`,
    [symbols.sort]: -1,
    [symbols.noMerge]: true,
    [symbols.noScope]: true,
    [symbols.body]: contents,
  };
}

const animationRangeNames = ["normal", "cover", "contain", "entry", "exit", "entry-crossing", "exit-crossing", "scroll"] as const;
const bareLengthPercentageRE = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:%|px|cm|mm|q|in|pc|pt|em|ex|cap|ch|ic|rem|rex|rcap|rch|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)$/i;
const animationDirectionValues = new Set(["normal", "reverse", "alternate", "alternate-reverse"]);
const animationFillValues = new Set(["none", "forwards", "backwards", "both"]);
const animationPlayValues = new Set(["paused", "running"]);
const animationCompositionValues = new Set(["replace", "add", "accumulate"]);

function resolveKeywordList(value: string, allowed: ReadonlySet<string>): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (allowed.has(value)) return value;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const items = splitTopLevelCommas(arbitrary);
  return items.length > 0 && items.every((item) => allowed.has(item)) ? arbitrary : undefined;
}

function resolveAnimationIteration(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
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

function resolveAnimationTimeline(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  const items = splitTopLevelCommas(candidate);
  const valid = items.length > 0 && items.every((item) => item === "auto" || item === "none" || /^--[-_a-zA-Z][-_a-zA-Z0-9]*$/.test(item) || /^(?:scroll|view)\(.*\)$/.test(item));
  return valid ? candidate : undefined;
}

function isCssString(value: string): boolean {
  return /^(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')$/.test(value);
}

function resolveAnimationName(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return value === "none" || h.customIdent(value) != null ? value : undefined;
  const items = splitTopLevelCommas(arbitrary);
  return items.length > 0 && items.every((item) => item === "none" || isCssString(item) || h.customIdent(item) != null) ? arbitrary : undefined;
}

function isAnimationRangeEndpoint(components: string[]): boolean {
  if (components.length === 1) return (animationRangeNames as readonly string[]).includes(components[0]) || isCssLengthPercentageValue(components[0]);
  return components.length === 2 && components[0] !== "normal" && (animationRangeNames as readonly string[]).includes(components[0]) && isCssLengthPercentageValue(components[1]);
}

function isAnimationRangeShorthandItem(value: string): boolean {
  const components = splitTopLevelWhitespace(value);
  if (components.length < 1 || components.length > 4) return false;
  if (isAnimationRangeEndpoint(components)) return true;
  return components.slice(1).some((_, index) => isAnimationRangeEndpoint(components.slice(0, index + 1)) && isAnimationRangeEndpoint(components.slice(index + 1)));
}

function resolveAnimationRange(value: string, shorthand = false): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    const items = splitTopLevelCommas(arbitrary);
    const valid = shorthand ? items.every(isAnimationRangeShorthandItem) : items.every((item) => isAnimationRangeEndpoint(splitTopLevelWhitespace(item)));
    return items.length > 0 && valid ? arbitrary : undefined;
  }
  return value === "0" || bareLengthPercentageRE.test(value) || (animationRangeNames as readonly string[]).includes(value) ? value : undefined;
}

// `animation:<name>` is the primary shorthand rule, not a fallback. Keep it before
// its longhand rules so explicit longhands are emitted later and remain effective.
const animationShorthandRule: Rule<Theme> = [
  /^animation:(.+)$/,
  ([, v], { symbols, theme }: RuleContext<Theme>): CSSValueInput[] | CSSObject | undefined => {
    if (v === "none") return { animation: "none" };
    // `[…]` / `$var` → raw shorthand, verbatim (no theme expansion, no @keyframes).
    const raw = h.bracket.cssvar(v);
    if (raw != null) return { animation: raw };
    // bare → theme keyframe name → shorthand + on-demand @keyframes.
    const resolved = resolveAnimation(theme.animation, v);
    if (!resolved) return;
    return [{ animation: resolved.shorthand, ...resolved.extra }, keyframesRule(v, resolved.keyframes, symbols)];
  },
  { autocomplete: "animation:$animation.keyframes" },
];

export const animations: Rule<Theme>[] = [
  animationShorthandRule,
  // animation:<name> — named theme animation → full shorthand (duration/timing/count from the theme)
  // + per-name extra declarations + on-demand @keyframes (emitted only for names used). `animation:none`
  // resets. `animation:[…]` / `animation:$var` are the raw shorthand escape hatch — verbatim, no theme
  // expansion or @keyframes (you supply timing & keyframes yourself) — consistent with `[…]` elsewhere.
  // Keep shorthand constituents after `animation:` in generated CSS so they
  // remain effective when authors compose a preset with explicit longhands.
  ...makeStaticRules("animation-direction", ["normal", "reverse", "alternate", "alternate-reverse", ...globalKeywords]),
  // canonical short names (drop trailing -mode/-state); property is the real CSS name.
  ...makeStaticRules("animation-fill", ["none", "forwards", "backwards", "both", ...globalKeywords], { property: "animation-fill-mode" }),
  ...makeStaticRules("animation-play", ["paused", "running", ...globalKeywords], { property: "animation-play-state" }),
  // animation-composition: `replace | add | accumulate`.
  ...makeStaticRules("animation-composition", constants.animationCompositionValues),
  [/^animation-direction:(.+)$/, ([, v]) => ({ "animation-direction": resolveKeywordList(v, animationDirectionValues) })],
  [/^animation-fill:(.+)$/, ([, v]) => ({ "animation-fill-mode": resolveKeywordList(v, animationFillValues) })],
  [/^animation-play:(.+)$/, ([, v]) => ({ "animation-play-state": resolveKeywordList(v, animationPlayValues) })],
  // keyframes:<name> — emit ONLY the `@keyframes <name>{…}` block (no animation shorthand),
  // on-demand from the theme. Pairs with `animation-name:<name>` + the timing longhands when you
  // want to control the timing yourself but still have the named keyframes generated.
  [
    /^keyframes:(.+)$/,
    ([, name], { symbols, theme }: RuleContext<Theme>): CSSValueInput | undefined => {
      const body = theme.animation?.keyframes?.[name];
      return body != null ? keyframesRule(name, body, symbols) : undefined;
    },
    { autocomplete: "keyframes:$animation.keyframes" },
  ],

  // animation-name:<value> — the longhand naming which @keyframes to play (any custom-ident; `[…]`/$var).
  [/^animation-name:(.+)$/, ([, v]) => ({ "animation-name": resolveAnimationName(v) })],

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
  [/^animation-timeline:(.+)$/, ([, s]) => ({ "animation-timeline": resolveAnimationTimeline(s) }), { autocomplete: ["animation-timeline:auto", "animation-timeline:[]"] }],
  // animation-range (+ -start / -end): `normal | <length-percentage> | <range-name> <length-percentage>?` (combos via `[…]`).
  [/^animation-range:(.+)$/, ([, s]) => ({ "animation-range": resolveAnimationRange(s, true) }), { autocomplete: "animation-range:[]" }],
  [/^animation-range-start:(.+)$/, ([, s]) => ({ "animation-range-start": resolveAnimationRange(s) }), { autocomplete: "animation-range-start:[]" }],
  [/^animation-range-end:(.+)$/, ([, s]) => ({ "animation-range-end": resolveAnimationRange(s) }), { autocomplete: "animation-range-end:[]" }],
];
