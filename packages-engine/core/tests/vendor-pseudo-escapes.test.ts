import { expect, it } from "bun:test";
import { createGenerator } from "../src/generator";

it("isolates vendor pseudo names with escaped hyphens or letters", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [
      (matcher) => (matcher.endsWith("@hyphen") ? { matcher: "plain:test", selector: () => String.raw`.hyphen::\-moz-color-swatch` } : undefined),
      (matcher) => (matcher.endsWith("@letter") ? { matcher: "plain:test", selector: () => String.raw`.letter::-\6d oz-color-swatch` } : undefined),
      (matcher) => (matcher.endsWith("@hex") ? { matcher: "plain:test", selector: () => String.raw`.hex::/**/\00002d\00006doz-color-swatch` } : undefined),
    ],
  });

  expect((await generator.generate(["plain:test", "plain:test@hyphen", "plain:test@letter", "plain:test@hex"], { minify: true, preflights: false })).css).toEqual(
    String.raw`.hex::/**/\00002d\00006doz-color-swatch{color:red;}.hyphen::\-moz-color-swatch{color:red;}.letter::-\6d oz-color-swatch{color:red;}.plain\:test{color:red;}`,
  );
});

it("consumes a hex escape's whitespace terminator before the next name character", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@vendor") ? { matcher: "plain:test", selector: () => ".vendor::\\2d\r\n\\4d oz-color-swatch" } : undefined)],
  });

  expect((await generator.generate(["plain:test", "plain:test@vendor"], { minify: true, preflights: false })).css).toEqual(".plain\\:test{color:red;}.vendor::\\2d\r\n\\4d oz-color-swatch{color:red;}");
});

it("continues merging escaped standard pseudo names", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@before") ? { matcher: "plain:test", selector: () => String.raw`.before::\62 efore` } : undefined)],
  });

  expect((await generator.generate(["plain:test", "plain:test@before"], { minify: true, preflights: false })).css).toEqual(String.raw`.before::\62 efore,.plain\:test{color:red;}`);
});

it("does not treat a hex-escaped class-name colon as a pseudo delimiter", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@escaped") ? { matcher: "plain:test", selector: () => String.raw`.escaped\3a-moz-focusring` } : undefined)],
  });

  expect((await generator.generate(["plain:test", "plain:test@escaped"], { minify: true, preflights: false })).css).toEqual(String.raw`.escaped\3a-moz-focusring,.plain\:test{color:red;}`);
});
