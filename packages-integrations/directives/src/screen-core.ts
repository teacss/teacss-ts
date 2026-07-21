import { calcMaxWidthBySize } from "@teacss/rule-helpers";

interface ScreenTheme {
  breakpoint?: Record<string, string>;
  breakpoints?: Record<string, string>;
}

/** Resolve an `@screen` value to the media-query condition shared by CSS adapters. */
export function resolveScreenQuery(rawBreakpoint: string, theme: object): string | undefined {
  let breakpointName = rawBreakpoint.trim();
  if (!breakpointName) return;

  let prefix = "";
  const match = breakpointName.match(/^(?:(lt|at)-)?([\w-]+)$/);
  if (match) {
    prefix = match[1];
    breakpointName = match[2];
  }

  const { breakpoint, breakpoints } = theme as ScreenTheme;
  const sizes = breakpoint ?? breakpoints ?? {};
  if (prefix !== "at") {
    if (!Object.hasOwn(sizes, breakpointName)) throw new Error(`breakpoint ${breakpointName} not found`);
    const size = sizes[breakpointName];
    if (prefix === "lt") return `(max-width: ${calcMaxWidthBySize(size)})`;
    return `(min-width: ${size})`;
  }

  const entries = Object.entries(sizes).sort((left, right) => Number.parseFloat(left[1]) - Number.parseFloat(right[1]));
  const index = entries.findIndex(([name]) => name === breakpointName);
  if (index < 0) throw new Error(`breakpoint ${breakpointName} not found`);

  const size = entries[index][1];
  return `(min-width: ${size})${entries[index + 1] ? ` and (max-width: ${calcMaxWidthBySize(entries[index + 1][1])})` : ""}`;
}
