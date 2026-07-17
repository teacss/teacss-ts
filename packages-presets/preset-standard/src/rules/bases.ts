import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

// `$name:value` — name is everything after `$` up to the first `:` (the token
// parser already split property/value, so `match[1]` is the name, `match[2]` value).
const variableDefineRE = /^\$([\w-]+):(.+)$/;

function variableDefine([, name, value]: RegExpMatchArray) {
  // Custom property, verbatim name (no namespace mapping); value runs through the
  // shared bracket / `$`-ref handler, falling back to the raw value for single tokens.
  return { [`--${name}`]: h.bracket.cssvar(value) ?? value };
}

export const bases: Rule<Theme>[] = [...makeStaticRules("reset", constants.allValues, { property: "all" }), [variableDefineRE, variableDefine], [/^reset:(.+)$/, ([, v]) => ({ all: h.cssvar(v) }), { autocomplete: ["reset:initial", "reset:unset", "reset:revert-layer"] }]];
