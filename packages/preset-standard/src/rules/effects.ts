import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, colorHandler, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Effects utilities (teasim/Master CSS "Effect" group): opacity, mix-blend-mode,
 * box-shadow / text-shadow (themed scale + arbitrary + color), ring / inset-ring,
 * and mask-* static properties.
 *
 * Shadow scales come from theme.boxShadow/insetShadow/textShadow (lists of layers
 * joined with `,`). The shadow color uses colorHandler; ring composes a box-shadow.
 * The mask gradient image engine (mask-linear/radial/conic-from/to) is a separate
 * follow-up (parallels the background gradient engine).
 */
function shadowFromTheme(scale: Record<string, string[]> | undefined, key: string): string | undefined {
  const layers = scale?.[key];
  return layers ? layers.join(",") : undefined;
}

export const effects: Rule<Theme>[] = [
  // ── opacity ────────────────────────────────────────────────────────────────
  [/^op(?:acity)?:(.+)$/, ([, d]) => ({ opacity: h.bracket.percent.cssvar(d) }), { autocomplete: ["opacity:<percent>", "op:<percent>"] }],

  // ── mix-blend-mode ───────────────────────────────────────────────────────
  ...makeStaticRules(["mix-blend"], { property: "mix-blend-mode", values: constants.mixBlendModeValues }),
  [/^mix-blend:(.+)$/, ([, s]) => ({ "mix-blend-mode": h.bracket.cssvar(s) })],

  // ── box-shadow ───────────────────────────────────────────────────────────
  ["shadow:none", { "box-shadow": "0 0 #0000" }],
  [
    /^shadow:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>): CSSObject | undefined => {
      const themed = shadowFromTheme(theme.boxShadow, d);
      if (themed != null) return { "box-shadow": themed };
      const arb = h.bracket.cssvar(d);
      if (arb != null) return { "box-shadow": arb };
      // otherwise treat as a shadow color
      return colorHandler("--T-shadow-color")([, d] as unknown as RegExpMatchArray, { theme } as RuleContext<Theme>) as CSSObject;
    },
    { autocomplete: ["shadow:$boxShadow", "shadow:$colors", "shadow:none"] },
  ],
  [
    /^inset-shadow:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>): CSSObject | undefined => {
      const themed = shadowFromTheme(theme.insetShadow, d);
      if (themed != null) return { "box-shadow": themed };
      const arb = h.bracket.cssvar(d);
      if (arb != null) return { "box-shadow": arb };
    },
    { autocomplete: ["inset-shadow:$insetShadow"] },
  ],

  // ── text-shadow ──────────────────────────────────────────────────────────
  ["text-shadow:none", { "text-shadow": "0 0 #0000" }],
  [
    /^text-shadow:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>): CSSObject | undefined => {
      const themed = shadowFromTheme(theme.textShadow, d);
      if (themed != null) return { "text-shadow": themed };
      const arb = h.bracket.cssvar(d);
      if (arb != null) return { "text-shadow": arb };
    },
    { autocomplete: ["text-shadow:$textShadow"] },
  ],

  // ── ring / inset-ring (box-shadow composition) ─────────────────────────────
  ["ring", { "box-shadow": "0 0 0 1px var(--T-ring-color, currentColor)" }],
  [/^ring:(.+)$/, ([, d]) => {
    const w = h.bracket.cssvar.px(d);
    return w != null ? { "box-shadow": `0 0 0 ${w} var(--T-ring-color, currentColor)` } : undefined;
  }, { autocomplete: ["ring:<num>"] }],
  [/^ring-color:(.+)$/, colorHandler("--T-ring-color"), { autocomplete: "ring-color:$colors" }],
  ["inset-ring", { "box-shadow": "inset 0 0 0 1px var(--T-ring-color, currentColor)" }],
  [/^inset-ring:(.+)$/, ([, d]) => {
    const w = h.bracket.cssvar.px(d);
    return w != null ? { "box-shadow": `inset 0 0 0 ${w} var(--T-ring-color, currentColor)` } : undefined;
  }],

  // ── mask static properties ─────────────────────────────────────────────────
  ...makeStaticRules(["mask-clip"], { property: "mask-clip", values: constants.maskClipValues, valueMap: { ...boxMap, none: "no-clip" } }),
  ...makeStaticRules(["mask-origin"], { property: "mask-origin", values: constants.maskOriginValues, valueMap: boxMap }),
  ...makeStaticRules(["mask-repeat"], { property: "mask-repeat", values: constants.maskRepeatValues, valueMap: repeatMap }),
  ...makeStaticRules(["mask-type"], { property: "mask-type", values: constants.maskTypeValues }),
  ...makeStaticRules(["mask-mode"], { property: "mask-mode", values: constants.maskModeValues, valueMap: { match: "match-source" } }),
  ...makeStaticRules(["mask-size"], { property: "mask-size", values: constants.maskSizeValues, valueMap: { full: "100%" } }),
  ...makeStaticRules(["mask-position"], { property: "mask-position", values: constants.backgroundPositionValues, valueMap: placementMap }),
  ...makeStaticRules(["mask-composite"], { property: "mask-composite", values: constants.maskCompositeValues }),
  [/^mask-image:(.+)$/, ([, v]) => ({ "mask-image": h.bracket.global.cssvar(v) }), { autocomplete: "mask-image:[]" }],
  [/^mask-position:(.+)$/, ([, s]) => ({ "mask-position": h.bracket.global.cssvar(s) })],
  [/^mask-size:(.+)$/, ([, s]) => ({ "mask-size": h.bracket.global.cssvar(s) })],
];
