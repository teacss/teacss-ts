import type { CustomShortcut } from "../types";

const primaryInk = "var(--bg-pattern-primary-color,currentColor)";
const neutralInk = "var(--bg-pattern-neutral-color,var(--bg-pattern-primary-color,currentColor))";

export const backgroundPatternShortcuts: CustomShortcut[] = [
  ["bg-pattern-checkerboard", [`bg-image:[conic-gradient(${primaryInk}_25%,transparent_0_50%,${primaryInk}_0_75%,transparent_0)]`, "bg-size:[64px_64px]"]],
  [
    "bg-pattern-checkerboard-grid",
    [
      `bg-image:[linear-gradient(to_right,transparent_50%,${primaryInk}_50%_calc(50%_+_1px),transparent_calc(50%_+_1px)),linear-gradient(to_bottom,transparent_50%,${primaryInk}_50%_calc(50%_+_1px),transparent_calc(50%_+_1px)),conic-gradient(${neutralInk}_25%,transparent_0_50%,${neutralInk}_0_75%,transparent_0)]`,
      "bg-size:[32px_32px,32px_32px,64px_64px]",
    ],
  ],
  [
    "bg-pattern-crosshatch-art",
    [
      `bg-image:[repeating-linear-gradient(22.5deg,transparent_0_2px,${primaryInk}_2px_3px,transparent_3px_8px),repeating-linear-gradient(67.5deg,transparent_0_2px,${primaryInk}_2px_3px,transparent_3px_8px),repeating-linear-gradient(112.5deg,transparent_0_2px,${primaryInk}_2px_3px,transparent_3px_8px),repeating-linear-gradient(157.5deg,transparent_0_2px,${primaryInk}_2px_3px,transparent_3px_8px)]`,
    ],
  ],
  ["bg-pattern-diagonal-stripes", [`bg-image:[repeating-linear-gradient(45deg,transparent_0_2px,${primaryInk}_2px_4px)]`]],
  ["bg-pattern-dense-hatch", [`bg-image:[repeating-linear-gradient(135deg,${primaryInk}_0_1px,transparent_1px_5px)]`]],
  ["bg-pattern-diagonal", [`bg-image:[repeating-linear-gradient(45deg,${primaryInk}_0_1px,transparent_1px_12px)]`]],
  ["bg-pattern-dot-grid", [`bg-image:[radial-gradient(circle,${primaryInk}_0_1px,transparent_1.5px)]`, "bg-size:[16px_16px]"]],
  ["bg-pattern-fine-grain", [`bg-image:[radial-gradient(circle_at_25%_25%,${primaryInk}_0_0.75px,transparent_1.2px),radial-gradient(circle_at_75%_75%,${neutralInk}_0_0.75px,transparent_1.2px)]`, "bg-size:[6px_6px,6px_6px]"]],
  ["bg-pattern-graph-paper", [`bg-image:[linear-gradient(to_right,transparent_50%,${primaryInk}_50%_calc(50%_+_1px),transparent_calc(50%_+_1px)),linear-gradient(to_bottom,transparent_50%,${primaryInk}_50%_calc(50%_+_1px),transparent_calc(50%_+_1px))]`, "bg-size:[20px_20px]"]],
  ["bg-pattern-line-grid", [`bg-image:[repeating-linear-gradient(to_bottom,transparent_0_12px,${primaryInk}_12px_13px,transparent_13px_24px)]`, "bg-size:[100%_24px]"]],
  ["bg-pattern-sparse-grain", [`bg-image:[radial-gradient(circle_at_28%_24%,${primaryInk}_0_1px,transparent_1.5px),radial-gradient(circle_at_72%_68%,${neutralInk}_0_0.85px,transparent_1.3px)]`, "bg-size:[72px_72px,96px_96px]"]],
  ["bg-pattern-reverse-diagonal", [`bg-image:[repeating-linear-gradient(-45deg,${primaryInk}_0_1px,transparent_1px_12px)]`]],
];
