import { expect, test } from "bun:test";
import { resolveScreenQuery } from "./screen-core";

test("resolveScreenQuery reads only the selected breakpoint for direct and lt queries", () => {
  let valueReads = 0;
  const breakpoint = Object.defineProperties(
    {},
    {
      sm: {
        enumerable: true,
        get() {
          valueReads++;
          return "640px";
        },
      },
      md: {
        enumerable: true,
        get() {
          valueReads++;
          return "768px";
        },
      },
      lg: {
        enumerable: true,
        get() {
          valueReads++;
          return "1024px";
        },
      },
    },
  ) as Record<string, string>;

  expect(resolveScreenQuery("md", { breakpoint })).toEqual("(min-width: 768px)");
  expect(resolveScreenQuery("lt-md", { breakpoint })).toEqual("(max-width: 767.9px)");
  expect(valueReads).toEqual(2);
});

test("resolveScreenQuery bounds an at- range by real width, not by the bare number", () => {
  // 100rem is 1600px, above lg. Comparing bare numbers ranked it first, so
  // at-xl took md for its neighbour and emitted a range no viewport satisfies.
  const breakpoint = { md: "960px", lg: "1280px", xl: "100rem" };

  expect(resolveScreenQuery("at-md", { breakpoint })).toEqual("(min-width: 960px) and (max-width: 1279.9px)");
  expect(resolveScreenQuery("at-lg", { breakpoint })).toEqual("(min-width: 1280px) and (max-width: calc(100rem - 0.1px))");
  expect(resolveScreenQuery("at-xl", { breakpoint })).toEqual("(min-width: 100rem)");
});

test("resolveScreenQuery skips a breakpoint that spells the same width differently", () => {
  // 48rem and 768px are one width. Bounding either by the other would put the
  // maximum below the minimum, so the range has to reach the next real width.
  const breakpoint = { sm: "768px", md: "48rem", lg: "1280px" };

  expect(resolveScreenQuery("at-sm", { breakpoint })).toEqual("(min-width: 768px) and (max-width: 1279.9px)");
  expect(resolveScreenQuery("at-md", { breakpoint })).toEqual("(min-width: 48rem) and (max-width: 1279.9px)");
  expect(resolveScreenQuery("at-lg", { breakpoint })).toEqual("(min-width: 1280px)");
});

test("resolveScreenQuery leaves a width it cannot resolve statically out of every range", () => {
  // `calc()` and `var()` reach `theme.breakpoint` through `@custom`. They bound
  // nothing, and they no longer reorder the breakpoints that do resolve.
  const breakpoint = { fluid: "calc(40rem + 2px)", sm: "640px", ref: "var(--bp)", lg: "1280px" };

  expect(resolveScreenQuery("at-sm", { breakpoint })).toEqual("(min-width: 640px) and (max-width: 1279.9px)");
  expect(resolveScreenQuery("at-lg", { breakpoint })).toEqual("(min-width: 1280px)");
  expect(resolveScreenQuery("at-fluid", { breakpoint })).toEqual("(min-width: calc(40rem + 2px))");
  expect(resolveScreenQuery("at-ref", { breakpoint })).toEqual("(min-width: var(--bp))");
});

test("resolveScreenQuery emits the same at- range whatever order the theme lists its keys in", () => {
  // The bound is the neighbour's own value, normalized only to find it — so a
  // rem neighbour still bounds the range in rem.
  const ascending = { sm: "640px", md: "48rem", lg: "1280px" };
  const descending = { lg: "1280px", md: "48rem", sm: "640px" };

  expect(resolveScreenQuery("at-sm", { breakpoint: ascending })).toEqual("(min-width: 640px) and (max-width: calc(48rem - 0.1px))");
  expect(resolveScreenQuery("at-sm", { breakpoint: descending })).toEqual("(min-width: 640px) and (max-width: calc(48rem - 0.1px))");

  // Two breakpoints spelling one width tie for the bound; the text settles it,
  // so neither listing order changes the emitted query.
  const tied = { sm: "640px", a: "1280px", b: "80rem" };
  const tiedReversed = { sm: "640px", b: "80rem", a: "1280px" };

  expect(resolveScreenQuery("at-sm", { breakpoint: tied })).toEqual("(min-width: 640px) and (max-width: 1279.9px)");
  expect(resolveScreenQuery("at-sm", { breakpoint: tiedReversed })).toEqual("(min-width: 640px) and (max-width: 1279.9px)");
});

test("resolveScreenQuery bounds a range whose theme uses one unit throughout", () => {
  // Every width shares a unit, so they compare directly even when the unit has
  // no fixed pixel ratio. Restricting comparison to px/rem/em silently dropped
  // the upper bound and leaked the band into every wider viewport.
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "480pt", md: "768pt", lg: "960pt" } })).toEqual("(min-width: 480pt) and (max-width: calc(768pt - 0.1px))");
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "40vw", md: "60vw" } })).toEqual("(min-width: 40vw) and (max-width: calc(60vw - 0.1px))");
  expect(resolveScreenQuery("at-narrow", { breakpoint: { narrow: "30ch", wide: "60ch" } })).toEqual("(min-width: 30ch) and (max-width: calc(60ch - 0.1px))");
});

test("resolveScreenQuery compares an absolute unit against pixels by its fixed ratio", () => {
  // 8in is 768px and 576pt is 768px, so each bounds a pixel breakpoint below it.
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "640px", md: "8in", lg: "1280px" } })).toEqual("(min-width: 640px) and (max-width: calc(8in - 0.1px))");
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "640px", md: "576pt", lg: "1280px" } })).toEqual("(min-width: 640px) and (max-width: calc(576pt - 0.1px))");
});

test("resolveScreenQuery bounds logical viewport and root font unit ranges", () => {
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "9svi", md: "10svi" } })).toEqual("(min-width: 9svi) and (max-width: calc(10svi - 0.1px))");
  expect(resolveScreenQuery("at-sm", { breakpoint: { md: "10dvb", sm: "9dvb" } })).toEqual("(min-width: 9dvb) and (max-width: calc(10dvb - 0.1px))");
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "9rch", md: "10rch" } })).toEqual("(min-width: 9rch) and (max-width: calc(10rch - 0.1px))");
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "9svi", md: "10svb", lg: "100px" } })).toEqual("(min-width: 9svi)");
});

test("resolveScreenQuery treats metric spellings of one width as the same width", () => {
  // The metric ratios do not divide evenly in binary, so converting 1cm and
  // 10mm lands them a ULP apart. Read as different widths they bound each
  // other, and the band's maximum falls below its own minimum.
  expect(resolveScreenQuery("at-a", { breakpoint: { a: "1cm", b: "10mm" } })).toEqual("(min-width: 1cm)");
  expect(resolveScreenQuery("at-b", { breakpoint: { a: "1cm", b: "10mm" } })).toEqual("(min-width: 10mm)");
  expect(resolveScreenQuery("at-a", { breakpoint: { a: "1cm", b: "40q" } })).toEqual("(min-width: 1cm)");
  expect(resolveScreenQuery("at-a", { breakpoint: { a: "2.5cm", b: "25mm" } })).toEqual("(min-width: 2.5cm)");

  // Rounding must not merge widths that genuinely differ: 1cm is not 1in.
  expect(resolveScreenQuery("at-a", { breakpoint: { a: "1cm", b: "1in" } })).toEqual("(min-width: 1cm) and (max-width: calc(1in - 0.1px))");
});

test("resolveScreenQuery reads the signed and exponent forms CSS accepts", () => {
  // Skipping these did not just drop a bound — the range swallowed the
  // breakpoint above it and emitted a band covering two tiers.
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "640px", md: "+768px", lg: "1280px" } })).toEqual("(min-width: 640px) and (max-width: calc(+768px - 0.1px))");
  // The bound keeps the spelling it was written in; only `calcMaxWidthBySize`'s
  // own plain-pixel path reduces it to a literal.
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "640px", md: "1e3px", lg: "1280px" } })).toEqual("(min-width: 640px) and (max-width: calc(1e3px - 0.1px))");
});

test("resolveScreenQuery never bounds a range with a malformed width", () => {
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "0px", typo: "1.2.3px", md: "1024px" } })).toEqual("(min-width: 0px) and (max-width: 1023.9px)");
});

test("resolveScreenQuery excludes overflowing widths from range selection", () => {
  const breakpoint = { sm: "640px", overflow: "1e308in" };
  expect(resolveScreenQuery("at-sm", { breakpoint })).toEqual("(min-width: 640px)");
  expect(resolveScreenQuery("at-overflow", { breakpoint })).toEqual("(min-width: 1e308in)");
  expect(resolveScreenQuery("at-sm", { breakpoint: { sm: "640px", large: "1e308px" } })).toEqual("(min-width: 640px) and (max-width: calc(1e308px - 0.1px))");
});

test("resolveScreenQuery does not let Unicode spaces turn an unknown unit into a range bound", () => {
  const breakpoint = { sm: "640px", typo: "768px\u00a0", lg: "1024px" };
  expect(resolveScreenQuery("at-sm", { breakpoint })).toEqual("(min-width: 640px) and (max-width: 1023.9px)");
  expect(resolveScreenQuery("at-typo", { breakpoint })).toEqual("(min-width: 768px\u00a0)");
});
