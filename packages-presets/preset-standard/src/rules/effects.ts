import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Effects utilities: opacity and mix-blend-mode. (Shadows / rings live in shadow.ts;
 * mask static properties in masks.ts; mask gradients in mask-gradients.ts.)
 */
export const effects: Rule<Theme>[] = [
  // ── opacity ────────────────────────────────────────────────────────────────
  // W3C `<alpha-value>` = `<number> | <percentage>`. A bare decimal (`op:0.5`) is a number; a bare integer (`op:50`) is on the 0–100 percentage scale; `[…]`/`$var`/globals pass through.
  [/^op(?:acity)?:(.+)$/, ([, d]) => ({ opacity: /^\d*\.\d+$/.test(d) ? d : h.bracket.global.percent.cssvar(d) }), { autocomplete: ["opacity:<percent>", "op:<percent>"] }],

  // ── mix-blend-mode: `mix-blend-mode:` (full) + `mix-blend:` (abbrev) ───────
  ...makeStaticRules(["mix-blend-mode", "mix-blend"], constants.mixBlendModeValues),
  [/^(?:mix-blend-mode|mix-blend):(.+)$/, ([, s]) => ({ "mix-blend-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mix-blend-mode:[]" }],
];
