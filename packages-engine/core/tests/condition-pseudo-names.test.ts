import { expect, it } from "bun:test";
import { parseConditions, resolveConditions } from "../src/condition";
import { createConditionVariant } from "../src/condition-variant";
import { createGenerator } from "../src/generator";

it("rejects pseudo-element names that cannot start CSS identifiers", () => {
  expect(resolveConditions(parseConditions(["::5"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(["::-5"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(["::-"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(["::/**/5"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([">li::5"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".active::-5"])).resolved).toEqual([]);
});

it("keeps valid named pseudo-elements independent of preset vocabulary", () => {
  expect(resolveConditions(parseConditions(["::--custom"])).resolved).toEqual([{ pseudoElement: "::--custom" }]);
  expect(resolveConditions(parseConditions(["::-webkit-scrollbar"])).resolved).toEqual([{ pseudoElement: "::-webkit-scrollbar" }]);
  expect(resolveConditions(parseConditions(["::非标准"])).resolved).toEqual([{ pseudoElement: "::非标准" }]);
  expect(resolveConditions(parseConditions([String.raw`::\-webkit-scrollbar`])).resolved).toEqual([{ pseudoElement: String.raw`::\-webkit-scrollbar` }]);
});

it("rejects structural conditions with anything but pseudo-classes after the pseudo-element", () => {
  for (const condition of ["::before.x", "::before#y", "::before[x]", ">a::before[x]", ".a::before.x", "::part(x).y", ".a:before.x"]) {
    expect(resolveConditions(parseConditions([condition])).resolved).toEqual([]);
  }
  expect(resolveConditions(parseConditions(["::part(x):hover"])).resolved).toEqual([{ pseudoElement: "::part(x):hover" }]);
  expect(resolveConditions(parseConditions([">a::after/**/:focus/**/"])).resolved).toEqual([{ combinator: " > a", pseudoElement: "::after/**/:focus/**/" }]);
});

it("does not merge malformed pseudo-element names with valid generated rules", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const result = await generator.generate(["probe:test", "probe:test@::5", "probe:test@>li::-5", "probe:test@.active::-"], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["probe:test"]);
  expect(result.css).toEqual(".probe\\:test{color:red;}");
});
