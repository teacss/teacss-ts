import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { h, makeStaticRules, resolveTimingFunction } from "../helpers";
import type { Theme } from "../types";

/**
 * Animation utilities. `animation:<name>` is the named-animation helper — it resolves
 * a `theme.animation` keyframes entry into the full `animation` shorthand (duration /
 * timing / count from the theme) plus any per-name extra declarations, and emits the
 * matching `@keyframes` ON DEMAND (only for names actually used). There is no raw `animation`
 * shorthand escape hatch: custom/one-off animations use the `animation-*` longhands +
 * `keyframes:<name>`. Duration/delay use the time handler; timing-function shares the
 * `--timing-*` theme easings with transitions.
 */
/** Resolve a theme animation name → its shorthand, @keyframes block, and extra declarations. */
function resolveAnimation(a: Theme["animation"], name: string) {
  const body = a?.keyframes?.[name];
  if (body == null) return undefined;
  // `<name> <duration> <timing> <iteration-count>`. Duration defaults to `1s` (so it actually runs); timing/iterations omitted if unset.
  const shorthand = [name, a?.durations?.[name] ?? "1s", a?.timingFns?.[name], a?.iterations?.[name]].filter(Boolean).join(" ");
  return { shorthand, keyframes: `@keyframes ${name}${body}`, extra: a?.properties?.[name] as Record<string, string> | undefined };
}

const THEME_NAME_RE = /^[a-z][a-z0-9-]*$/i;

export const animations: Rule<Theme>[] = [
  // animation:<name> — named theme animation(s) → full shorthand (duration/timing/count from the
  // theme) + per-name extra declarations + on-demand @keyframes (emitted only for names used).
  // `animation:none` resets; `animation:[a,b,…]` merges multiple theme animations into one comma
  // list, emitting every @keyframes. Theme keyframe names only — there is no raw-shorthand escape
  // hatch (dropped, like `background:`/`list-style:`): for custom/one-off animations use the
  // `animation-*` longhands + `keyframes:<name>`.
  [
    /^animation:(.+)$/,
    ([, v], { theme }: RuleContext<Theme>): (CSSObject | string)[] | CSSObject | undefined => {
      if (v === "none") return { animation: "none" };
      const a = theme.animation;
      // bracket list → every item must be a bare theme keyframe name; otherwise nothing (use the longhands).
      if (v[0] === "[" && v.endsWith("]")) {
        const names = v
          .slice(1, -1)
          .split(",")
          .map((s) => s.trim());
        if (names.length === 0 || !names.every((n) => THEME_NAME_RE.test(n) && a?.keyframes?.[n] != null)) return;
        const resolved = names.map((n) => resolveAnimation(a, n)!);
        const extra = Object.assign({}, ...resolved.map((r) => r.extra ?? {}));
        return [{ animation: resolved.map((r) => r.shorthand).join(","), ...extra }, ...resolved.map((r) => r.keyframes)];
      }
      const r = resolveAnimation(a, v);
      if (!r) return;
      // the trailing raw string is emitted verbatim (a sibling @keyframes block), keyed to this token.
      return [{ animation: r.shorthand, ...r.extra }, r.keyframes];
    },
    { autocomplete: "animation:$animation.keyframes" },
  ],
  // keyframes:<name> — emit ONLY the `@keyframes <name>{…}` block (no animation shorthand),
  // on-demand from the theme. Pairs with `animation-name:<name>` + the timing longhands when you
  // want to control the timing yourself but still have the named keyframes generated.
  [
    /^keyframes:(.+)$/,
    ([, name], { theme }: RuleContext<Theme>): string | undefined => {
      const body = theme.animation?.keyframes?.[name];
      return body != null ? `@keyframes ${name}${body}` : undefined;
    },
    { autocomplete: "keyframes:$animation.keyframes" },
  ],

  // animation-name:<value> — the longhand naming which @keyframes to play (any custom-ident; `[…]`/$var).
  [/^animation-name:(.+)$/, ([, v]) => ({ "animation-name": h.bracket.cssvar(v) ?? v })],

  [/^animation-duration:(.+)$/, ([, d]) => ({ "animation-duration": h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-duration:<time>" }],
  [/^animation-delay:(.+)$/, ([, d]) => ({ "animation-delay": h.bracket.cssvar.global.time(d) }), { autocomplete: "animation-delay:<time>" }],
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
      const v = h.bracket.cssvar.global(d) ?? (d === "infinite" || h.number(d) != null ? d : undefined);
      if (v != null) return { "animation-iteration-count": v };
    },
    { autocomplete: "animation-iteration:<num>" },
  ],

  ...makeStaticRules("animation-direction", ["normal", "reverse", "alternate", "alternate-reverse", ...globalKeywords]),
  // canonical short names (drop trailing -mode/-state); property is the real CSS name.
  ...makeStaticRules("animation-fill", ["none", "forwards", "backwards", "both", ...globalKeywords], { property: "animation-fill-mode" }),
  ...makeStaticRules("animation-play", ["paused", "running", ...globalKeywords], { property: "animation-play-state" }),

  // ── scroll-driven animations ─────────────────────────────────────────────────
  // animation-composition: `replace | add | accumulate`.
  ...makeStaticRules("animation-composition", constants.animationCompositionValues),
  [/^animation-composition:(.+)$/, ([, s]) => ({ "animation-composition": h.bracket.cssvar.global(s) }), { autocomplete: "animation-composition:[]" }],
  // animation-timeline: `auto | none | <dashed-ident> | scroll()/view()` (functions via `[…]`); idents pass through.
  [/^animation-timeline:(.+)$/, ([, s]) => ({ "animation-timeline": h.bracket.cssvar.global(s) ?? s }), { autocomplete: ["animation-timeline:auto", "animation-timeline:[]"] }],
  // animation-range (+ -start / -end): `normal | <length-percentage> | <range-name> <length-percentage>?` (combos via `[…]`).
  [/^animation-range:(.+)$/, ([, s]) => ({ "animation-range": h.bracket.cssvar.global(s) ?? s }), { autocomplete: "animation-range:[]" }],
  [/^animation-range-start:(.+)$/, ([, s]) => ({ "animation-range-start": h.bracket.cssvar.global(s) ?? s }), { autocomplete: "animation-range-start:[]" }],
  [/^animation-range-end:(.+)$/, ([, s]) => ({ "animation-range-end": h.bracket.cssvar.global(s) ?? s }), { autocomplete: "animation-range-end:[]" }],
];
