/**
 * Shadow theme scales. Each entry is a list of shadow layers (pure literal values)
 * joined into one `box-shadow` / `text-shadow`. A themed shadow utility writes the layers on
 * the target element and wraps each trailing color in its element-local color variable, so a
 * matching `*-shadow-color:` utility can recolor it without root-level variable resolution.
 */

export const boxShadow = {
  none: ["0 0 rgb(0 0 0 / 0)"],
  px: ["0 0 0 1px rgb(0 0 0 / 0.06)"],
  "1x": ["0 1.5px 2px 0 rgb(0 0 0 / 0.06)"],
  "2x": ["0 0 0 0.5px rgb(0 0 0 / 0.04)", "0 1px 1px 0 rgb(0 0 0 / 0.06)", "0 2px 1px -1px rgb(0 0 0 / 0.04)", "0 1px 3px 0 rgb(0 0 0 / 0.04)"],
  "3x": ["0 2px 3px -2px rgb(0 0 0 / 0.06)", "0 3px 12px -4px rgb(0 0 0 / 0.08)", "0 4px 16px -8px rgb(0 0 0 / 0.08)"],
  "4x": ["0 8px 40px rgb(0 0 0 / 0.04)", "0 12px 32px -16px rgb(0 0 0 / 0.06)"],
  "5x": ["0 12px 60px rgb(0 0 0 / 0.12)", "0 12px 32px -16px rgb(0 0 0 / 0.2)"],
  "6x": ["0 12px 60px rgb(0 0 0 / 0.12)", "0 16px 64px rgb(0 0 0 / 0.06)", "0 16px 36px -20px rgb(0 0 0 / 0.28)"],
} satisfies Record<string, string[]>;

export const insetShadow = {
  none: ["inset 0 0 rgb(0 0 0 / 0)"],
  px: ["inset 0 0 0 1px rgb(0 0 0 / 0.06)"],
  "1x": ["inset 0 1.5px 2px 0 rgb(0 0 0 / 0.06)"],
  "2x": ["inset 0 1px 1px 0 rgb(0 0 0 / 0.06)", "inset 0 2px 1px -1px rgb(0 0 0 / 0.04)"],
  "3x": ["inset 0 2px 3px -2px rgb(0 0 0 / 0.06)", "inset 0 3px 12px -4px rgb(0 0 0 / 0.08)"],
} satisfies Record<string, string[]>;

export const textShadow = {
  none: ["0 0 rgb(0 0 0 / 0)"],
  "1x": ["0 1px 0 rgb(0 0 0 / 0.15)"],
  "2x": ["0 1px 1px rgb(0 0 0 / 0.2)"],
  "3x": ["0 1px 0 rgb(0 0 0 / 0.075)", "0 1px 1px rgb(0 0 0 / 0.075)", "0 2px 2px rgb(0 0 0 / 0.075)"],
  "4x": ["0 1px 1px rgb(0 0 0 / 0.1)", "0 1px 2px rgb(0 0 0 / 0.1)", "0 2px 4px rgb(0 0 0 / 0.1)"],
  "5x": ["0 1px 2px rgb(0 0 0 / 0.1)", "0 3px 2px rgb(0 0 0 / 0.1)", "0 4px 8px rgb(0 0 0 / 0.1)"],
} satisfies Record<string, string[]>;
