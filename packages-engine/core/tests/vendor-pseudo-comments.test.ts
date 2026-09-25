import { expect, it } from "bun:test";
import { createGenerator } from "../src/generator";

it("isolates vendor pseudo selectors separated from their colon by comments", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@vendor") ? { matcher: "plain:test", selector: (selector) => `${selector}::/**/-moz-color-swatch` } : undefined), (matcher) => (matcher.endsWith("@state") ? { matcher: "plain:test", selector: (selector) => `${selector}:/* first\nline *//**/-moz-focusring` } : undefined)],
  });

  expect((await generator.generate(["plain:test", "plain:test@vendor", "plain:test@state"], { minify: true, preflights: false })).css).toEqual(".plain\\:test{color:red;}.plain\\:test\\@state:/* first\nline *//**/-moz-focusring{color:red;}.plain\\:test\\@vendor::/**/-moz-color-swatch{color:red;}");
});

it("still isolates commented vendor pseudos after literal backslashes", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@vendor") ? { matcher: "plain:test", selector: () => String.raw`.plain\:test\\:/**/-moz-focusring` } : undefined)],
  });

  expect((await generator.generate(["plain:test", "plain:test@vendor"], { minify: true, preflights: false })).css).toEqual(String.raw`.plain\:test{color:red;}.plain\:test\\:/**/-moz-focusring{color:red;}`);
});

it("continues merging ordinary pseudo selectors across adjacent comments", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@before") ? { matcher: "plain:test", selector: (selector) => `${selector}::/**//***/before` } : undefined)],
  });

  expect((await generator.generate(["plain:test", "plain:test@before"], { minify: true, preflights: false })).css).toEqual(".plain\\:test,.plain\\:test\\@before::/**//***/before{color:red;}");
});

it("ignores vendor-like text inside comments and attribute strings", async () => {
  const generator = await createGenerator({
    rules: [["plain:test", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@comment") ? { matcher: "plain:test", selector: () => ".comment/* :-moz-focusring */" } : undefined), (matcher) => (matcher.endsWith("@attribute") ? { matcher: "plain:test", selector: () => '.attribute[title="::/**/-moz-color-swatch"]' } : undefined)],
  });

  expect((await generator.generate(["plain:test", "plain:test@comment", "plain:test@attribute"], { minify: true, preflights: false })).css).toEqual('.attribute[title="::/**/-moz-color-swatch"],.comment/* :-moz-focusring */,.plain\\:test{color:red;}');
});
