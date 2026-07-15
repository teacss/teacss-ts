import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import { isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

const containIntrinsicProperties = {
  w: "contain-intrinsic-width",
  h: "contain-intrinsic-height",
  "a-size": "contain-intrinsic-inline-size",
  "c-size": "contain-intrinsic-block-size",
} as const;

function resolveContainIntrinsicValue(theme: Theme | undefined, value: string): string | number | undefined {
  const resolved = resolveThemeVariable(theme, "container", value) ?? resolveThemeVariable(theme, "spacing", value) ?? h.bracket.cssvar.none.global.px(value);
  if (resolved == null) return;
  if (typeof resolved === "number") return resolved >= 0 ? resolved : undefined;
  if (h.global(resolved) != null) return resolved;

  const components = splitTopLevelWhitespace(resolved);
  const isSize = (component: string) => component === "none" || (isCssLengthValue(component) && !isNegativeNumericLiteral(component));
  if (components.length === 1) return isSize(components[0]) ? resolved : undefined;
  return components.length === 2 && components[0] === "auto" && isSize(components[1]) ? resolved : undefined;
}

function resolveContainerName(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  if (value === "none" || h.global(value) != null) return value;
  const candidate = h.bracket(value) ?? value;
  const names = splitTopLevelWhitespace(candidate);
  return names.length > 0 && names.every((name) => h.customIdent(name) != null && name !== "none") ? candidate : undefined;
}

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
  // container-query DEFINITION. container-type: `normal | [[size | inline-size] || scroll-state]`;
  // container-name: `none | <custom-ident>+` (raw ident passthrough).
  ...makeStaticRules("container-type", constants.containerTypeValues),
  ...makeStaticRules("min-intrinsic-sizing", constants.minIntrinsicSizingValues),
  ...makeStaticRules("interpolate-size", constants.interpolateSizeValues),
  [/^contain:(.+)$/, ([, v]) => ({ contain: h.bracket.cssvar(v) }), { autocomplete: "contain:[]" }],
  [/^content-vis:(.+)$/, ([, s]) => ({ "content-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "content-vis:[]" }],
  [/^min-intrinsic-sizing:(.+)$/, ([, v]) => ({ "min-intrinsic-sizing": h.bracket.cssvar.global(v) }), { autocomplete: ["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll", "min-intrinsic-sizing:[]"] }],
  [/^interpolate-size:(.+)$/, ([, v]) => ({ "interpolate-size": h.bracket.cssvar.global(v) }), { autocomplete: ["interpolate-size:numeric-only", "interpolate-size:allow-keywords"] }],
  // contain-intrinsic-w / -h / -a-size / -c-size: W3C `auto? [ none | <length> ]`.
  // `none`→none, bare number→px (`300`→`300px`), `[auto_300px]`→`auto 300px`; `$var`/globals. One combined regex over the suffix.
  [
    /^contain-intrinsic-(w|h|a-size|c-size):(.+)$/,
    (([, k, v]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const value = resolveContainIntrinsicValue(theme, v);
      if (value == null) return;
      return [[containIntrinsicProperties[k as keyof typeof containIntrinsicProperties], value]];
    }) as never,
    { autocomplete: ["contain-intrinsic-(w|h|a-size|c-size):none", "contain-intrinsic-(w|h|a-size|c-size):$container", "contain-intrinsic-(w|h|a-size|c-size):$spacing", "contain-intrinsic-(w|h|a-size|c-size):<num>", "contain-intrinsic-(w|h|a-size|c-size):[auto_300px]"] },
  ],
  [/^container-type:(.+)$/, ([, v]) => ({ "container-type": h.bracket.cssvar.global(v) }), { autocomplete: "container-type:[]" }],
  [/^container-name:(.+)$/, ([, v]) => ({ "container-name": resolveContainerName(v) }), { autocomplete: ["container-name:none", "container-name:[]"] }],
];
