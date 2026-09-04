import type { Rule } from "@teacss/core";
import { h } from "@teacss/rule-helpers";
import type { Theme } from "../types";

export const bases: Rule<Theme>[] = [
  // variable rules
  [/^\$([\w-]+):(.+)$/, ([, name, value]) => ({ [`--${name}`]: h.bracket.cssvar(value) ?? value })],
];
