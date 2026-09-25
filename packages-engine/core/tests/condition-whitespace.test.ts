import { expect, it } from "bun:test";
import { buildConditionSelector, parseConditions, resolveConditions } from "../src/condition";
import { createConditionVariant } from "../src/condition-variant";
import { createGenerator } from "../src/generator";
import { isValidTargetSelector } from "../src/utils/selector-target";

function selector(condition: string): string {
  const result = resolveConditions(parseConditions([condition]));
  expect(result.unresolved).toEqual([]);
  return buildConditionSelector(".probe", result.resolved).selector;
}

it("preserves non-ASCII identifier characters that JavaScript calls whitespace", () => {
  expect(selector(".a\u00a0b")).toEqual(".probe.a\u00a0b");
  expect(selector("#a\u2003b")).toEqual(".probe#a\u2003b");
  expect(selector("!.a\u2028b")).toEqual(".probe:not(.a\u2028b)");
  expect(selector("_.a\u2029b")).toEqual(".probe .a\u2029b");
  expect(selector(">a\ufeffb")).toEqual(".probe > a\ufeffb");
});

it("still rejects CSS whitespace and top-level structural separators", () => {
  expect(resolveConditions(parseConditions([".a b"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a\tb"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a\nb"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a\rb"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a\fb"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a,.b"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a;b"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a{b}"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a>b"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a+b"])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions([".a~b"])).resolved).toEqual([]);
});

it("generates self and target rules with non-ASCII identifier characters", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const token = "probe:test@.a b";
  const self = await generator.generate([token], { minify: true, preflights: false });
  const target = await generator.generate(["probe:test@_.a b"], { minify: true, preflights: false });

  expect([...self.matched]).toEqual([token]);
  expect(self.css).toEqual(".probe\\:test\\@\\.a b.a b{color:red;}");
  expect(target.css).toEqual(".probe\\:test\\@_\\.a b .a b{color:red;}");
});

it("rejects raw CSS newlines inside structural strings", () => {
  expect(isValidTargetSelector('[title="a\nb"]')).toEqual(false);
  expect(isValidTargetSelector("[title='a\rb']")).toEqual(false);
  expect(isValidTargetSelector('[title="a\fb"]')).toEqual(false);
  expect(resolveConditions(parseConditions(['.a[title="a\nb"]'])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(['_li[title="a\rb"]'])).resolved).toEqual([]);
  expect(resolveConditions(parseConditions(['::slotted([title="a\fb"])'])).resolved).toEqual([]);
});

it("preserves string continuations, escapes, tabs, and non-ASCII line separators", () => {
  expect(selector('.a[title="a\\\nb"]')).toEqual('.probe.a[title="a\\\nb"]');
  expect(selector('.a[title="a\\\rb"]')).toEqual('.probe.a[title="a\\\rb"]');
  expect(selector('.a[title="a\\\r\nb"]')).toEqual('.probe.a[title="a\\\r\nb"]');
  expect(selector('.a[title="a\\\fb"]')).toEqual('.probe.a[title="a\\\fb"]');
  expect(selector('.a[title="a\\a b"]')).toEqual('.probe.a[title="a\\a b"]');
  expect(selector('.a[title="a\\a\nb"]')).toEqual('.probe.a[title="a\\a\nb"]');
  expect(selector('.a[title="a\\00000a\r\nb"]')).toEqual('.probe.a[title="a\\00000a\r\nb"]');
  expect(selector('.a[title="a\tb\u2028c"]')).toEqual('.probe.a[title="a\tb\u2028c"]');
});

it("keeps malformed strings out of merged valid rules", async () => {
  const generator = await createGenerator({
    variants: [createConditionVariant([])],
    rules: [["probe:test", { color: "red" }]],
  });
  const result = await generator.generate(["probe:test", 'probe:test@_li[title="a\nb"]'], { minify: true, preflights: false });

  expect([...result.matched]).toEqual(["probe:test"]);
  expect(result.css).toEqual(".probe\\:test{color:red;}");
});

it("handles long escaped strings without whole-string backtracking", () => {
  const value = "\\abcdef ".repeat(100_000);
  expect(isValidTargetSelector(`[title="${value}"]`)).toEqual(true);
  expect(isValidTargetSelector(`[title="${value}]`)).toEqual(false);
});
