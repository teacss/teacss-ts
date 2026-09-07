import type { Preflight } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";

export const designColors = {
  primary: "var(--color-teal-900)",
  "primary-foreground": "var(--color-background)",
  card: "var(--color-background)",
  "card-foreground": "var(--color-foreground)",
  popover: "var(--color-background)",
  "popover-foreground": "var(--color-foreground)",
  muted: "var(--color-gray-200)",
  "muted-foreground": "var(--color-gray-900)",
  accent: "var(--color-teal-100)",
  "accent-foreground": "var(--color-foreground)",
  neutral: "var(--color-gray-300)",
  "neutral-foreground": "var(--color-gray-950)",
  input: "var(--color-gray-800)",
  ring: "var(--color-primary)",
  destructive: "var(--color-red-900)",
  "destructive-foreground": "var(--color-red-950)",
  success: "var(--color-jade-900)",
  warning: "var(--color-amber-900)",
  "warning-foreground": "var(--color-amber-950)",
  info: "var(--color-blue-900)",
  hover: "var(--color-gray-200)",
  "hover-foreground": "var(--color-foreground)",
  selected: "var(--color-gray-300)",
  "selected-foreground": "var(--color-foreground)",
  placeholder: "var(--color-muted-foreground)",
  readonly: "var(--color-muted)",
  invalid: "var(--color-red-900)",
  "border-strong": "var(--color-gray-600)",
  backdrop: "rgb(0 0 0 / 0.32)",
  "info-background": "var(--color-blue-150)",
  "info-border": "var(--color-blue-500)",
  "info-foreground": "var(--color-blue-950)",
  "success-background": "var(--color-jade-150)",
  "success-border": "var(--color-jade-500)",
  "success-foreground": "var(--color-jade-950)",
  "warning-background": "var(--color-amber-150)",
  "warning-border": "var(--color-amber-500)",
  "destructive-background": "var(--color-red-150)",
  "destructive-border": "var(--color-red-500)",
} satisfies NonNullable<Theme["semanticColors"]>;

export const designVariables = {
  "--size-control-1x": "calc(var(--spacing) * 8)",
  "--size-control-2x": "calc(var(--spacing) * 9)",
  "--size-control-3x": "calc(var(--spacing) * 10)",
  "--size-icon": "calc(var(--spacing) * 4.5)",
  "--focus-width": "2px",
  "--focus-offset": "2px",
  "--opacity-disabled": "0.64",
  "--duration-1x": "150ms",
  "--duration-2x": "200ms",
  "--duration-3x": "300ms",
  "--backdrop-blur": "4px",
};

// Only switch the responsive size when its default was not customized.
// Application CSS can override these zero-specificity preflight declarations.
export const designDensity: Preflight<Theme> = {
  getCSS({ theme }) {
    const breakpoint = theme.breakpoint?.sm;
    if (!breakpoint) return;
    const compact = [
      ["--size-control-1x", "calc(var(--spacing) * 7)"],
      ["--size-control-2x", "calc(var(--spacing) * 8)"],
      ["--size-control-3x", "calc(var(--spacing) * 9)"],
      ["--size-icon", "calc(var(--spacing) * 4)"],
    ];
    const declarations = compact
      .filter(([key]) => theme.preflightBase?.[key] === designVariables[key as keyof typeof designVariables])
      .map(([key, value]) => `${key}:${value};`)
      .join("");
    return declarations ? `@media (min-width:${breakpoint}){:where(:root){${declarations}}}` : undefined;
  },
};
