import { expect, it } from "bun:test";
import { buildDynamicIndex, dynamicRuleKeys } from "../src/dynamic-index";
import { createGenerator, type DynamicRule } from "../src/index";

it("preserves enumerated prefixes and bucket order through numeric prototype setters", () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const fallback: DynamicRule = [/./, () => ({ color: "red" })];
  const keyed: DynamicRule = [/^tone-(a|b)[xy]:(.+)$/, () => ({ color: "blue" })];
  let keys: string[] | null = null;
  let index: ReturnType<typeof buildDynamicIndex> | undefined;
  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    keys = dynamicRuleKeys(keyed);
    index = buildDynamicIndex([fallback, keyed]);
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else Reflect.deleteProperty(Array.prototype, "0");
  }

  expect(keys).toEqual(["tone-ax", "tone-ay", "tone-bx", "tone-by"]);
  expect(index?.fallback).toEqual([fallback]);
  expect(index?.map.get("tone-ax")).toEqual([fallback, keyed]);
  expect(index?.map.get("tone-by")).toEqual([fallback, keyed]);
});

it("does not drop a dynamic match while an inherited numeric setter is installed", async () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const generator = await createGenerator({ rules: [[/^tone:(.+)$/, ([, color]) => ({ color })]] });
  let css = "";
  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    const result = await generator.generate(["tone:blue"], { minify: true, preflights: false });
    css = result.css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else Reflect.deleteProperty(Array.prototype, "0");
  }

  expect(css).toEqual(".tone\\:blue{color:blue;}");
});
