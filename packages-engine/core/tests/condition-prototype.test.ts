import { expect, it } from "bun:test";
import { buildConditionSelector, createConditionVariant, createGenerator, parseConditions, type ResolveConditionsResult, resolveConditions } from "../src/index";

it("retains bracketed targets and resolver contributions through inherited numeric setters", () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const conditions = parseConditions([">input[type=text]", "ready"]);
  let result: ResolveConditionsResult | undefined;
  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    result = resolveConditions(conditions, [(condition) => (condition.value === "ready" ? { suffix: ":hover" } : undefined)]);
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else Reflect.deleteProperty(Array.prototype, "0");
  }
  expect(result?.unresolved).toEqual([]);
  expect(buildConditionSelector(".test", result!.resolved)).toEqual({ selector: ".test:hover > input[type=text]", parents: [] });
});

it("retains invalid and unknown conditions in the unresolved list through inherited numeric setters", () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const conditions = parseConditions(["!>li", "unknown"]);
  let result: ResolveConditionsResult | undefined;
  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    result = resolveConditions(conditions);
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else Reflect.deleteProperty(Array.prototype, "0");
  }
  expect(result).toEqual({ resolved: [], unresolved: conditions });
});

it("generates a supported pseudo-element chain through inherited numeric setters", async () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const generator = await createGenerator({ variants: [createConditionVariant([])], rules: [["test:test", { color: "red" }]] });
  let css = "";
  try {
    Object.defineProperty(Array.prototype, "0", { configurable: true, set() {} });
    css = (await generator.generate(["test:test@::part(tab)::before"], { minify: true, preflights: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else Reflect.deleteProperty(Array.prototype, "0");
  }
  expect(css).toEqual(".test\\:test\\@\\:\\:part\\(tab\\)\\:\\:before::part(tab)::before{color:red;}");
});
