import type { Rule, RuleContext } from "@teacss/core";
import { h } from "../helpers";
import type { Theme } from "../types";

/**
 * Property-side theme-variable definition (#14, proposal-v0 §值 5).
 *
 * `$` distinguishes reference vs definition by position:
 * - **value side** = verbatim reference (`m:$gap` → `margin:var(--gap)`), already
 *   handled by the `cssvar` value handler in the spacing/other rules.
 * - **property side** = definition: `$size:2.5rem` → `--size:2.5rem`. The custom
 *   property name is the verbatim `$`-stripped left side (no namespace mapping).
 *   The value goes through the shared bracket / `$`-ref handler, so multi-token
 *   values (`$shadow:[0_0_4px_red]` → `0 0 4px red`) and value-side references
 *   (`$x:$y` → `var(--y)`) work; single-token values pass through unchanged.
 *
 * A trailing `@cond` (e.g. `$size:2.5rem@dark`) is applied by the `@` condition
 * axis (#02) to the whole declaration, giving "define this variable under that
 * condition / mode" for free — no special handling here.
 */

// `$name:value` — name is everything after `$` up to the first `:` (the token
// parser already split property/value, so `match[1]` is the name, `match[2]` value).
const variableDefineRE = /^\$([\w-]+):(.+)$/;

function variableDefine([, name, value]: RegExpMatchArray, _ctx: RuleContext<Theme>) {
  // Custom property, verbatim name (no namespace mapping); value runs through the
  // shared bracket / `$`-ref handler, falling back to the raw value for single tokens.
  return { [`--${name}`]: h.bracket.cssvar(value) ?? value };
}

export const variableRules: Rule<Theme>[] = [[variableDefineRE, variableDefine]];
