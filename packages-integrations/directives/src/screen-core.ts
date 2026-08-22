import { calcMaxWidthBySize, numberWithUnitRE } from "@teacss/rule-helpers";

interface ScreenTheme {
  breakpoint?: Record<string, string>;
  breakpoints?: Record<string, string>;
}

interface BreakpointWidth {
  unit: string;
  value: number;
}

/**
 * Units that convert to a pixel count no viewport can change, so widths written
 * in any of them compare against each other. The absolute ratios are the ones
 * CSS Values 4 fixes; `rem` and `em` join them because Media Queries 4 resolves
 * a relative unit against the *initial* `font-size` — never a declaration on
 * the page — which makes them one unit here and 16 the only ratio available.
 */
const PX_PER_UNIT: Record<string, number> = {
  px: 1,
  rem: 16,
  em: 16,
  in: 96,
  pt: 96 / 72,
  pc: 16,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  q: 96 / 101.6,
};

/**
 * Comparable width for a breakpoint value, or `undefined` when the value is not
 * a CSS length at all — `calc()`, `var()`, and anything malformed.
 *
 * A width carries the unit it compares in: everything with a fixed pixel ratio
 * normalizes to `px`, and every other unit — `vw`, `ch`, `%`, container units —
 * compares only against its own kind, because nothing here knows the viewport
 * or the font those resolve against.
 */
function breakpointWidth(size: unknown): BreakpointWidth | undefined {
  if (typeof size !== "string") return undefined;
  const length = numberWithUnitRE.exec(size.trim());
  if (!length) return undefined;
  const value = Number.parseFloat(length[1]);
  if (!Number.isFinite(value)) return undefined;
  const unit = (length[2] ?? "px").toLowerCase();
  const ratio = PX_PER_UNIT[unit];
  if (ratio === undefined) return { unit, value };
  // Round the converted width before anyone compares it. The metric ratios do
  // not divide evenly in binary, so `1cm` and `10mm` — one width written two
  // ways — land a single ULP apart, and an unrounded comparison reads the
  // second as wider than the first and bounds a range below where it starts.
  return { unit: "px", value: Math.round(value * ratio * 1e6) / 1e6 };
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
  let boundWidth: BreakpointWidth | undefined;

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
