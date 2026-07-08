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
export const containments: Rule<Theme>[] = [
  // contain: `size | layout | style | paint | strict | content | none` (+ combinations via `[…]`).
  ...makeStaticRules("contain", constants.containValues),
  // content-visibility: `content-visibility:` (full) + `content-vis:` (abbrev). W3C `visible | auto | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("content-vis", constants.contentVisibilityValues, { property: "content-visibility" }),
  // container-query DEFINITION. container-type: `normal | size | inline-size`;
  // container-name: `none | <custom-ident>+` (raw ident passthrough).
  ...makeStaticRules("container-type", constants.containerTypeValues),
  ...makeStaticRules("min-intrinsic-sizing", constants.minIntrinsicSizingValues),
  [/^contain:(.+)$/, ([, v]) => ({ contain: h.bracket.cssvar(v) }), { autocomplete: "contain:[]" }],
  [/^content-vis:(.+)$/, ([, s]) => ({ "content-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "content-vis:[]" }],
  [/^min-intrinsic-sizing:(.+)$/, ([, v]) => ({ "min-intrinsic-sizing": h.bracket.cssvar.global(v) }), { autocomplete: ["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll", "min-intrinsic-sizing:[]"] }],
  // contain-intrinsic-size / -width / -height / -block-size / -inline-size: W3C `auto? [ none | <length> ]`.
  // `none`→none, bare number→px (`300`→`300px`), `[auto_300px]`→`auto 300px`; `$var`/globals. One combined regex over the suffix.
  [
    /^contain-intrinsic-(size|width|height|block-size|inline-size):(.+)$/,
    ([, k, s]) => ({ [`contain-intrinsic-${k}`]: h.bracket.cssvar.none.global.px(s) }),
    { autocomplete: ["contain-intrinsic-(size|width|height|block-size|inline-size):none", "contain-intrinsic-(size|width|height|block-size|inline-size):<num>", "contain-intrinsic-(size|width|height|block-size|inline-size):[auto_300px]"] },
  ],
  [/^container-type:(.+)$/, ([, v]) => ({ "container-type": h.bracket.cssvar.global(v) }), { autocomplete: "container-type:[]" }],
  [/^container-name:(.+)$/, ([, v]) => ({ "container-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["container-name:none", "container-name:[]"] }],
];
