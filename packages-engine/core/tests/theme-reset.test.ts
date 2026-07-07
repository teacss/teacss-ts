import { expect, it } from "bun:test";
import { mergeDeep } from "@teacss/core";

// #15 — theme category replacement via `$reset`.

it("mergeDeep $reset: deep-merges a category by default (other shades preserved)", () => {
  const base = { paletteColors: { red: { "06": "#a00", "07": "#900" } } };
  const patch = { paletteColors: { red: { "06": "#f00" } } };
  expect(mergeDeep<any>(base, patch as any)).toEqual({ paletteColors: { red: { "06": "#f00", "07": "#900" } } });
});

it("mergeDeep $reset: a nested value with $reset replaces that subtree", () => {
  const base = { paletteColors: { red: { "06": "#a00", "07": "#900" } } };
  const patch = { paletteColors: { red: { $reset: true, "06": "#f00" } } };
  expect(mergeDeep<any>(base, patch as any)).toEqual({ paletteColors: { red: { "06": "#f00" } } });
});

it("mergeDeep $reset: one level up replaces the whole category", () => {
  const base = { paletteColors: { red: { "06": "#a00" }, blue: { "06": "#00a" } } };
  const patch = { paletteColors: { $reset: true, green: { "06": "#0a0" } } };
  expect(mergeDeep<any>(base, patch as any)).toEqual({ paletteColors: { green: { "06": "#0a0" } } });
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
