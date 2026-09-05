import { expect, it } from "bun:test";
import { createGenerator, mergeDeep } from "@teacss/core";

// Theme category replacement via `$reset`.

it("mergeDeep $reset: strips nested markers from newly introduced plain branches", () => {
  const patch = { custom: { nested: { $reset: true, value: 1 } } };

  expect(mergeDeep<Record<string, unknown>>({}, patch)).toEqual({ custom: { nested: { value: 1 } } });
  expect(patch).toEqual({ custom: { nested: { $reset: true, value: 1 } } });
});

it("mergeDeep $reset: cleans replacement objects even when the old value is scalar", () => {
  const patch = { custom: { nested: { $reset: false, value: 1 }, entries: [{ $reset: true, value: 2 }] } };

  expect(mergeDeep<Record<string, unknown>>({ custom: "old" }, patch)).toEqual({ custom: { nested: { value: 1 }, entries: [{ value: 2 }] } });
});

it("resolved themes do not expose reset directives in a new custom category", async () => {
  const generator = await createGenerator<Record<string, unknown>>({ theme: { custom: { nested: { $reset: true, value: 1 } } } });

  expect(generator.config.theme).toEqual({ custom: { nested: { value: 1 } } });
});

it("mergeDeep $reset: deep-merges a category by default (other shades preserved)", () => {
  const base = { colors: { red: { "06": "#a00", "07": "#900" } } };
  const patch = { colors: { red: { "06": "#f00" } } };
  expect(mergeDeep<any>(base, patch as any)).toEqual({ colors: { red: { "06": "#f00", "07": "#900" } } });
});

it("mergeDeep $reset: a nested value with $reset replaces that subtree", () => {
  const base = { colors: { red: { "06": "#a00", "07": "#900" } } };
  const patch = { colors: { red: { $reset: true, "06": "#f00" } } };
  expect(mergeDeep<any>(base, patch as any)).toEqual({ colors: { red: { "06": "#f00" } } });
});

it("mergeDeep $reset: one level up replaces the whole category", () => {
  const base = { colors: { red: { "06": "#a00" }, blue: { "06": "#00a" } } };
  const patch = { colors: { $reset: true, green: { "06": "#0a0" } } };
  expect(mergeDeep<any>(base, patch as any)).toEqual({ colors: { green: { "06": "#0a0" } } });
});

it("mergeDeep $reset: strips the $reset marker recursively from the replacement", () => {
  const base = { a: { keep: 1 } };
  const patch = { a: { $reset: true, nested: { $reset: true, x: 1 } } };
  const out = mergeDeep<any>(base, patch as any);
  expect(out).toEqual({ a: { nested: { x: 1 } } });
  expect("$reset" in out.a).toBe(false);
  expect("$reset" in out.a.nested).toBe(false);
});

it("mergeDeep $reset: on the top-level patch replaces the whole object", () => {
  expect(mergeDeep<any>({ a: 1, b: 2 }, { $reset: true, c: 3 } as any)).toEqual({ c: 3 });
});

it("mergeDeep $reset: preserves enumerable symbol keys in replacement subtrees", () => {
  const key = Symbol("theme");

  expect(mergeDeep<any>({ nested: { old: true } }, { nested: { $reset: true, [key]: "value" } } as any)).toEqual({
    nested: { [key]: "value" },
  });
});

it("mergeDeep $reset: ignores an inherited reset marker", () => {
  const descriptor = Object.getOwnPropertyDescriptor(Object.prototype, "$reset");
  let result: Record<string, unknown>;

  try {
    Object.defineProperty(Object.prototype, "$reset", { value: true, configurable: true });
    result = mergeDeep({ keep: true } as any, { add: true } as any);
  } finally {
    if (descriptor) Object.defineProperty(Object.prototype, "$reset", descriptor);
    else delete (Object.prototype as any).$reset;
  }

  expect(result!).toEqual({ keep: true, add: true });
});
