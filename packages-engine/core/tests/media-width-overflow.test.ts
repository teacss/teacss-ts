import { expect, it } from "bun:test";
import { comparableWidth, compareParentAtRules, createGenerator } from "../src/generator";

it("does not expose infinite widths after absolute-unit conversion", () => {
  expect(comparableWidth("1e308in")).toEqual(null);
  expect(comparableWidth("-1e308rem")).toEqual(null);
  expect(comparableWidth("2e306in")).toEqual(null);
  expect(comparableWidth("1e309px")).toEqual(null);
  expect(comparableWidth("1e309vw")).toEqual(null);
});

it("retains finite widths when only the rounding intermediate overflows", () => {
  expect(comparableWidth("1e308px")).toEqual({ unit: "px", value: 1e308 });
  expect(comparableWidth("-1e308px")).toEqual({ unit: "px", value: -1e308 });
  expect(comparableWidth("1e302in")).toEqual({ unit: "px", value: 1e302 * 96 });
  expect(comparableWidth("1e308vw")).toEqual({ unit: "vw", value: 1e308 });
  expect(comparableWidth("1cm")).toEqual(comparableWidth("10mm"));
});

it("skips an overflowing bound before reading a finite bound", async () => {
  const lower = "@media (min-width: 1e308in) and (min-width: 9px)";
  const higher = "@media (min-width: 10px)";
  expect(compareParentAtRules(new Map(), lower, higher) < 0).toEqual(true);
  expect(compareParentAtRules(new Map(), higher, lower) > 0).toEqual(true);
  const generator = await createGenerator({
    rules: [["x:test", { color: "red" }]],
    variants: [(matcher) => ({ matcher: "x:test", parent: matcher === "lower:test" ? lower : higher })],
  });
  const expected = `${lower}{.lower\\:test{color:red;}}${higher}{.higher\\:test{color:red;}}`;
  expect((await generator.generate(["higher:test", "lower:test"], { minify: true, preflights: false })).css).toEqual(expected);
  expect((await generator.generate(["lower:test", "higher:test"], { minify: true, preflights: false })).css).toEqual(expected);
});
