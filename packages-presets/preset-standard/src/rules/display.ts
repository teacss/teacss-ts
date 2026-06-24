import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Display utilities (CSS Display module): `display`, `box-sizing`,
 * `box-decoration-break`, `visibility`.
 */
export const display: Rule<Theme>[] = [
  ...makeStaticRules("box-decoration", constants.boxDecorationValues, { property: "box-decoration-break" }),
  ...makeStaticRules("box-sizing", constants.boxSizingValues, { valueMap: { border: "border-box", content: "content-box" } }),
  // bare `border-box` / `content-box` also set box-sizing directly.
  ["border-box", { "box-sizing": "border-box" }],
  ["content-box", { "box-sizing": "content-box" }],
  // `false` adds the bare single-value mode: `flex` / `block` / `grid` / `hidden`(→none) / … set display directly.
  // `none` is excluded from the bare form — its prefix-less class is `hidden`.
  ...makeStaticRules(["display", false], constants.displayValues, { valueMap: { hidden: "none" }, bareExclude: ["none"] }),
  ...makeStaticRules("vis", constants.visibilityValues, { property: "visibility" }),

  // Dynamic arbitrary-value / css-var fallback (static enums above win first).
  [/^display:(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["display:[]"] }],
];
