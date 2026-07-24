import type { Rule } from "@teacss/core";
import { h, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { makeGlobalStaticRules, resolveAlphaValue } from "../helpers";
import type { Theme } from "../types";

/**
 * Compositing utilities (CSS Compositing & Blending): isolation, mix-blend-mode,
 * background-blend-mode and opacity. (Shadows / rings live in shadows.ts; mask
 * static properties live in masking.ts; generated gradients and edge masks live
 * in gradients.ts.)
 */
export const compositing: Rule<Theme>[] = [
  // ── isolation ────────────────────────────────────────────────────────────────
  ...makeGlobalStaticRules("isolation", constants.isolationValues),

  // ── mix-blend-mode ─────────────────────────────────────────────────────────
  ...makeStaticRules("mix-blend-mode", constants.mixBlendModeValues),

  // ── background-blend-mode ───────────────────────────────────────────────────
  ...makeStaticRules("bg-blend-mode", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  makeGlobalValueRule(/^mix-blend-mode:(.+)$/, "mix-blend-mode", "mix-blend-mode:[]"),
  [/^bg-blend-mode:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],

  // ── opacity ────────────────────────────────────────────────────────────────
  // W3C `<alpha-value>` = `<number> | <percentage>`. A bare decimal/exponent is a number; a bare integer (`opacity:50`) is on the 0–100 percentage scale; `[…]`/`$var`/globals pass through.
  [/^opacity:(.+)$/, ([, d]) => ({ opacity: resolveAlphaValue(d) }), { autocomplete: ["opacity:<percent>"] }],
];
