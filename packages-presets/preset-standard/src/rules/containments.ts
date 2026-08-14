import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { isCssLengthValue, isNegativeNumericLiteral, normalizedCssIdentifier, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

const containIntrinsicProperties = {
  w: "contain-intrinsic-width",
  h: "contain-intrinsic-height",
  "inline-size": "contain-intrinsic-inline-size",
  "block-size": "contain-intrinsic-block-size",
} as const;

function resolveContainIntrinsicValue(theme: Theme | undefined, value: string): string | number | undefined {
  const resolved = resolveStandardThemeVariable(theme, "container", value) ?? resolveStandardThemeVariable(theme, "spacing", value) ?? h.bracket.cssvar.none.global.px(value);
  if (resolved == null) return;
  if (typeof resolved === "number") return resolved >= 0 ? resolved : undefined;
  if (h.global(resolved) != null) return resolved;

  const components = splitTopLevelWhitespace(resolved);
  const isSize = (component: string) => component === "none" || (isCssLengthValue(component) && !isNegativeNumericLiteral(component));
  if (components.length === 1) return isSize(components[0]) ? resolved : undefined;
  return components.length === 2 && components[0] === "auto" && isSize(components[1]) ? resolved : undefined;
}

// css-contain-3 excludes `none` plus the query combinators `and`, `or`, and
// `not` from `<custom-ident>` container names (idents match case-insensitively).
const reservedContainerNames = new Set(["none", "and", "or", "not"]);

function resolveContainerName(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  if (value === "none" || h.global(value) != null) return value;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks only (space-separated name list);
  // the custom-ident and reserved-name checks bind bare spellings only.
  if (arbitrary != null) return arbitrary;
  const names = splitTopLevelWhitespace(value);
  return names.length > 0 && names.every((name) => h.customIdent(name) != null && !reservedContainerNames.has(normalizedCssIdentifier(name))) ? value : undefined;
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
  ...makeGlobalRules("contain", constants.containValues),
  ...makeStaticRules("content-vis", constants.contentVisibilityValues, { property: "content-visibility" }),
  // container-query DEFINITION. container-type: `normal | [[size | inline-size] || scroll-state]`;
  // container-name: `none | <custom-ident>+` (raw ident passthrough).
  ...makeGlobalRules("container-type", constants.containerTypeValues),
  ...makeGlobalRules("min-intrinsic-sizing", constants.minIntrinsicSizingValues),
  ...makeGlobalRules("interpolate-size", constants.interpolateSizeValues),
  makeArbitraryValueRule(/^contain:(.+)$/, "contain", "contain:[]"),
  makeGlobalValueRule(/^content-vis:(.+)$/, "content-visibility", "content-vis:[]"),
  makeGlobalValueRule(/^min-intrinsic-sizing:(.+)$/, "min-intrinsic-sizing", ["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll", "min-intrinsic-sizing:[]"]),
  makeGlobalValueRule(/^interpolate-size:(.+)$/, "interpolate-size", ["interpolate-size:numeric-only", "interpolate-size:allow-keywords"]),
  // contain-intrinsic-w / -h / -inline-size / -block-size: W3C `auto? [ none | <length> ]`.
  // `none`→none, bare number→px (`300`→`300px`), `[auto_300px]`→`auto 300px`; `$var`/globals. One combined regex over the suffix.
  [
    /^contain-intrinsic-(w|h|inline-size|block-size):(.+)$/,
    ([, k, v]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const value = resolveContainIntrinsicValue(theme, v);
      if (value == null) return;
      return [[containIntrinsicProperties[k as keyof typeof containIntrinsicProperties], value]];
    },
    { autocomplete: ["contain-intrinsic-(w|h|inline-size|block-size):none", "contain-intrinsic-(w|h|inline-size|block-size):$container", "contain-intrinsic-(w|h|inline-size|block-size):$spacing", "contain-intrinsic-(w|h|inline-size|block-size):<num>", "contain-intrinsic-(w|h|inline-size|block-size):[auto_300px]"] },
  ],
  makeGlobalValueRule(/^container-type:(.+)$/, "container-type", "container-type:[]"),
  [/^container-name:(.+)$/, ([, v]) => ({ "container-name": resolveContainerName(v) }), { autocomplete: ["container-name:none", "container-name:[]"] }],
];
