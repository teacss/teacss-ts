import { expect, it } from "bun:test";
import { createGenerator } from "../src/index";
import { boundedEditDistance, diagnoseUnmatchedToken, type SuggestionSource } from "../src/utils/unmatched-diagnostics";

function withNumericSetter<T>(index: string, run: () => T): T {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, index);
  try {
    Object.defineProperty(Array.prototype, index, { configurable: true, set() {} });
    return run();
  } finally {
    if (previous) Object.defineProperty(Array.prototype, index, previous);
    else Reflect.deleteProperty(Array.prototype, index);
  }
}

it("preserves diagnostic ranking and suggestion output through numeric setters", () => {
  const config: SuggestionSource = {
    rulesStaticMap: { "display:block": ["display:block", { display: "block" }] },
    rulesDynamic: [],
  };
  const known = withNumericSetter("0", () => diagnoseUnmatchedToken("display:blok", config));
  const unknown = withNumericSetter("0", () => diagnoseUnmatchedToken("displai:block", config));
  expect(known).toEqual(["display:block"]);
  expect(unknown).toEqual(["display:block"]);
});

it("computes edit distance without inheriting numeric row values", () => {
  const near = withNumericSetter("1", () => boundedEditDistance("blok", "block", 2));
  const far = withNumericSetter("1", () => boundedEditDistance("red", "blue", 2));
  expect(near).toEqual(1);
  expect(far).toEqual(Number.POSITIVE_INFINITY);
});

it("expands explicit grouped tokens through numeric setters", async () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const generator = await createGenerator({
    rules: [
      ["a:test", { color: "red" }],
      ["b:test", { color: "blue" }],
    ],
  });
  let css = "";
  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    css = (await generator.generate(["{a:test;b:test}"], { minify: true, preflights: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else Reflect.deleteProperty(Array.prototype, "0");
  }
  expect(css).toEqual(".a\\:test{color:red;}.b\\:test{color:blue;}");
});
