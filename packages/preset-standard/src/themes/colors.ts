import type { Theme } from "../types";

/**
 * Named color palette (proposal-v0 §值 2): only named colors (red / blue / slate …),
 * each with a 12-step scale `01`–`12` (two-digit, zero-padded). No built-in
 * semantic colors. Compiled to namespaced CSS variables `--color-<name>-<NN>`
 * by the theme preflight (#15), and referenced via `bg:red-06` (#13).
 *
 * Values are a compact Radix-like neutral/red/blue ramp; users override or extend
 * via `theme.colors` (deep-merged, #15) and may reset a color with `$reset`.
 */
export const colors = {
  slate: {
    "01": "#fbfcfd",
    "02": "#f8f9fa",
    "03": "#f1f3f5",
    "04": "#eceef0",
    "05": "#e6e8eb",
    "06": "#dfe3e6",
    "07": "#d7dbdf",
    "08": "#c1c8cd",
    "09": "#889096",
    "10": "#7e868c",
    "11": "#687076",
    "12": "#11181c",
  },
  red: {
    "01": "#fffcfc",
    "02": "#fff7f7",
    "03": "#feebec",
    "04": "#ffdbdc",
    "05": "#ffcdce",
    "06": "#fdbdbe",
    "07": "#f4a9aa",
    "08": "#eb8e90",
    "09": "#e5484d",
    "10": "#dc3e42",
    "11": "#ce2c31",
    "12": "#641723",
  },
  blue: {
    "01": "#fbfdff",
    "02": "#f4faff",
    "03": "#e6f4fe",
    "04": "#d5efff",
    "05": "#c2e5ff",
    "06": "#acd8fc",
    "07": "#8ec8f6",
    "08": "#5eb1ef",
    "09": "#0090ff",
    "10": "#0588f0",
    "11": "#0d74ce",
    "12": "#113264",
  },
} satisfies Theme["colors"];
