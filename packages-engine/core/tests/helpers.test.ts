import { describe, expect, it } from "bun:test";
import { createGenerator, type VariantFunction, type VariantObject } from "../src";
import { attributifyRE, cssIdRE, isAttributifySelector, isCssId, isRawUtil, isThenable, isValidSelector, normalizeVariant, notNull, validateFilterRE } from "../src/utils";

function assertNormalizedVariantTypes(fn: VariantFunction<{ state: string }>, obj: VariantObject<{ state: string }>) {
  const wrapped = normalizeVariant(fn);
  const preserved = normalizeVariant(obj);
  const functionTheme: Parameters<typeof wrapped.match>[1]["theme"] = { state: "hover" };
  const objectTheme: Parameters<typeof preserved.match>[1]["theme"] = { state: "focus" };
  // @ts-expect-error Normalizing a function must not erase its theme contract.
  const invalidFunctionTheme: Parameters<typeof wrapped.match>[1]["theme"] = { state: 42 };
  // @ts-expect-error Normalizing an object must not erase its theme contract.
  const invalidObjectTheme: Parameters<typeof preserved.match>[1]["theme"] = {};
  void [functionTheme, objectTheme, invalidFunctionTheme, invalidObjectTheme];
}
void assertNormalizedVariantTypes;

describe("isAttributifySelector", () => {
  it("parses an attributify selector into [full, name, value]", () => {
    const match = isAttributifySelector('[text="red"]');
    expect(match).not.toBeNull();
    expect(match![1]).toBe("text");
    expect(match![2]).toBe("red");
  });

  it("returns null for plain class names", () => {
    expect(isAttributifySelector("p-4")).toBeNull();
    expect(isAttributifySelector("hover:p-4")).toBeNull();
  });
});

describe("isValidSelector", () => {
  it("accepts normal utility selectors", () => {
    expect(isValidSelector("p-4")).toBe(true);
    expect(isValidSelector("hover:bg-red")).toBe(true);
  });

  it("rejects empty / whitespace-only selectors", () => {
    expect(isValidSelector("")).toBe(false);
    expect(isValidSelector(" ")).toBe(false);
  });
});

describe("isRawUtil", () => {
  it("is true for 3-tuples, false otherwise", () => {
    expect(isRawUtil([1, ".sel{}", {}] as any)).toBe(true);
    expect(isRawUtil([1, "p-4", [], 1] as any)).toBe(false);
  });

  it("rejects sparse tuples with inherited values", () => {
    const sparse = new Array(3);
    Object.setPrototypeOf(sparse, Object.assign([], { 0: 1, 1: ".inherited{}", 2: undefined }));

    expect(isRawUtil(sparse as never)).toEqual(false);
  });
});

describe("notNull", () => {
  it("filters out null and undefined", () => {
    expect([1, null, 2, undefined, 0, ""].filter(notNull)).toEqual([1, 2, 0, ""]);
  });
});

describe("isThenable", () => {
  it("does not inspect then on a primitive's prototype", () => {
    const previous = Object.getOwnPropertyDescriptor(String.prototype, "then");
    let reads = 0;
    let result: boolean;
    Object.defineProperty(String.prototype, "then", {
      configurable: true,
      get() {
        reads++;
        return () => {};
      },
    });

    try {
      result = isThenable("plain");
    } finally {
      if (previous) Object.defineProperty(String.prototype, "then", previous);
      else Reflect.deleteProperty(String.prototype, "then");
    }

    expect(result).toEqual(false);
    expect(reads).toEqual(0);
  });

  it("accepts promises and object or function thenables", () => {
    let reads = 0;
    class Thenable {
      get then() {
        reads++;
        return () => {};
      }
    }

    expect(isThenable(Promise.resolve(1))).toEqual(true);
    expect(isThenable({ then() {} })).toEqual(true);
    expect(isThenable(Object.assign(() => {}, { then() {} }))).toEqual(true);
    expect(isThenable(new Thenable())).toEqual(true);
    expect(reads).toEqual(1);
  });

  it("rejects primitives and non-callable then properties", () => {
    expect(isThenable(undefined)).toEqual(false);
    expect(isThenable(null)).toEqual(false);
    expect(isThenable("plain")).toEqual(false);
    expect(isThenable(1)).toEqual(false);
    expect(isThenable(false)).toEqual(false);
    expect(isThenable(1n)).toEqual(false);
    expect(isThenable(Symbol("plain"))).toEqual(false);
    expect(isThenable({})).toEqual(false);
    expect(isThenable({ then: true })).toEqual(false);
  });

  it("propagates an object then getter error", () => {
    const failure = new Error("then getter failed");
    const value = {
      get then() {
        throw failure;
      },
    };

    expect(() => isThenable(value)).toThrow(failure);
  });
});

describe("normalizeVariant", () => {
  it("preserves typed theme access in asynchronous variants", async () => {
    const fn: VariantFunction<{ state: string }> = async (matcher, { theme }) => (matcher.endsWith("@state") ? { matcher: matcher.slice(0, -6), selector: (selector) => `${selector}:${theme.state}` } : undefined);
    const variant = normalizeVariant(fn);
    const generator = await createGenerator({
      theme: { state: "hover" },
      variants: [variant],
      rules: [["a:test", { color: "red" }]],
    });

    expect((await generator.generate(["a:test@state"], { minify: true })).css).toEqual(".a\\:test\\@state:hover{color:red;}");
    expect(variant.match).toEqual(fn);
  });

  it("wraps a function variant into an object with a match method", () => {
    const fn = () => undefined;
    const variant = normalizeVariant(fn);
    expect(typeof variant.match).toBe("function");
    expect(variant.match).toBe(fn);
  });

  it("returns object variants unchanged", () => {
    const obj = { match: () => undefined, name: "v" };
    expect(normalizeVariant(obj)).toBe(obj);
  });
});

describe("cssIdRE", () => {
  it("matches css-like extensions, optionally with a query", () => {
    expect(cssIdRE.test("a.css")).toBe(true);
    expect(cssIdRE.test("a.scss?inline")).toBe(true);
    expect(cssIdRE.test("a.less")).toBe(true);
    expect(cssIdRE.test("a.ts")).toBe(false);
    expect(cssIdRE.test("a.cssx")).toBe(false);
  });
});

describe("public regular expressions", () => {
  it("cannot poison the helper implementations when callers recompile them", () => {
    const originals = [attributifyRE, cssIdRE, validateFilterRE].map((matcher) => [matcher.source, matcher.flags] as const);
    let attributifyMatched = false;
    let cssMatched = false;
    let selectorMatched = false;

    try {
      attributifyRE.compile("^never$");
      cssIdRE.compile("^never$");
      validateFilterRE.compile("^never$");
      attributifyMatched = isAttributifySelector('[text="red"]') !== null;
      cssMatched = isCssId("a.css");
      selectorMatched = isValidSelector("p:4");
    } finally {
      attributifyRE.compile(...originals[0]);
      cssIdRE.compile(...originals[1]);
      validateFilterRE.compile(...originals[2]);
    }

    expect(attributifyMatched).toEqual(true);
    expect(cssMatched).toEqual(true);
    expect(selectorMatched).toEqual(true);
  });
});
