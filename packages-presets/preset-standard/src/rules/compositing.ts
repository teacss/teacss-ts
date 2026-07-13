import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import { isCssNumberOrPercentageValue } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

const cssNumberRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;

function alphaValue(value: string) {
  const indirect = h.global(value) ?? h.cssvar(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssNumberOrPercentageValue(arbitrary) ? arbitrary : undefined;
  if (cssNumberRe.test(value)) return /[.e]/i.test(value) ? value : `${value}%`;
  return h.alpha(value);
}

/**
 * Compositing utilities (CSS Compositing & Blending): isolation, mix-blend-mode,
 * background-blend-mode and opacity. (Shadows / rings live in shadows.ts; mask
 * static properties live in masking.ts; generated gradients and edge masks live
 * in gradients.ts.)
 */
export const compositing: Rule<Theme>[] = [
  // ── isolation ────────────────────────────────────────────────────────────────
  ...makeStaticRules("isolation", constants.isolationValues),

  // ── mix-blend-mode ─────────────────────────────────────────────────────────
  ...makeStaticRules("mix-blend-mode", constants.mixBlendModeValues),

  // ── background-blend-mode ───────────────────────────────────────────────────
  ...makeStaticRules("bg-blend-mode", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  [/^mix-blend-mode:(.+)$/, ([, s]) => ({ "mix-blend-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mix-blend-mode:[]" }],
  [/^bg-blend-mode:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],

  // ── opacity ────────────────────────────────────────────────────────────────
  // W3C `<alpha-value>` = `<number> | <percentage>`. A bare decimal/exponent is a number; a bare integer (`opacity:50`) is on the 0–100 percentage scale; `[…]`/`$var`/globals pass through.
  [/^opacity:(.+)$/, ([, d]) => ({ opacity: alphaValue(d) }), { autocomplete: ["opacity:<percent>"] }],
];
