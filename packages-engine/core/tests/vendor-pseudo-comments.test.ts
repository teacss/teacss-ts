import { expect, it } from "bun:test";
import { createGenerator } from "../src/generator";

it("isolates vendor pseudo selectors separated from their colon by comments", async () => {
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@vendor") ? { matcher: "plain", selector: (selector) => `${selector}::/**/-moz-color-swatch` } : undefined), (matcher) => (matcher.endsWith("@state") ? { matcher: "plain", selector: (selector) => `${selector}:/* first\nline *//**/-moz-focusring` } : undefined)],
  });

  expect((await generator.generate(["plain", "plain@vendor", "plain@state"], { minify: true, preflights: false })).css).toEqual(".plain{color:red;}.plain\\@state:/* first\nline *//**/-moz-focusring{color:red;}.plain\\@vendor::/**/-moz-color-swatch{color:red;}");
});

it("still isolates commented vendor pseudos after literal backslashes", async () => {
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@vendor") ? { matcher: "plain", selector: () => String.raw`.plain\\:/**/-moz-focusring` } : undefined)],
  });

  expect((await generator.generate(["plain", "plain@vendor"], { minify: true, preflights: false })).css).toEqual(String.raw`.plain{color:red;}.plain\\:/**/-moz-focusring{color:red;}`);
});

it("continues merging ordinary pseudo selectors across adjacent comments", async () => {
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@before") ? { matcher: "plain", selector: (selector) => `${selector}::/**//***/before` } : undefined)],
  });

  expect((await generator.generate(["plain", "plain@before"], { minify: true, preflights: false })).css).toEqual(".plain,.plain\\@before::/**//***/before{color:red;}");
});

it("ignores vendor-like text inside comments and attribute strings", async () => {
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    variants: [(matcher) => (matcher.endsWith("@comment") ? { matcher: "plain", selector: () => ".comment/* :-moz-focusring */" } : undefined), (matcher) => (matcher.endsWith("@attribute") ? { matcher: "plain", selector: () => '.attribute[title="::/**/-moz-color-swatch"]' } : undefined)],
  });

  expect((await generator.generate(["plain", "plain@comment", "plain@attribute"], { minify: true, preflights: false })).css).toEqual('.attribute[title="::/**/-moz-color-swatch"],.comment/* :-moz-focusring */,.plain{color:red;}');
});
