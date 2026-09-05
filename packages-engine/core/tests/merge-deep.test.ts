import { expect, it } from "bun:test";
import { mergeDeep } from "@teacss/core";

it("consumes a replacement marker without reading its accessor again", () => {
  let reads = 0;
  const patch = {
    get $reset() {
      reads++;
      if (reads > 1) throw new Error("reset marker read twice");
      return true;
    },
    replacement: true,
  };

  expect(mergeDeep<Record<string, unknown>>({ previous: true }, patch)).toEqual({ replacement: true });
  expect(reads).toEqual(1);
});

it("uses a nested reset marker's first value when deciding whether to merge", () => {
  let reads = 0;
  const patch = {
    theme: {
      get $reset() {
        return ++reads > 1;
      },
      extra: true,
    },
  };

  expect(mergeDeep<Record<string, unknown>>({ theme: { previous: true } }, patch)).toEqual({ theme: { previous: true, extra: true } });
  expect(reads).toEqual(1);
});

it("merges the captured original value without reading its getter twice", () => {
  let reads = 0;
  const original = {
    get theme() {
      reads++;
      return { value: reads };
    },
  };

  const result = mergeDeep<Record<string, unknown>>(original, { theme: { extra: true } });

  expect(result).toEqual({ theme: { value: 1, extra: true } });
  expect(reads).toEqual(1);
});

it("does not promote a non-enumerable original value when its key is patched", () => {
  let reads = 0;
  const original = Object.defineProperty({ visible: true }, "theme", {
    get() {
      reads++;
      return { hidden: true };
    },
  });

  const result = mergeDeep<Record<string, unknown>>(original, { theme: { extra: true } });

  expect(result).toEqual({ visible: true, theme: { extra: true } });
  expect(reads).toEqual(0);
});

it("uses the original snapshot even if a patch getter replaces a source branch", () => {
  const original = { theme: { value: 1 } };
  const patch = {
    get theme() {
      original.theme = { value: 2 };
      return { extra: true };
    },
  };

  expect(mergeDeep<Record<string, unknown>>(original, patch)).toEqual({ theme: { value: 1, extra: true } });
  expect(original).toEqual({ theme: { value: 2 } });
});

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

it("replaces top-level primitive and non-plain values atomically", () => {
  const replacement = new Date(1);

  expect(mergeDeep<number>(1, 2)).toEqual(2);
  expect(mergeDeep<string>("before", "after")).toEqual("after");
  expect(Object.is(mergeDeep(new Date(0), replacement), replacement)).toEqual(true);
});

it("preserves enumerable symbol keys while merging", () => {
  const key = Symbol("theme");

  expect(mergeDeep<Record<PropertyKey, unknown>>({ visible: true }, { [key]: "value" })).toEqual({ visible: true, [key]: "value" });
});

it("replaces a non-array original with an array patch when array merging is enabled", () => {
  expect(mergeDeep({ value: "original" } as any, { value: ["replacement"] } as any, true)).toEqual({
    value: ["replacement"],
  });
});

it("copies newly introduced array patches instead of retaining the caller's array", () => {
  const patch = { values: ["authored"] };
  const result = mergeDeep<{ values?: string[] }>({}, patch);

  patch.values.push("later");

  expect(result).toEqual({ values: ["authored"] });
  expect(patch).toEqual({ values: ["authored", "later"] });
});

it("normalizes sparse array patches when replacing non-array values", () => {
  const values = new Array<string>(2);
  values[1] = "authored";
  Object.setPrototypeOf(values, Object.assign([], { 0: "inherited" }));

  expect(mergeDeep<Record<string, unknown>>({}, { values })).toEqual({ values: ["authored"] });
  expect(mergeDeep<Record<string, unknown>>({ values: "old" }, { values }, true)).toEqual({ values: ["authored"] });
  expect(values.length).toEqual(2);
  expect(Object.hasOwn(values, 0)).toEqual(false);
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

it("does not inherit patch items removed by an earlier array getter", () => {
  const values = ["authored", "removed", "last"];
  Object.setPrototypeOf(values, Object.assign([], { 1: "inherited" }));
  let reads = 0;
  Object.defineProperty(values, "0", {
    get() {
      reads++;
      Reflect.deleteProperty(values, "1");
      return "authored";
    },
  });

  expect(mergeDeep({ values: ["old"] }, { values })).toEqual({ values: ["authored", "last"] });
  expect(reads).toEqual(1);
});

it("does not inherit original items removed while merging arrays", () => {
  const values = ["original", "removed", "last"];
  Object.setPrototypeOf(values, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(values, "0", {
    get() {
      Reflect.deleteProperty(values, "1");
      return "original";
    },
  });

  expect(mergeDeep({ values }, { values: ["patch"] }, true)).toEqual({ values: ["original", "last", "patch"] });
});

it("does not inherit array items removed while stripping reset markers", () => {
  const first = { $reset: true, value: "authored" };
  const values = [first, { $reset: true, value: "removed" }];
  Object.setPrototypeOf(values, Object.assign([], { 1: { value: "inherited" } }));
  Object.defineProperty(first, "value", {
    get() {
      Reflect.deleteProperty(values, "1");
      return "authored";
    },
  });

  const result = mergeDeep<Record<string, unknown>>({ old: true }, { $reset: true, values });

  expect(result).toEqual({ values: [{ value: "authored" }] });
  expect(first.$reset).toEqual(true);
});
