import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, colorHandler, defineProperty, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

// ring composition: an optional offset gap (ring-offset) then the ring itself.
const RING_OFFSET_SHADOW = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";
const RING_PROPS: CSSValueInput[] = [defineProperty("--T-ring-offset-width", { syntax: "<length>", initialValue: "0px" }), defineProperty("--T-ring-offset-color", { syntax: "<color>", initialValue: "#fff" })];

/** ring / inset-ring / ring-color / ring-offset / ring-offset-color rules. */
function ring(): Rule<Theme>[] {
  const shadow = (inset: string, w: string): (CSSValueInput | CSSObject)[] => [{ "box-shadow": `${RING_OFFSET_SHADOW}, ${inset}0 0 0 calc(${w} + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor)` }, ...RING_PROPS];
  return [
    ["ring", shadow("", "1px") as never],
    [
      /^ring:(.+)$/,
      (([, d]: string[]) => {
        const w = h.bracket.cssvar.px(d);
        return w != null ? shadow("", String(w)) : undefined;
      }) as never,
      { autocomplete: ["ring:<num>"] },
    ],
    ["inset-ring", shadow("inset ", "1px") as never],
    [
      /^inset-ring:(.+)$/,
      (([, d]: string[]) => {
        const w = h.bracket.cssvar.px(d);
        return w != null ? shadow("inset ", String(w)) : undefined;
      }) as never,
    ],
    [/^ring-color:(.+)$/, colorHandler("--T-ring-color"), { autocomplete: "ring-color:$colors" }],
    [/^ring-offset:(.+)$/, (([, d]: string[]) => ({ "--T-ring-offset-width": h.bracket.cssvar.px(d) })) as never, { autocomplete: "ring-offset:<num>" }],
    [/^ring-offset-color:(.+)$/, colorHandler("--T-ring-offset-color"), { autocomplete: "ring-offset-color:$colors" }],
  ];
}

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
  // W3C `<alpha-value>` = `<number> | <percentage>`. A bare decimal (`op:0.5`) is a number; a bare integer (`op:50`) is on the 0–100 percentage scale; `[…]`/`$var`/globals pass through.
  [/^op(?:acity)?:(.+)$/, ([, d]) => ({ opacity: /^\d*\.\d+$/.test(d) ? d : h.bracket.global.percent.cssvar(d) }), { autocomplete: ["opacity:<percent>", "op:<percent>"] }],

  // ── mix-blend-mode: `mix-blend-mode:` (full) + `mix-blend:` (abbrev) ───────
  ...makeStaticRules(["mix-blend-mode", "mix-blend"], constants.mixBlendModeValues),
  [/^(?:mix-blend-mode|mix-blend):(.+)$/, ([, s]) => ({ "mix-blend-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mix-blend-mode:[]" }],

  // ── box-shadow ───────────────────────────────────────────────────────────
  ["shadow:none", { "box-shadow": "0 0 #0000" }],
  [
    /^shadow:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>): CSSObject | undefined => {
      const themed = shadowFromTheme(theme.boxShadow, d);
      if (themed != null) return { "box-shadow": themed };
      const arb = h.bracket.cssvar.global(d);
      if (arb != null) return { "box-shadow": arb };
      // otherwise treat as a shadow color
      return colorHandler("--T-shadow-color")(["", d] as unknown as RegExpMatchArray, { theme } as RuleContext<Theme>) as CSSObject;
    },
    { autocomplete: ["shadow:$boxShadow", "shadow:$colors", "shadow:none"] },
  ],
  [
    /^inset-shadow:(.+)$/,
    ([, d], { theme }: RuleContext<Theme>): CSSObject | undefined => {
      const themed = shadowFromTheme(theme.insetShadow, d);
      if (themed != null) return { "box-shadow": themed };
      const arb = h.bracket.cssvar.global(d);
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
      const arb = h.bracket.cssvar.global(d);
      if (arb != null) return { "text-shadow": arb };
    },
    { autocomplete: ["text-shadow:$textShadow"] },
  ],

  // ── ring / inset-ring / ring-offset (box-shadow composition) ───────────────
  // The ring sits outside an optional offset gap; box-shadow composes the offset
  // shadow then the ring shadow. ring-offset-* are @property vars (default 0).
  ...ring(),

  // ── mask static properties (keywords/abbrevs static; `[…]`/`$var`/globals + lengths via the dynamic fallbacks) ──
  ...makeStaticRules("mask-clip", constants.maskClipValues, { valueMap: { ...boxMap, none: "no-clip" } }),
  [/^mask-clip:(.+)$/, ([, s]) => ({ "mask-clip": h.bracket.cssvar.global(s) }), { autocomplete: "mask-clip:[]" }],
  ...makeStaticRules("mask-origin", constants.maskOriginValues, { valueMap: boxMap }),
  [/^mask-origin:(.+)$/, ([, s]) => ({ "mask-origin": h.bracket.cssvar.global(s) }), { autocomplete: "mask-origin:[]" }],
  ...makeStaticRules("mask-repeat", constants.maskRepeatValues, { valueMap: repeatMap }),
  [/^mask-repeat:(.+)$/, ([, s]) => ({ "mask-repeat": h.bracket.cssvar.global(s) }), { autocomplete: "mask-repeat:[]" }],
  ...makeStaticRules("mask-type", constants.maskTypeValues),
  [/^mask-type:(.+)$/, ([, s]) => ({ "mask-type": h.bracket.cssvar.global(s) }), { autocomplete: "mask-type:[]" }],
  ...makeStaticRules("mask-mode", constants.maskModeValues, { valueMap: { match: "match-source" } }),
  [/^mask-mode:(.+)$/, ([, s]) => ({ "mask-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mask-mode:[]" }],
  ...makeStaticRules("mask-composite", constants.maskCompositeValues),
  [/^mask-composite:(.+)$/, ([, s]) => ({ "mask-composite": h.bracket.cssvar.global(s) }), { autocomplete: "mask-composite:[]" }],
  ...makeStaticRules("mask-size", constants.maskSizeValues, { valueMap: { full: "100%" } }),
  [/^mask-size:(.+)$/, ([, s]) => ({ "mask-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-size:[]" }],
  ...makeStaticRules("mask-position", constants.backgroundPositionValues, { valueMap: placementMap }),
  [/^mask-position:(.+)$/, ([, s]) => ({ "mask-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-position:[]" }],
  // mask-image: `none | <image>`; image via `[…]`, `$var`, globals.
  ...makeStaticRules("mask-image", constants.maskImageValues),
  [/^mask-image:(.+)$/, ([, v]) => ({ "mask-image": h.bracket.cssvar.global(v) }), { autocomplete: "mask-image:[]" }],
];
