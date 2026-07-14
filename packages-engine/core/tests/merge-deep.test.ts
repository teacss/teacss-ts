import { expect, it } from "bun:test";
import { mergeDeep } from "@teacss/core";

it("mergeDeep", () => {
  expect(
    mergeDeep<any>(
      {
        foo: true,
        bar: 1,
        arr: [1],
      },
      {
        bar: {},
        arr: [2],
      } as any,
    ),
  ).toMatchInlineSnapshot(`
      {
        "arr": [
          2,
        ],
        "bar": {},
        "foo": true,
      }
    `);

  expect(
    mergeDeep<any>(
      {
        foo: true,
        bar: 1,
        arr: [1],
      },
      {
        bar: {},
        arr: [2],
      } as any,
      true,
    ),
  ).toMatchInlineSnapshot(`
      {
        "arr": [
          1,
          2,
        ],
        "bar": {},
        "foo": true,
      }
    `);
});

it("replaces non-plain object values without flattening them", () => {
  const original = new Date(0);
  const replacement = new Date(1);
  const result = mergeDeep({ value: original }, { value: replacement });

  expect(Object.is(result.value, replacement)).toEqual(true);
});

it("replaces a non-array original with an array patch when array merging is enabled", () => {
  expect(mergeDeep({ value: "original" } as any, { value: ["replacement"] } as any, true)).toEqual({
    value: ["replacement"],
  });
});

it("keeps prototype-shaped patch keys as own data properties", () => {
  const patch = Object.create(null);
  Reflect.set(patch, "__proto__", { __teacss_safe_probe__: true });

  const result = mergeDeep<Record<string, any>>({}, patch);

  expect(Object.getPrototypeOf(result)).toEqual(Object.prototype);
  expect(Object.hasOwn(result, "__proto__")).toEqual(true);
  expect(Reflect.get(result, "__proto__")).toEqual({ __teacss_safe_probe__: true });
  expect(Object.hasOwn(Object.prototype, "__teacss_safe_probe__")).toEqual(false);
});
