import type { CustomShortcut } from "../types";

type TypographyRole = "label" | "prose" | "heading";
const roles: Record<TypographyRole, { lineHeights: readonly number[]; weight: number; strong: number }> = {
  label: { lineHeights: [16, 20, 24, 26, 28, 30, 36, 40, 60], weight: 4, strong: 6 },
  prose: { lineHeights: [20, 22, 26, 28, 30, 32, 36, 44, 68], weight: 4, strong: 6 },
  heading: { lineHeights: [16, 20, 24, 24, 28, 30, 36, 40, 60], weight: 6, strong: 7 },
};

export const typographyShortcuts: CustomShortcut[] = [
  ...Object.entries(roles).flatMap(([role, { lineHeights, weight, strong }]) =>
    lineHeights.flatMap((height, index): CustomShortcut[] => {
      const step = index + 1;
      const body = [`font-size:${step}x`, `letter-spacing:${step}x`, `line-height:${height / 16}rem`, `font-weight:${weight}x`, `font-weight:${strong}x@[:where(&)_strong]`];
      return [
        [`${role}-${step}x`, body],
        [`${role}-${step}x-mono`, [...body, "font-family:mono"]],
      ];
    }),
  ),
  ["text-balance", ["text-wrap:balance", "overflow-wrap:anywhere"]],
  ["text-pretty", ["text-wrap:pretty", "overflow-wrap:anywhere"]],
  ["plain-list", ["list-style-type:none", "m:0", "p:0"]],
  ["heading-inherit", ["font-size:inherit@[:where(&)_:is(h1,h2,h3,h4,h5,h6)]", "font-weight:inherit@[:where(&)_:is(h1,h2,h3,h4,h5,h6)]", "line-height:inherit@[:where(&)_:is(h1,h2,h3,h4,h5,h6)]"]],
  ["text-truncate", ["overflow:hidden", "text-overflow:ellipsis", "white-space:nowrap"]],
];
