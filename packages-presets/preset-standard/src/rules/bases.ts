import type { Rule } from "@teacss/core";
import { h } from "@teacss/rule-helpers";
import type { Theme } from "../types";

// Element reset profiles are bare-name shortcuts, not rules — see
// `../shortcuts/reset.ts`.
export const bases: Rule<Theme>[] = [
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: h.bracket.cssvar(value) ?? value })],
];
