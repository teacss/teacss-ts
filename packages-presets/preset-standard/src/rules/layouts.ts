import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { h, makeStaticRules, resolveSpacingValue, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

// `object:` is overloaded (object-fit vs object-position) — its dynamic fallback only takes
// format-unambiguous values; globals / `$var` / `[…]` → nothing; use `object-fit:` / `object-position:`.
const isAmbiguous = (v: string) => v[0] === "$" || v[0] === "[" || (globalKeywords as readonly string[]).includes(v);

/**
 * Layout utilities: aspect-ratio, columns, column-span, break-*,
 * box-decoration-break, box-sizing, display, float, clear, isolation, object-fit
 * / object-position, overflow (+ -x/-y), position, the inset edge rules
 * (top/right/bottom/left/inset[-x/-y]), visibility, z-index, direction,
 * container-type / container-name (container-query definition).
 *
 * `overscroll-behavior` lives in the Scroll group; `aspect-ratio` keywords reuse
 * the `square`/`video`/fraction handlers. Edge rules walk the spacing scale via
 * the shared `resolveSpacingValue` (so `top:4` mirrors `m:4`).
 */

// Edge rules: token suffix → physical/logical inset properties.
const insetEdgeMap: Record<string, string[]> = {
  inset: ["inset"],
  "inset-x": ["left", "right"],
  "inset-y": ["top", "bottom"],
  top: ["top"],
  right: ["right"],
  bottom: ["bottom"],
  left: ["left"],
  start: ["inset-inline-start"],
  end: ["inset-inline-end"],
};

// Inset values mirror the spacing scale for integers/named keys, but — per
// positioned-layout convention — fractions and `full` resolve to a percentage of
// the containing block (`top:1/2` → 50%, `inset:full` → 100%), not a spacing
// multiplier. Everything else delegates to the shared spacing resolver.
function resolveInsetValue(size: string, theme: Theme): string | number | undefined {
  if (size === "full" || /^-?\d+\/\d+$/.test(size)) {
    const pct = h.fraction(size);
    if (pct != null) return pct;
  }
  return resolveSpacingValue(size, theme);
}

function edgeRule(token: string, properties: string[]): Rule<Theme> {
  return [
    new RegExp(`^${token}:(.+)$`),
    (([, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveInsetValue(size, theme);
      if (v == null) return;
      return properties.map((p) => [p, v]);
    }) as never,
    { autocomplete: [`${token}:<multiplier>`, `${token}:<num>`, `${token}:auto`, `${token}:full`] },
  ];
}

export const layouts: Rule<Theme>[] = [
  // aspect-ratio: square → 1/1, video → 16/9, otherwise fraction (`16/9`) or raw.
  [/^(?:aspect-ratio|aspect):(.+)$/, ([, v]) => ({ "aspect-ratio": h.square.video.cssvar.bracket(v) ?? v }), { autocomplete: ["aspect:square", "aspect:video", "aspect:<num>/<num>", "aspect-ratio:<num>/<num>"] }],

  // columns: container keys (`3c` → var(--container-3c)), `auto`, a column count
  // (number), or arbitrary / css-var.
  [
    /^columns:(.+)$/,
    ([, v], { theme }) => {
      const value = resolveThemeVariable(theme, "container", v) ?? h.bracket.cssvar.global.auto.number(v);
      return value == null ? undefined : { columns: value };
    },
    { autocomplete: ["columns:auto", "columns:$container", "columns:<num>"] },
  ],
  // column-span (multicol): W3C `none | all`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("column-span", constants.columnSpanValues),
  [/^column-span:(.+)$/, ([, v]) => ({ "column-span": h.bracket.cssvar.global(v) }), { autocomplete: "column-span:[]" }],
  // direction: W3C `ltr | rtl`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("direction", constants.directionValues),
  [/^direction:(.+)$/, ([, v]) => ({ direction: h.bracket.cssvar.global(v) }), { autocomplete: "direction:[]" }],
  ...makeStaticRules("break-before", constants.breakBeforeValues),
  ...makeStaticRules("break-after", constants.breakAfterValues),
  ...makeStaticRules("break-inside", constants.breakInsideValues),
  ...makeStaticRules(["box-decoration-break", "box"], constants.boxDecorationValues),
  ...makeStaticRules("box-sizing", constants.boxSizingValues, { valueMap: { border: "border-box", content: "content-box" } }),
  // bare `border-box` / `content-box` also set box-sizing directly.
  ["border-box", { "box-sizing": "border-box" }],
  ["content-box", { "box-sizing": "content-box" }],
  // `false` adds the bare single-value mode: `flex` / `block` / `grid` / `hidden`(→none) / … set display directly.
  // `none` is excluded from the bare form — its prefix-less class is `hidden`.
  ...makeStaticRules(["display", "d", false], constants.displayValues, { valueMap: { hidden: "none" }, bareExclude: ["none"] }),
  ...makeStaticRules("float", constants.floatValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules("clear", constants.clearValues, { valueMap: { start: "inline-start", end: "inline-end" } }),
  ...makeStaticRules(["isolation", "iso"], constants.isolationValues),
  ...makeStaticRules(["object-fit", "object"], constants.objectFitValues),
  // `object:` is shared with object-fit; the value sets are disjoint (fit keywords vs placement).
  ...makeStaticRules(["object-position", "object"], constants.objectPositionValues, { valueMap: { "top-left": "top left", "top-right": "top right", "bottom-left": "bottom left", "bottom-right": "bottom right" } }),
  ...makeStaticRules("overflow", constants.overflowValues),
  ...makeStaticRules("overflow-x", constants.overflowValues),
  ...makeStaticRules("overflow-y", constants.overflowValues),
  ...makeStaticRules("position", constants.positionValues),
  // bare `static` / `fixed` / `absolute` / `relative` / `sticky` also set position directly.
  ...(["static", "fixed", "absolute", "relative", "sticky"] as const).map((v): Rule<Theme> => [v, { position: v }]),
  ...makeStaticRules(["visibility", "vis"], constants.visibilityValues),
  ...makeStaticRules(["z-index", "z"], constants.zIndexValues),

  // inset edge rules (spacing scale, mirrors m:/p:)
  ...Object.entries(insetEdgeMap).map(([token, props]) => edgeRule(token, props)),

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  [/^(?:display|d):(.+)$/, ([, v]) => ({ display: h.bracket.cssvar.global(v) }), { autocomplete: ["display:[]", "d:[]"] }],
  [/^overflow:(.+)$/, ([, v]) => ({ overflow: h.bracket.cssvar(v) }), { autocomplete: "overflow:[]" }],
  [/^overflow-x:(.+)$/, ([, v]) => ({ "overflow-x": h.bracket.cssvar(v) }), { autocomplete: "overflow-x:[]" }],
  [/^overflow-y:(.+)$/, ([, v]) => ({ "overflow-y": h.bracket.cssvar(v) }), { autocomplete: "overflow-y:[]" }],
  // object-fit / object-position full prefixes take everything (the disambiguation escape for `object:`).
  [/^object-fit:(.+)$/, ([, v]) => ({ "object-fit": h.bracket.cssvar.global(v) }), { autocomplete: "object-fit:[]" }],
  [/^object-position:(.+)$/, ([, v]) => ({ "object-position": h.bracket.cssvar.global(v) }), { autocomplete: "object-position:[]" }],
  // `object:` abbrev (overloaded fit/position) → only unambiguous values; ambiguous → nothing.
  [/^object:(.+)$/, (([, v]: string[]) => (isAmbiguous(v) ? undefined : { "object-position": h.bracket.cssvar.global(v) })) as never, { autocomplete: "object:[]" }],
  [/^(?:z-index|z):(.+)$/, ([, v]) => ({ "z-index": h.bracket.cssvar.global.number(v) }), { autocomplete: ["z-index:<num>", "z:<num>"] }],

  // container-query DEFINITION (querying is the `@container-*` condition). container-type:
  // `normal | size | inline-size`; container-name: `none | <custom-ident>+` (raw ident passthrough).
  ...makeStaticRules("container-type", constants.containerTypeValues),
  [/^container-type:(.+)$/, ([, v]) => ({ "container-type": h.bracket.cssvar.global(v) }), { autocomplete: "container-type:[]" }],
  [/^container-name:(.+)$/, ([, v]) => ({ "container-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["container-name:none", "container-name:[]"] }],

  // overflow-anchor: `auto | none`; overflow-clip-margin: `<visual-box> || <length>` (bare→px, box ident passthrough).
  ...makeStaticRules("overflow-anchor", constants.overflowAnchorValues),
  [/^overflow-anchor:(.+)$/, ([, v]) => ({ "overflow-anchor": h.bracket.cssvar.global(v) }), { autocomplete: "overflow-anchor:[]" }],
  [/^overflow-clip-margin:(.+)$/, ([, v]) => ({ "overflow-clip-margin": h.bracket.cssvar.global.px(v) ?? v }), { autocomplete: "overflow-clip-margin:<num>" }],

  // anchor positioning: anchor-name `none | <dashed-ident>`; position-anchor `auto | <ident>`;
  // position-area `none | <position-area keywords>` (combos via `[…]`). Idents pass through.
  [/^anchor-name:(.+)$/, ([, v]) => ({ "anchor-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["anchor-name:none", "anchor-name:[]"] }],
  [/^position-anchor:(.+)$/, ([, v]) => ({ "position-anchor": h.bracket.cssvar.global(v) ?? v }), { autocomplete: ["position-anchor:auto", "position-anchor:[]"] }],
  [/^position-area:(.+)$/, ([, v]) => ({ "position-area": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["position-area:none", "position-area:[]"] }],
];
