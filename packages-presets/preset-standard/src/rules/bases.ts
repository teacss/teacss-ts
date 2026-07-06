import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

// `$name:value` — name is everything after `$` up to the first `:` (the token
// parser already split property/value, so `match[1]` is the name, `match[2]` value).
const variableDefineRE = /^\$([\w-]+):(.+)$/;

function variableDefine([, name, value]: RegExpMatchArray, _ctx: RuleContext<Theme>) {
  // Custom property, verbatim name (no namespace mapping); value runs through the
  // shared bracket / `$`-ref handler, falling back to the raw value for single tokens.
  return { [`--${name}`]: h.bracket.cssvar(value) ?? value };
}

export const bases: Rule<Theme>[] = [...makeStaticRules("all", constants.allValues), [variableDefineRE, variableDefine], [/^all:(.+)$/, ([, v]) => ({ all: h.cssvar(v) }), { autocomplete: ["all:initial", "all:unset", "all:revert-layer"] }]];
