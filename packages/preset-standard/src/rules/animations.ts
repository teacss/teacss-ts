import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Animation utilities. `animate:<name>` is the named-animation helper — it resolves
 * a `theme.animation` keyframes entry into the full `animation` shorthand (duration /
 * timing / count from the theme) plus any per-name extra declarations, and emits the
 * matching `@keyframes` ON DEMAND (only for names actually used). `animation:` / `animation-name:`
 * are the raw escape hatches (any custom-ident). Duration/delay use the time handler;
 * timing-function shares the `--timing-*` theme easings with transitions.
 */
/** Resolve a theme animation name → its shorthand, @keyframes block, and extra declarations. */
function resolveAnimation(a: Theme["animation"], name: string) {
  const body = a?.keyframes?.[name];
  if (body == null) return undefined;
  // `<name> <duration> <timing> <count>`. Duration defaults to `1s` (so it actually runs); timing/count omitted if unset.
  const shorthand = [name, a?.durations?.[name] ?? "1s", a?.timingFns?.[name], a?.counts?.[name]].filter(Boolean).join(" ");
  return { shorthand, keyframes: `@keyframes ${name}${body}`, extra: a?.properties?.[name] as Record<string, string> | undefined };
}

const THEME_NAME_RE = /^[a-z][a-z0-9-]*$/i;

export const animations: Rule<Theme>[] = [
  // animate:<name> — single named theme animation → shorthand + extra props + on-demand @keyframes.
  [
    /^animate:(.+)$/,
    ([, name], { theme }: RuleContext<Theme>): (CSSObject | string)[] | CSSObject | undefined => {
      if (name === "none") return { animation: "none" };
      const r = resolveAnimation(theme.animation, name);
      if (!r) return;
      // the trailing raw string is emitted verbatim (a sibling @keyframes block), keyed to this token.
      return [{ animation: r.shorthand, ...r.extra }, r.keyframes];
    },
    { autocomplete: "animate:$animation.keyframes" },
  ],
  // keyframes:<name> — emit ONLY the `@keyframes <name>{…}` block (no animation shorthand),
  // on-demand from the theme. Pairs with a custom `animation:[…]` shorthand when you want to
  // control the timing yourself but still have the named keyframes generated.
  [
    /^keyframes:(.+)$/,
    ([, name], { theme }: RuleContext<Theme>): string | undefined => {
      const body = theme.animation?.keyframes?.[name];
      return body != null ? `@keyframes ${name}${body}` : undefined;
    },
    { autocomplete: "keyframes:$animation.keyframes" },
  ],

  ["animation:none", { animation: "none" }],
  // animation:<value> — raw shorthand escape hatch. Special case: `animation:[a,b,…]` where every
  // comma item is a bare theme keyframe name expands each via the theme (duration/timing/count) and
  // emits each @keyframes on-demand, merged into one comma list. Any other value (raw shorthand,
  // cubic-bezier commas, $var, …) passes through verbatim.
  [
    /^animation:(.+)$/,
    ([, v], { theme }: RuleContext<Theme>): (CSSObject | string)[] | CSSObject => {
      if (v[0] === "[" && v.endsWith("]")) {
        const names = v.slice(1, -1).split(",").map((s) => s.trim());
        const a = theme.animation;
        if (names.length > 0 && names.every((n) => THEME_NAME_RE.test(n) && a?.keyframes?.[n] != null)) {
          const resolved = names.map((n) => resolveAnimation(a, n)!);
          const extra = Object.assign({}, ...resolved.map((r) => r.extra ?? {}));
          return [{ animation: resolved.map((r) => r.shorthand).join(","), ...extra }, ...resolved.map((r) => r.keyframes)];
        }
      }
      return { animation: h.bracket.cssvar(v) ?? v };
    },
  ],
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
  // iteration-count: `<number> | infinite` (+ bracket / cssvar / global). No blind pass-through.
  [
    /^(?:animation-iteration-count|animation-count):(.+)$/,
    ([, d]) => {
      const v = h.bracket.cssvar.global(d) ?? (d === "infinite" || h.number(d) != null ? d : undefined);
      if (v != null) return { "animation-iteration-count": v };
    },
    { autocomplete: "animation-count:<num>" },
  ],

  ...makeStaticRules("animation-direction", ["normal", "reverse", "alternate", "alternate-reverse", ...globalKeywords]),
  // full name + abbrev (primary name supplies the property)
  ...makeStaticRules(["animation-fill-mode", "animation-fill"], ["none", "forwards", "backwards", "both", ...globalKeywords]),
  ...makeStaticRules(["animation-play-state", "animation-play"], ["paused", "running", ...globalKeywords]),
];
