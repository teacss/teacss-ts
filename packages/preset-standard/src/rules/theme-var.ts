import type { Rule, RuleContext } from "@teacss/core";
import type { Theme } from "../types";

/**
 * Property-side theme-variable definition (#14, proposal-v0 §值 5).
 *
 * `$` distinguishes reference vs definition by position:
 * - **value side** = verbatim reference (`m:$gap` → `margin:var(--gap)`), already
 *   handled by the `cssvar` value handler in the spacing/other rules.
 * - **property side** = definition: `$size:2.5rem` → `--size:2.5rem`. The custom
 *   property name is the verbatim `$`-stripped left side (no namespace mapping).
 *
 * A trailing `@cond` (e.g. `$size:2.5rem@dark`) is applied by the `@` condition
 * axis (#02) to the whole declaration, giving "define this variable under that
 * condition / mode" for free — no special handling here.
 */

// `$name:value` — name is everything after `$` up to the first `:` (the token
// parser already split property/value, so `match[1]` is the name, `match[2]` value).
const themeVarDefineRE = /^\$([\w-]+):(.+)$/;

function themeVarDefine([, name, value]: RegExpMatchArray, _ctx: RuleContext<Theme>) {
  // Custom property, verbatim name (no namespace mapping).
  return { [`--${name}`]: value };
}

export const themeVarRules: Rule<Theme>[] = [
  [themeVarDefineRE, themeVarDefine, { autocomplete: ["$<name>:<value>"] }],
];
