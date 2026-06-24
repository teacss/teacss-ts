import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Layout utilities that don't belong to a more specific module: `aspect-ratio`,
 * multicol (`columns`, `column-span`), fragmentation (`break-before/after/inside`),
 * `overflow` (+ -x/-y, `overflow-anchor`, `overflow-clip-margin`), and replaced-element
 * box fitting (`object-fit`, `object-position`).
 *
 * `aspect-ratio` keywords reuse the `square`/`video`/fraction handlers.
 */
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

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  [/^overflow:(.+)$/, ([, v]) => ({ overflow: h.bracket.cssvar(v) }), { autocomplete: "overflow:[]" }],
  [/^overflow-x:(.+)$/, ([, v]) => ({ "overflow-x": h.bracket.cssvar(v) }), { autocomplete: "overflow-x:[]" }],
  [/^overflow-y:(.+)$/, ([, v]) => ({ "overflow-y": h.bracket.cssvar(v) }), { autocomplete: "overflow-y:[]" }],
  // object-fit / object-position — each maps 1:1 to its property (no `object:` overload, v00.01).
  [/^object-fit:(.+)$/, ([, v]) => ({ "object-fit": h.bracket.cssvar.global(v) }), { autocomplete: "object-fit:[]" }],
  [/^object-position:(.+)$/, ([, v]) => ({ "object-position": h.bracket.cssvar.global(v) }), { autocomplete: "object-position:[]" }],

  // overflow-anchor: `auto | none`; overflow-clip-margin: `<visual-box> || <length>` (bare→px, box ident passthrough).
  ...makeStaticRules("overflow-anchor", constants.overflowAnchorValues),
  [/^overflow-anchor:(.+)$/, ([, v]) => ({ "overflow-anchor": h.bracket.cssvar.global(v) }), { autocomplete: "overflow-anchor:[]" }],
  [/^overflow-clip-margin:(.+)$/, ([, v]) => ({ "overflow-clip-margin": h.bracket.cssvar.global.px(v) ?? v }), { autocomplete: "overflow-clip-margin:<num>" }],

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
