import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

const containIntrinsicProperties = {
  size: "contain-intrinsic-size",
  w: "contain-intrinsic-width",
  h: "contain-intrinsic-height",
  "y-size": "contain-intrinsic-block-size",
  "x-size": "contain-intrinsic-inline-size",
} as const;

/**
 * Containment utilities (CSS Containment module): `contain`, `content-visibility`,
 * and the container-query definition (`container-type`, `container-name`). Querying
 * is the `@container-*` condition, not a rule.
 *
 * The enums carry a dynamic `[…]` / `$x` fallback, with static enums winning first.
 */
export const containments: Rule<Theme>[] = [
  // contain: `size | layout | style | paint | strict | content | none` (+ combinations via `[…]`).
  ...makeStaticRules("contain", constants.containValues),
  // content-visibility: `content-visibility:` (full) + `content-vis:` (abbrev). W3C `visible | auto | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("content-vis", constants.contentVisibilityValues, { property: "content-visibility" }),
  // container-query DEFINITION. container-type: `normal | size | inline-size`;
  // container-name: `none | <custom-ident>+` (raw ident passthrough).
  ...makeStaticRules("container-type", constants.containerTypeValues),
  ...makeStaticRules("min-intrinsic-sizing", constants.minIntrinsicSizingValues),
  ...makeStaticRules("interpolate-size", constants.interpolateSizeValues),
  [/^contain:(.+)$/, ([, v]) => ({ contain: h.bracket.cssvar(v) }), { autocomplete: "contain:[]" }],
  [/^content-vis:(.+)$/, ([, s]) => ({ "content-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "content-vis:[]" }],
  [/^min-intrinsic-sizing:(.+)$/, ([, v]) => ({ "min-intrinsic-sizing": h.bracket.cssvar.global(v) }), { autocomplete: ["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll", "min-intrinsic-sizing:[]"] }],
  [/^interpolate-size:(.+)$/, ([, v]) => ({ "interpolate-size": h.bracket.cssvar.global(v) }), { autocomplete: ["interpolate-size:numeric-only", "interpolate-size:allow-keywords"] }],
  // contain-intrinsic-size / -w / -h / -y-size / -x-size: W3C `auto? [ none | <length> ]`.
  // `none`→none, bare number→px (`300`→`300px`), `[auto_300px]`→`auto 300px`; `$var`/globals. One combined regex over the suffix.
  [
    /^contain-intrinsic-(size|w|h|y-size|x-size):(.+)$/,
    ([, k, s]) => ({ [containIntrinsicProperties[k as keyof typeof containIntrinsicProperties]]: h.bracket.cssvar.none.global.px(s) }),
    { autocomplete: ["contain-intrinsic-(size|w|h|y-size|x-size):none", "contain-intrinsic-(size|w|h|y-size|x-size):<num>", "contain-intrinsic-(size|w|h|y-size|x-size):[auto_300px]"] },
  ],
  [/^container-type:(.+)$/, ([, v]) => ({ "container-type": h.bracket.cssvar.global(v) }), { autocomplete: "container-type:[]" }],
  [/^container-name:(.+)$/, ([, v]) => ({ "container-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["container-name:none", "container-name:[]"] }],
];
