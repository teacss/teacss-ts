import type { CSSObject, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, defineProperty, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

// Composed box-shadow: shadow / inset-shadow / ring / inset-ring each write their own
// layer var, so they stack into one box-shadow instead of overwriting it.
const BOX_SHADOW = "var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000)";
const GLOBAL_RE = /^(inherit|initial|unset|revert|revert-layer)$/;

// Color vars registered as @property with `inherits: false` (defineProperty's default) and NO
// initial-value (universal syntax), so they stay guaranteed-invalid until set — the layers' inline
// fallbacks still apply — but a parent's shadow/ring color no longer bleeds into descendants.
const SHADOW_COLOR_PROP = defineProperty("--T-shadow-color");

// ring composition: an optional offset gap (ring-offset) then the ring itself.
const RING_OFFSET_SHADOW = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";
const RING_PROPS: CSSValueInput[] = [defineProperty("--T-ring-color"), defineProperty("--T-ring-offset-width", { syntax: "<length>", initialValue: "0px" }), defineProperty("--T-ring-offset-color", { syntax: "<color>", initialValue: "#fff" })];

/** ring / inset-ring / ring-color / ring-offset / ring-offset-color rules — each ring writes a layer var into the composed box-shadow. */
function ring(): Rule<Theme>[] {
  const set = (layerVar: string, inset: string, w: string): (CSSValueInput | CSSObject)[] => [
    { [layerVar]: `${RING_OFFSET_SHADOW}, ${inset}0 0 0 calc(${w} + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor)`, "box-shadow": BOX_SHADOW },
    ...RING_PROPS,
  ];
  const width = (layerVar: string, inset: string) => (([, d]: string[]) => {
    const w = h.bracket.cssvar.px(d);
    return w != null ? set(layerVar, inset, String(w)) : undefined;
  }) as never;
  return [
    ["ring", set("--T-ring-shadow", "", "1px") as never],
    [/^ring:(.+)$/, width("--T-ring-shadow", ""), { autocomplete: ["ring:<num>"] }],
    ["inset-ring", set("--T-inset-ring-shadow", "inset ", "1px") as never],
    [/^inset-ring:(.+)$/, width("--T-inset-ring-shadow", "inset ")],
    [/^ring-color:(.+)$/, colorHandler("--T-ring-color"), { autocomplete: "ring-color:$colors" }],
    [/^ring-offset:(.+)$/, (([, d]: string[]) => ({ "--T-ring-offset-width": h.bracket.cssvar.px(d) })) as never, { autocomplete: "ring-offset:<num>" }],
    [/^ring-offset-color:(.+)$/, colorHandler("--T-ring-offset-color"), { autocomplete: "ring-offset-color:$colors" }],
  ];
}

/**
 * Effects utilities: opacity, mix-blend-mode, box-shadow / inset-shadow / text-shadow
 * (themed scale + arbitrary + color), and ring / inset-ring.
 *
 * box-shadow / inset-shadow / ring / inset-ring each write an independent layer var
 * (--T-shadow / --T-inset-shadow / --T-ring-shadow / --T-inset-ring-shadow) composed into
 * one box-shadow, so they stack. A themed key references its emitted theme var
 * (`shadow:1x` → var(--shadow-1x)); scales come from theme.shadow / inset-shadow / text-shadow.
 */
function shadowRule(scaleKey: "shadow" | "inset-shadow" | "text-shadow", prop: string, layerVar: string | null, withColor: boolean) {
  return ([, d]: string[], { theme }: RuleContext<Theme>): CSSObject | (CSSObject | CSSValueInput)[] | undefined => {
    const themed = (theme[scaleKey] as Record<string, string[]> | undefined)?.[d] ? `var(--${scaleKey}-${d})` : undefined;
    let css: CSSObject | undefined;
    if (themed != null) css = layerVar ? { [layerVar]: themed, "box-shadow": BOX_SHADOW } : { [prop]: themed };
    // a CSS-wide keyword applies to the property itself, not through a layer var (var() can't carry `inherit` etc.)
    else if (GLOBAL_RE.test(d)) css = { [prop]: d };
    else {
      const arb = h.bracket.cssvar(d);
      if (arb != null) css = layerVar ? { [layerVar]: arb, "box-shadow": BOX_SHADOW } : { [prop]: arb };
      else if (withColor) css = colorHandler("--T-shadow-color")(["", d] as unknown as RegExpMatchArray, { theme } as RuleContext<Theme>) as CSSObject;
    }
    if (css == null) return undefined;
    // `shadow:` references --T-shadow-color in its layers — register it (inherits: false) so it doesn't bleed to children.
    return withColor ? [css, SHADOW_COLOR_PROP] : css;
  };
}

export const effects: Rule<Theme>[] = [
  // ── opacity ────────────────────────────────────────────────────────────────
  // W3C `<alpha-value>` = `<number> | <percentage>`. A bare decimal (`op:0.5`) is a number; a bare integer (`op:50`) is on the 0–100 percentage scale; `[…]`/`$var`/globals pass through.
  [/^op(?:acity)?:(.+)$/, ([, d]) => ({ opacity: /^\d*\.\d+$/.test(d) ? d : h.bracket.global.percent.cssvar(d) }), { autocomplete: ["opacity:<percent>", "op:<percent>"] }],

  // ── mix-blend-mode: `mix-blend-mode:` (full) + `mix-blend:` (abbrev) ───────
  ...makeStaticRules(["mix-blend-mode", "mix-blend"], constants.mixBlendModeValues),
  [/^(?:mix-blend-mode|mix-blend):(.+)$/, ([, s]) => ({ "mix-blend-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mix-blend-mode:[]" }],

  // ── box-shadow / inset-shadow (independent layer vars, composed) ───────────
  [/^shadow:(.+)$/, shadowRule("shadow", "box-shadow", "--T-shadow", true), { autocomplete: ["shadow:$shadow", "shadow:$colors", "shadow:none"] }],
  [/^inset-shadow:(.+)$/, shadowRule("inset-shadow", "box-shadow", "--T-inset-shadow", false), { autocomplete: ["inset-shadow:$inset-shadow"] }],

  // ── text-shadow (own property, not composed) ───────────────────────────────
  [/^text-shadow:(.+)$/, shadowRule("text-shadow", "text-shadow", null, false), { autocomplete: ["text-shadow:$text-shadow"] }],

  // ── ring / inset-ring / ring-offset (box-shadow composition) ───────────────
  // The ring sits outside an optional offset gap; box-shadow composes the offset
  // shadow then the ring shadow. ring-offset-* are @property vars (default 0).
  ...ring(),
];
