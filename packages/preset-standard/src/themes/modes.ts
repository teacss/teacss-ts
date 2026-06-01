import type { Theme } from "../types";

/**
 * Non-default mode color overrides (#16). `theme.colors` is the default (light)
 * mode; `dark` overrides the slate ramp (inverted) as a sensible built-in. Users
 * extend or replace via `theme.modes` (deep-merged, #15).
 *
 * Only slate is overridden by default to keep the built-in small; red/blue keep
 * their light values unless the user adds dark overrides.
 */
export const modes = {
  dark: {
    colors: {
      slate: {
        "01": "#111113",
        "02": "#18191b",
        "03": "#212225",
        "04": "#272a2d",
        "05": "#2e3135",
        "06": "#363a3f",
        "07": "#43484e",
        "08": "#5a6169",
        "09": "#696e77",
        "10": "#777b84",
        "11": "#b0b4ba",
        "12": "#edeef0",
      },
    },
  },
} satisfies Theme["modes"];
