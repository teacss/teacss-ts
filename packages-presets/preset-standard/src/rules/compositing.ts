import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Compositing utilities (CSS Compositing & Blending): isolation, mix-blend-mode,
 * background-blend-mode and opacity. (Shadows / rings live in shadows.ts; mask
 * static properties and the mask gradient engine in masking.ts.)
 */
export const compositing: Rule<Theme>[] = [
  // ── isolation ────────────────────────────────────────────────────────────────
  ...makeStaticRules("isolation", constants.isolationValues),

  // ── mix-blend-mode: `mix-blend:` (规范短名,丢尾部 -mode) ───────
  ...makeStaticRules("mix-blend", constants.mixBlendModeValues, { property: "mix-blend-mode" }),
  [/^mix-blend:(.+)$/, ([, s]) => ({ "mix-blend-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mix-blend:[]" }],

  // ── background-blend-mode: `bg-blend:` ───────────────────────────────────────
  ...makeStaticRules("bg-blend", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  [/^bg-blend:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],

  // ── opacity ────────────────────────────────────────────────────────────────
  // W3C `<alpha-value>` = `<number> | <percentage>`. A bare decimal (`op:0.5`) is a number; a bare integer (`op:50`) is on the 0–100 percentage scale; `[…]`/`$var`/globals pass through.
  [/^opacity:(.+)$/, ([, d]) => ({ opacity: /^\d*\.\d+$/.test(d) ? d : h.bracket.global.percent.cssvar(d) }), { autocomplete: ["opacity:<percent>"] }],
];
