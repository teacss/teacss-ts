import { expect, test } from "bun:test";
import { createGenerator } from "./generator";

test("equivalent tokens keep longer descendant class names distinct", async () => {
  const generator = await createGenerator({
    rules: [[/^(one|two):test$/, () => ({ color: "red" })]],
    variants: [(matcher) => ({ matcher, selector: (selector) => `${selector} ${selector}-child` })],
  });
  await generator.generate(["one:test", "two:test"]);
  expect(generator.getCachedEquivalentTokens("one:test")).toEqual(["one:test"]);
});

test("equivalent tokens keep Unicode and escaped identifier continuations distinct", async () => {
  const generator = await createGenerator({
    rules: [[/^(one|two):test$/, () => ({ color: "red" })]],
    variants: [(matcher) => ({ matcher, selector: (selector) => `${selector} ${selector}中, ${selector} ${selector}\\:child` })],
  });
  await generator.generate(["one:test", "two:test"]);
  expect(generator.getCachedEquivalentTokens("one:test")).toEqual(["one:test"]);
});

test("equivalent tokens do not normalize class-shaped attribute values", async () => {
  const generator = await createGenerator({
    rules: [[/^(one|two):test$/, () => ({ color: "red" })]],
    variants: [(matcher) => ({ matcher, selector: (selector) => `${selector}[data-label="${selector}"]` })],
  });
  await generator.generate(["one:test", "two:test"]);
  expect(generator.getCachedEquivalentTokens("one:test")).toEqual(["one:test"]);
});

test("equivalent tokens do not normalize escaped dots inside other class names", async () => {
  const generator = await createGenerator({
    rules: [[/^(one|two):test$/, () => ({ color: "red" })]],
    variants: [(matcher) => ({ matcher, selector: (selector) => `${selector} .prefix\\${selector}` })],
  });
  await generator.generate(["one:test", "two:test"]);
  expect(generator.getCachedEquivalentTokens("one:test")).toEqual(["one:test"]);
});

test("equivalent tokens still normalize full classes in functional selectors", async () => {
  const generator = await createGenerator({
    rules: [[/^(one|two):test$/, () => ({ color: "red" })]],
    variants: [(matcher) => ({ matcher, selector: (selector) => `:is(${selector}):not(.other) > ${selector}:hover` })],
  });
  await generator.generate(["one:test", "two:test"]);
  expect(generator.getCachedEquivalentTokens("one:test")).toEqual(["one:test", "two:test"]);
});

test("equivalent tokens ignore quote and bracket characters inside comments", async () => {
  const generator = await createGenerator({
    rules: [[/^(one|two):test$/, () => ({ color: "red" })]],
    variants: [(matcher) => ({ matcher, selector: (selector) => `/* "[ */ :is(${selector})` })],
  });
  await generator.generate(["one:test", "two:test"]);
  expect(generator.getCachedEquivalentTokens("one:test")).toEqual(["one:test", "two:test"]);
});

test("equivalent tokens still normalize complete attributify subjects", async () => {
  const generator = await createGenerator({
    shortcuts: [[/^\[tone="(one|two)"\]$/, () => [{ color: "red" }]]],
    variants: [(matcher) => ({ matcher, selector: (selector) => `:is(${selector}):hover` })],
  });
  await generator.generate(['[tone="one"]', '[tone="two"]']);
  expect(generator.getCachedEquivalentTokens('[tone="one"]')).toEqual(['[tone="one"]', '[tone="two"]']);
});
