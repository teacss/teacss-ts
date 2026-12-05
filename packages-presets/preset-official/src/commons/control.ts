import type { CustomShortcut } from "../types";

// Control geometry reads these properties so a `compact` ancestor or the
// control itself can switch density; unset, each falls back to the control's
// own default. Density is context, not a per-component modifier.
const control = "--teacss-official-control";
const step = (n: number) => `calc(var(--spacing)*${n})`;
export const controlSize = (property: string, base: number, sm?: number) => [`${property}:[var(${control}-size,${step(base)})]`, ...(sm === undefined ? [] : [`${property}:[var(${control}-size,${step(sm)})]@sm`])];
export const controlInline = (property: string, n: number) => `${property}:[var(${control}-p-inline,${step(n)})]`;
export const controlBlock = (property: string, n: number) => `${property}:[var(${control}-p-block,${step(n)})]`;
export const controlGap = (n: number) => `gap:[var(${control}-gap,${step(n)})]`;
export const responsiveControlText = [`font-size:[var(${control}-font-size,var(--font-size-3x))]`, `line-height:[var(${control}-line-height,var(--line-height-3x))]`, `font-size:[var(${control}-font-size,var(--font-size-2x))]@sm`, `line-height:[var(${control}-line-height,var(--line-height-2x))]@sm`];

// Native-trigger compositions of the looks, spread into Official components.
// They are not registered: consumers attach their own trigger to a look.
export const nativeControlDisabled = ["dimmed@disabled", "pointer-events:none@disabled", "dimmed@aria-disabled"];
export const nativeFieldDisabled = ["dimmed@disabled", "cursor:not-allowed@disabled", "dimmed@aria-disabled", "cursor:not-allowed@aria-disabled"];
// Hover darkens the border unless the control is disabled or already shows the invalid border.
const fieldHoverBorder = "border-color:neutral-850@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true],:user-invalid,[aria-invalid]:not([aria-invalid=false])))]";
// A wrapper shows the ring while its direct native input has keyboard focus.
export const nativeFocusProxy = ["ring-solid@[&:has(>:is(input,textarea,select):focus-visible)]"];

// An Icons glyph: an element with a class token starting `icon:`, at the start
// of the attribute or after any CSS whitespace. Its own rule sets `width` and
// `height` to `1em`, so a slot sizes it through `font-size`.
export const iconGlyph = ':where([class^="icon:"],[class*="\\20icon:"],[class*="\\9icon:"],[class*="\\aicon:"],[class*="\\cicon:"],[class*="\\dicon:"])';
export const svgOrIconGlyph = `:is(svg,${iconGlyph})`;
export const iconGlyphSize = (n: number) => `font-size:[${step(n)}]`;

export const controlShortcuts: CustomShortcut[] = [
  ["choice-marker", ["center-flex-inline", "transition-opacity", "flex-shrink:0", "w:4", "h:4", "opacity:0", "pointer-events:none"]],
  [
    "control-icon",
    [
      "w:4.5@[:where(&)_:where(svg)]",
      "h:4.5@[:where(&)_:where(svg)]",
      `${iconGlyphSize(4.5)}@[:where(&)_${iconGlyph}]`,
      `flex-shrink:0@[:where(&)_${svgOrIconGlyph}]`,
      `pointer-events:none@[:where(&)_${svgOrIconGlyph}]`,
      "w:4@[:where(&)_:where(svg)]@sm",
      "h:4@[:where(&)_:where(svg)]@sm",
      `${iconGlyphSize(4)}@[:where(&)_${iconGlyph}]@sm`,
    ],
  ],
  ["checkable-base", [...nativeFieldDisabled, "appearance:none", "box-sizing:border-box", "border-color:neutral-800", fieldHoverBorder, "ring-solid@[:where(&:focus-visible)]", "d:inline-block", "pos:relative", "vertical-align:middle", "flex-shrink:0", "cursor:pointer"]],
  ["control-base", ["center-flex-inline", "control-icon", ...nativeControlDisabled, "cursor:not-allowed@aria-disabled", ...responsiveControlText, "flex-shrink:0", "max-w:100%", controlGap(2), "white-space:normal", "rd:3x", "border-width:1", "font-weight:5x", "cursor:pointer"]],
  // A control whose label may wrap: the fixed height is released, the control's minimum height is kept.
  [
    "field-base",
    [
      ...responsiveControlText,
      "font-family:inherit",
      ...nativeFieldDisabled,
      "inline-size:100%",
      "min-inline-size:0",
      "rd:3x",
      "border-width:1",
      "border-color:neutral-800",
      controlInline("p-inline", 3),
      controlBlock("p-block", 1),
      "block-size:auto",
      ...controlSize("min-block-size", 9, 8),
      "ring-solid@[:where(&:focus-visible)]",
      fieldHoverBorder,
      "border-color:failure-900@[&:is(:user-invalid,[aria-invalid]:where(:not([aria-invalid=false])))]",
    ],
  ],
  [
    "hit-area",
    [
      "pos:relative@[:where(&)]",
      "content:empty@any-pointer-coarse@::before",
      "pos:absolute@any-pointer-coarse@::before",
      "i-s:50%@any-pointer-coarse@::before",
      "i-t:50%@any-pointer-coarse@::before",
      "translate-x:-50%@any-pointer-coarse@::before",
      "translate-y:-50%@any-pointer-coarse@::before",
      "translate-x:50%@any-pointer-coarse@[:where(:dir(rtl))]@::before",
      "w:100%@any-pointer-coarse@::before",
      "h:100%@any-pointer-coarse@::before",
      "min-w:11@any-pointer-coarse@::before",
      "min-h:11@any-pointer-coarse@::before",
    ],
  ],
  // Restores the default control metrics inside a compact container.
  [
    "comfortable",
    [
      {
        [`${control}-size`]: "initial",
        [`${control}-p-inline`]: "initial",
        [`${control}-p-block`]: "initial",
        [`${control}-gap`]: "initial",
        [`${control}-font-size`]: "initial",
        [`${control}-line-height`]: "initial",
      },
    ],
  ],
  // 24px controls with 14/20 text at every width, for table rows and toolbars;
  // set on a container, every control inside follows.
  [
    "compact",
    [
      {
        [`${control}-size`]: "calc(var(--spacing) * 6)",
        [`${control}-p-inline`]: "calc(var(--spacing) * 2)",
        [`${control}-p-block`]: "0px",
        [`${control}-gap`]: "calc(var(--spacing) * 1.5)",
        [`${control}-font-size`]: "var(--font-size-2x)",
        [`${control}-line-height`]: "var(--line-height-2x)",
      },
    ],
  ],
];
