import { type ComparableWidth, comparableWidth } from "@teacss/core";
import { calcMaxWidthBySize } from "@teacss/rule-helpers";

interface ScreenTheme {
  breakpoint?: Record<string, string>;
  breakpoints?: Record<string, string>;
}

/** A theme value reduced to the scale it compares on, via the generator's own rules. */
function breakpointWidth(size: unknown): ComparableWidth | undefined {
  return typeof size === "string" ? (comparableWidth(size) ?? undefined) : undefined;
}

/** Resolve an `@screen` value to the media-query condition shared by CSS adapters. */
export function resolveScreenQuery(rawBreakpoint: string, theme: object): string | undefined {
  let breakpointName = rawBreakpoint.replace(/\/\*[\s\S]*?\*\//g, "").trim();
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

  const entries = Object.entries(sizes);
  const selected = entries.find(([name]) => name === breakpointName);
  if (!selected) throw new Error(`breakpoint ${breakpointName} not found`);

  // `at-` bounds a breakpoint by the next one above it. Take the narrowest width
  // strictly greater than this one rather than sorting and stepping to the
  // neighbour: two spellings of one width (`768px` and `48rem`) tie under every
  // comparator, and a tie read as "next" bounds the range below its own
  // minimum. A value that is not a length bounds nothing, so it also cannot
  // displace a real breakpoint the way sorting on its `NaN` key did — that
  // reordered the whole map by the order its keys happened to be written in.
  const size = selected[1];
  const width = breakpointWidth(size);
  let bound: string | undefined;
  let boundWidth: ComparableWidth | undefined;

  if (width !== undefined) {
    for (const [name, candidate] of entries) {
      if (name === breakpointName) continue;
      const candidateWidth = breakpointWidth(candidate);
      if (candidateWidth === undefined || candidateWidth.unit !== width.unit || candidateWidth.value <= width.value) continue;
      if (boundWidth !== undefined) {
        if (candidateWidth.value > boundWidth.value) continue;
        // Two spellings of the same width: settle on the text so the emitted
        // query does not depend on which one the theme happens to list first.
        if (candidateWidth.value === boundWidth.value && candidate >= (bound as string)) continue;
      }
      bound = candidate;
      boundWidth = candidateWidth;
    }
  }

  return `(min-width: ${size})${bound === undefined ? "" : ` and (max-width: ${calcMaxWidthBySize(bound)})`}`;
}
