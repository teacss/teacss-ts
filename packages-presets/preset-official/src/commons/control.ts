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
// text-control with a density override: 16/24 below sm and 14/20 from sm by default.
export const controlText = [`font-size:[var(${control}-font-size,var(--font-size-3x))]`, `line-height:[var(${control}-line-height,var(--line-height-3x))]`, `font-size:[var(${control}-font-size,var(--font-size-2x))]@sm`, `line-height:[var(${control}-line-height,var(--line-height-2x))]@sm`];

// Native-trigger compositions of the looks, spread into Official components.
// They are not registered: consumers attach their own trigger to a look.
export const nativeControlDisabled = ["look-dimmed@disabled", "pointer-events:none@disabled", "look-dimmed@aria-disabled"];
export const nativeFieldDisabled = ["look-dimmed@disabled", "cursor:not-allowed@disabled", "look-dimmed@aria-disabled", "cursor:not-allowed@aria-disabled"];
// A wrapper shows the ring while its direct native input has keyboard focus.
export const nativeFocusProxy = ["look-ring@[&:has(>:is(input,textarea,select):focus-visible)]"];
export const nativePressScale = ["transition-property:[scale]", "transition-duration:150", "transition-timing:ease-out", "transition:none@motion-reduce", "look-pressed@active"];

export const controlShortcuts: CustomShortcut[] = [
  ["choice-marker", ["center-flex-inline", "transition-opacity", "flex-shrink:0", "w:4", "h:4", "opacity:0", "pointer-events:none"]],
  ["control-icon", ["w:4.5@[:where(&)_:where(svg)]", "h:4.5@[:where(&)_:where(svg)]", "flex-shrink:0@[:where(&)_svg]", "pointer-events:none@[:where(&)_svg]", "w:4@[:where(&)_:where(svg)]@sm", "h:4@[:where(&)_:where(svg)]@sm"]],
  ["checkable-base", [...nativeFieldDisabled, "appearance:none", "box-sizing:border-box", "d:inline-block", "pos:relative", "vertical-align:middle", "flex-shrink:0", "cursor:pointer"]],
  ["control-base", ["center-flex-inline", "control-icon", ...nativeControlDisabled, ...controlText, "flex-shrink:0", controlGap(2), "white-space:nowrap", "rd:2x", "border-width:1", "font-weight:5x", "cursor:pointer"]],
  ["field-base", [...controlText, "font-family:inherit", ...nativeFieldDisabled, "inline-size:100%", "min-inline-size:0", "rd:2x", "border-width:1", controlInline("p-inline", 3), controlBlock("p-block", 1), "block-size:auto", ...controlSize("min-block-size", 9, 8)]],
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
        "--teacss-official-row-p-block": "calc(var(--spacing) * 0.5)",
      },
    ],
  ],
];
