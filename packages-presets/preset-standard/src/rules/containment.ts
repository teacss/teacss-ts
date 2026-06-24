import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Containment utilities (CSS Containment module): `contain`, `content-visibility`,
 * and the container-query definition (`container-type`, `container-name`). Querying
 * is the `@container-*` condition, not a rule.
 *
 * The enums carry a dynamic `[…]` / `$x` fallback, with static enums winning first.
 */
export const containment: Rule<Theme>[] = [
  // contain: `size | layout | style | paint | strict | content | none` (+ combinations via `[…]`).
  ...makeStaticRules("contain", constants.containValues),
  [/^contain:(.+)$/, ([, v]) => ({ contain: h.bracket.cssvar(v) }), { autocomplete: "contain:[]" }],
  // content-visibility: `content-visibility:` (full) + `content-vis:` (abbrev). W3C `visible | auto | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("content-vis", constants.contentVisibilityValues, { property: "content-visibility" }),
  [/^content-vis:(.+)$/, ([, s]) => ({ "content-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "content-vis:[]" }],
  // container-query DEFINITION. container-type: `normal | size | inline-size`;
  // container-name: `none | <custom-ident>+` (raw ident passthrough).
  ...makeStaticRules("container-type", constants.containerTypeValues),
  [/^container-type:(.+)$/, ([, v]) => ({ "container-type": h.bracket.cssvar.global(v) }), { autocomplete: "container-type:[]" }],
  [/^container-name:(.+)$/, ([, v]) => ({ "container-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["container-name:none", "container-name:[]"] }],
];
