import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { directionMap, h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Layout utilities that don't belong to a more specific module: `aspect-ratio`,
 * multicol (`columns`, `column-span`), fragmentation (`break-before/after/inside`),
 * `overflow` (+ -x/-y, `overflow-anchor`, `overflow-clip-margin`), and replaced-element
 * box fitting (`object-fit`, `object-position`).
 *
 * `aspect-ratio` keywords reuse the `square`/`video`/fraction handlers.
 */

const clipMarginDirectionPattern = "(?:bs|be|is|ie|x|y|r|l|t|b)";

function resolveOverflowClipMargin(value: string): string | number | undefined {
  return h.bracket.cssvar.global.px(value) ?? value;
}

function resolveMaxLines(value: string): string | number | undefined {
  const escaped = h.bracket.cssvar.global.none(value);
  if (escaped != null) return escaped;
  if (/^[1-9]\d*$/.test(value)) return Number.parseInt(value, 10);
}

export const layout: Rule<Theme>[] = [
  // aspect-ratio: square → 1/1, video → 16/9, otherwise fraction (`16/9`) or raw.
  [/^aspect-ratio:(.+)$/, ([, v]) => ({ "aspect-ratio": h.square.video.cssvar.bracket(v) ?? v }), { autocomplete: ["aspect-ratio:square", "aspect-ratio:video", "aspect-ratio:<num>/<num>"] }],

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
  ...makeStaticRules("break-before", constants.breakBeforeValues),
  ...makeStaticRules("break-after", constants.breakAfterValues),
  ...makeStaticRules("break-inside", constants.breakInsideValues),
  ...makeStaticRules("object-fit", constants.objectFitValues),
  ...makeStaticRules("object-position", constants.objectPositionValues, { valueMap: { "top-left": "top left", "top-right": "top right", "bottom-left": "bottom left", "bottom-right": "bottom right" } }),
  ...makeStaticRules("overflow", constants.overflowValues),
  ...makeStaticRules("overflow-x", constants.overflowValues),
  ...makeStaticRules("overflow-y", constants.overflowValues),
  ...makeStaticRules("overflow-block", constants.overflowValues),
  ...makeStaticRules("overflow-inline", constants.overflowValues),

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  [/^overflow:(.+)$/, ([, v]) => ({ overflow: h.bracket.cssvar(v) }), { autocomplete: "overflow:[]" }],
  [/^overflow-x:(.+)$/, ([, v]) => ({ "overflow-x": h.bracket.cssvar(v) }), { autocomplete: "overflow-x:[]" }],
  [/^overflow-y:(.+)$/, ([, v]) => ({ "overflow-y": h.bracket.cssvar(v) }), { autocomplete: "overflow-y:[]" }],
  [/^overflow-block:(.+)$/, ([, v]) => ({ "overflow-block": h.bracket.cssvar(v) }), { autocomplete: "overflow-block:[]" }],
  [/^overflow-inline:(.+)$/, ([, v]) => ({ "overflow-inline": h.bracket.cssvar(v) }), { autocomplete: "overflow-inline:[]" }],
  // object-fit / object-position — each maps 1:1 to its property (no `object:` overload, v00.01).
  [/^object-fit:(.+)$/, ([, v]) => ({ "object-fit": h.bracket.cssvar.global(v) }), { autocomplete: "object-fit:[]" }],
  [/^object-position:(.+)$/, ([, v]) => ({ "object-position": h.bracket.cssvar.global(v) }), { autocomplete: "object-position:[]" }],

  // overflow-anchor: `auto | none`; overflow-clip-margin: `<visual-box> || <length>` (bare→px, box ident passthrough).
  ...makeStaticRules("overflow-anchor", constants.overflowAnchorValues),
  [/^overflow-anchor:(.+)$/, ([, v]) => ({ "overflow-anchor": h.bracket.cssvar.global(v) }), { autocomplete: "overflow-anchor:[]" }],
  [/^overflow-clip-margin:(.+)$/, ([, v]) => ({ "overflow-clip-margin": resolveOverflowClipMargin(v) }), { autocomplete: "overflow-clip-margin:<num>" }],
  [new RegExp(`^overflow-clip-m(${clipMarginDirectionPattern}):(.+)$`), ([, direction, v]) => Object.fromEntries(directionMap[direction].map((suffix) => [`overflow-clip-margin${suffix}`, resolveOverflowClipMargin(v)])), { autocomplete: "overflow-clip-m(x|y|t|r|b|l|is|ie|bs|be):<num>" }],

  ...makeStaticRules("block-ellipsis", constants.blockEllipsisValues),
  [/^block-ellipsis:(.+)$/, ([, v]) => ({ "block-ellipsis": h.bracket.cssvar.global(v) }), { autocomplete: ["block-ellipsis:no-ellipsis", "block-ellipsis:auto", "block-ellipsis:[]"] }],
  ...makeStaticRules("continue", constants.continueValues),
  [/^continue:(.+)$/, ([, v]) => ({ continue: h.bracket.cssvar.global(v) }), { autocomplete: ["continue:auto", "continue:discard", "continue:collapse"] }],
  [/^max-lines:(.+)$/, ([, v]) => ({ "max-lines": resolveMaxLines(v) }), { autocomplete: ["max-lines:<integer>", "max-lines:none"] }],

  // ── CSS Shapes (`shape-outside` / `shape-margin` / `shape-image-threshold`) ──
  // shape-outside: W3C `none | <basic-shape> | <image> | <shape-box>`. shape-box keywords are enums;
  // basic-shapes / images go through the `[…]` fallback (e.g. `[circle(50%)]`, `[url(mask.png)]`); `$var`/globals.
  ...makeStaticRules("shape-outside", constants.shapeOutsideValues),
  [/^shape-outside:(.+)$/, ([, v]) => ({ "shape-outside": h.bracket.cssvar.none.global(v) }), { autocomplete: ["shape-outside:(none|margin-box|border-box|padding-box|content-box)", "shape-outside:[circle(50%)]"] }],
  // shape-margin: W3C `<length-percentage>`. Bare number → rem; `<percentage>` / `[…]` / `$var` / globals.
  [/^shape-margin:(.+)$/, ([, v]) => ({ "shape-margin": h.bracket.cssvar.global.rem(v) }), { autocomplete: "shape-margin:<num>" }],
  // shape-image-threshold: W3C `<number> | <percentage>` (alpha cutoff 0..1). Bare number passes through (`0.5`→`0.5`),
  // `<percentage>` (`50%`) passes through, `[…]` / `$var` / globals.
  [/^shape-image-threshold:(.+)$/, ([, v]) => ({ "shape-image-threshold": h.bracket.cssvar.global.number(v) ?? v }), { autocomplete: "shape-image-threshold:<num>" }],
];
