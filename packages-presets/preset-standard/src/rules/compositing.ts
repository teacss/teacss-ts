import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Compositing utilities (CSS Compositing & Blending): isolation, mix-blend-mode,
 * background-blend-mode and opacity. (Shadows / rings live in shadows.ts; mask
 * static properties and the mask gradient engine in masking.ts.)
 */
const alphaValue = (value: string) => (/^\d*\.\d+$/.test(value) ? value : h.bracket.global.percent.cssvar(value));

export const compositing: Rule<Theme>[] = [
  // ── isolation ────────────────────────────────────────────────────────────────
  ...makeStaticRules("isolation", constants.isolationValues),

  // ── mix-blend-mode ─────────────────────────────────────────────────────────
  ...makeStaticRules("mix-blend-mode", constants.mixBlendModeValues),

  // ── background-blend-mode ───────────────────────────────────────────────────
  ...makeStaticRules("bg-blend-mode", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  ...makeStaticRules("color-interpolation-filters", constants.colorInterpolationFiltersValues),
  [/^mix-blend-mode:(.+)$/, ([, s]) => ({ "mix-blend-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mix-blend-mode:[]" }],
  [/^bg-blend-mode:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],

  // ── opacity ────────────────────────────────────────────────────────────────
  // W3C `<alpha-value>` = `<number> | <percentage>`. A bare decimal (`op:0.5`) is a number; a bare integer (`op:50`) is on the 0–100 percentage scale; `[…]`/`$var`/globals pass through.
  [/^opacity:(.+)$/, ([, d]) => ({ opacity: /^\d*\.\d+$/.test(d) ? d : h.bracket.global.percent.cssvar(d) }), { autocomplete: ["opacity:<percent>"] }],
  [/^color-interpolation-filters:(.+)$/, ([, s]) => ({ "color-interpolation-filters": h.bracket.cssvar.global(s) }), { autocomplete: ["color-interpolation-filters:auto", "color-interpolation-filters:sRGB", "color-interpolation-filters:linearRGB"] }],
  [/^flood-color:(.+)$/, colorHandler("flood-color"), { autocomplete: "flood-color:$paletteColors" }],
  [/^flood-opacity:(.+)$/, ([, d]) => ({ "flood-opacity": alphaValue(d) }), { autocomplete: "flood-opacity:<percent>" }],
  [/^lighting-color:(.+)$/, colorHandler("lighting-color"), { autocomplete: "lighting-color:$paletteColors" }],
];
