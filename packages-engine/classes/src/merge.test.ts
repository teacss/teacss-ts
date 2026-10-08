import { describe, expect, it } from "bun:test";
import { cn, createRuntime } from "./merge";

const regressions = [
  ["p-x:2 p:4", "p:4"],
  ["p:4 p-x:2", "p:4 p-x:2"],
  ["p:2 p-x:4!", "p:2 p-x:4!"],
  ["p:4 p:invalid", "p:invalid"],
  ["p:1 p-x:2 p-y:3", "p:1 p-x:2 p-y:3"],
  ["p:1@hover@focus p:2@focus@hover", "p:1@hover@focus p:2@focus@hover"],
  ["p:1@lang-zh-HK p:2@lang-zh-hk", "p:2@lang-zh-hk"],
  ["p:1@lang-zh p:2@lang-zh-cn p:3@lang-zh-hans", "p:1@lang-zh p:2@lang-zh-cn p:3@lang-zh-hans"],
  ["p:1@lang-ZH p:2@lang-zh-CN p:3@lang-zh-Hans", "p:1@lang-ZH p:2@lang-zh-CN p:3@lang-zh-Hans"],
  ["p:1@lang-zh-cn p:2@lang-zh-CN", "p:2@lang-zh-CN"],
  ["p:1@Lang-zh-CN p:2@lang-zh-cn", "p:1@Lang-zh-CN p:2@lang-zh-cn"],
  ["p:1@lang-zh-cn p:2@lang-zh-cn", "p:2@lang-zh-cn"],
  ["p:1@lang-zh-Hans-CN p:2@lang-zh-hans-cn", "p:2@lang-zh-hans-cn"],
  ["p:1@lang-en-U-ca-gregory p:2@lang-en-u-ca-gregory", "p:2@lang-en-u-ca-gregory"],
  ["p:1@lang-i-Klingon p:2@lang-i-klingon", "p:2@lang-i-klingon"],
  ["p:1@lang-x-PRIVATE p:2@lang-x-private", "p:2@lang-x-private"],
  ["p:1@!lang-zh-Hans p:2@!lang-zh-hans", "p:2@!lang-zh-hans"],
  ["p:1@lang-zh p:2@lang-ZH", "p:2@lang-ZH"],
  ["p:1!@lang-ZH p:2@lang-zh", "p:1!@lang-ZH"],
  ["p:1@!lang-ZH p:2@!lang-zh", "p:2@!lang-zh"],
  ["p:1@lang-zh p:2@!lang-ZH", "p:1@lang-zh p:2@!lang-ZH"],
  ["p:1@lang-zh p:2@lang-en p:3@lang-zh-hk", "p:1@lang-zh p:2@lang-en p:3@lang-zh-hk"],
  ["p:1@hover@lang-ZH p:2@hover@lang-zh", "p:2@hover@lang-zh"],
  ["p:1@hover@lang-ZH p:2@lang-zh@hover", "p:1@hover@lang-ZH p:2@lang-zh@hover"],
  ["p:1@lang-ZH@lang-zh p:2@lang-zh", "p:1@lang-ZH@lang-zh p:2@lang-zh"],
  ["p:1@lang-ZH@lang-en p:2@lang-zh@lang-EN", "p:2@lang-zh@lang-EN"],
  ["p:1@theme-DARK p:2@theme-dark", "p:1@theme-DARK p:2@theme-dark"],
  ["p:1@lang-ZH:hover p:2@lang-zh:hover", "p:1@lang-ZH:hover p:2@lang-zh:hover"],
  ['p:1@[lang="ZH"] p:2@[lang="zh"]', 'p:1@[lang="ZH"] p:2@[lang="zh"]'],
  ["p:1@:lang(ZH) p:2@:lang(zh)", "p:1@:lang(ZH) p:2@:lang(zh)"],
  ["{p:1;p-x:2}@lang-ZH p:3@lang-zh", "p:3@lang-zh"],
  ["filter:none!@lang-ZH brightness:50@lang-ZH blur:2!@lang-zh", "brightness:50@lang-ZH blur:2!@lang-zh"],
  ["transform:none! rotate-x:30 skew-x:4!", "skew-x:4!"],
  ["filter:none! brightness:50 blur:2!", "brightness:50 blur:2!"],
  ["transform:none rotate-x:2!", "transform:none rotate-x:2!"],
  ["translate-x:2! translate:4", "translate-x:2!"],
  ["border-spacing-x:2! border-spacing:4", "border-spacing-x:2!"],
  ["g-1:red g-1-color:blue", "g-1-color:blue"],
  ["g-1:red! g-1-color:blue", "g-1:red! g-1-color:blue"],
  ["border-image:none border:1", "border:1"],
  ["border:1! border-image:none", "border:1!"],
  ["border-image:none! border-g:linear", "border-image:none! border-g:linear"],
  ["d:block display:flex", "d:block display:flex"],
  ["x:1 x:2! x:3", "x:2!"],
  ["icon:lucide-check icon:bad icon:lucide-x", "icon:lucide-x"],
  ["icon:bad icon:other icon:bad", "icon:bad"],
  ["icon:bad! icon:lucide-check icon:other", "icon:bad!"],
  ["icon:lucide-check! icon:bad! icon:other", "icon:bad!"],
  ["icon:bad@hover icon:other@focus icon:last@hover", "icon:other@focus icon:last@hover"],
  ["icon:bad@hover@focus icon:other@focus@hover", "icon:bad@hover@focus icon:other@focus@hover"],
  ["icon! icon:bad icon icon:other", "icon! icon:other"],
  ["mask-g-linear-1-angle:1 mask-g-linear-1-angle:2", "mask-g-linear-1-angle:2"],
  ["filter filter:none blur", "filter filter:none blur"],
  ["{p:1;{p:2;m:3}@focus}@hover", "p:1@hover p:2@focus@hover m:3@focus@hover"],
  ['content:["a b @hover"] content:["c d"]', 'content:["c d"]'],
] as const;

describe("fixed policy and cache isolation", () => {
  it("keeps ordered conditions separate without invoking inherited serializers", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "toJSON");
    const runtime = createRuntime();
    let calls = 0;
    let output: string;
    Object.defineProperty(Array.prototype, "toJSON", {
      configurable: true,
      value() {
        calls++;
        return "collision";
      },
    });
    try {
      output = runtime.cn("p:17@hover@focus", "p:29@focus@hover");
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "toJSON", previous);
      else Reflect.deleteProperty(Array.prototype, "toJSON");
    }
    expect(calls).toBe(0);
    expect(output).toBe("p:17@hover@focus p:29@focus@hover");
  });
  for (const options of [{}, { tupleCache: false }, { resultCache: false }, { descriptorCache: false }, { tupleCache: false, resultCache: false, descriptorCache: false, epochLimit: 2 }]) {
    it("preserves original occurrences with " + JSON.stringify(options), () => {
      const merge = createRuntime(options).cn;
      for (let round = 0; round < 3; round++) {
        for (const [input, expected] of regressions) expect(merge(input)).toBe(expected);
      }
    });
  }

  it("bounds all cache payloads, bypasses large inputs, and retains only numeric scratch", () => {
    const runtime = createRuntime();
    for (let index = 0; index < 6000; index++) {
      const input = "p:" + index + " m:" + index;
      expect(runtime.cn(input)).toBe(input);
    }
    const stats = runtime.inspect();
    expect(stats.tuples.size).toBeLessThanOrEqual(64);
    expect(stats.tuples.nodes).toBeLessThanOrEqual(257);
    expect(stats.tuples.bytes).toBeLessThanOrEqual(65536);
    expect(stats.results.size).toBeLessThanOrEqual(1500);
    expect(stats.results.bytes).toBeLessThanOrEqual(1048576);
    expect(stats.descriptors.size).toBeLessThanOrEqual(4096);
    expect(stats.descriptors.bytes).toBeLessThanOrEqual(524288);
    const huge = "unrecognized:" + "a".repeat(1048576);
    expect(runtime.cn(huge)).toBe(huge);
    expect(runtime.inspect()).toEqual(stats);
    expect(runtime.cn("p:2")).toBe("p:2");
    expect(runtime.inspect().scratch.bytes).toBeLessThanOrEqual(262144);
    const many = Array.from({ length: 5000 }, (_, index) => "p:" + index).join(" ");
    expect(runtime.cn(many)).toBe("p:4999");
    expect(runtime.inspect().scratch.bytes).toBeLessThanOrEqual(262144);
  });

  it("preserves UTF-16 tokens cached from large parent slices and expanded groups", () => {
    const runtime = createRuntime({ tupleCache: false, resultCache: false });
    const unicode = "💙\uD800x\uDC00";
    const token = `unknown:${unicode}@lang-zh-HK`;
    expect(runtime.cn(" ".repeat(24_000) + token)).toBe(token);
    expect(runtime.cn(token)).toBe(token);
    expect(runtime.inspect().descriptors.size).toBeGreaterThan(0);

    const condition = "scope-" + "a".repeat(1500);
    const members = Array.from({ length: 16 }, (_, index) => `unknown:${unicode}${index}`).join(";");
    const grouped = `{${members}}@${condition}`;
    const expected = `unknown:${unicode}15@${condition}`;
    expect(runtime.cn(grouped)).toBe(expected);
    expect(runtime.cn(expected)).toBe(expected);
    expect(runtime.inspect().descriptors.bytes).toBeLessThanOrEqual(524288);
  });

  it("reads mutable dictionaries on cache hits and isolates reentrant exceptions", () => {
    const runtime = createRuntime({ epochLimit: 2 });
    const thrown = new Error("inner");
    const bad = Object.defineProperty({}, "bad", {
      enumerable: true,
      get: () => {
        throw thrown;
      },
    });
    let calls = 0;
    const input = Object.defineProperty({}, "p:2", {
      enumerable: true,
      get() {
        calls++;
        expect(captureError(() => runtime.cn(bad))).toBe(thrown);
        expect(runtime.cn("filter:none! brightness:50 blur:2!")).toBe("brightness:50 blur:2!");
        return calls === 1;
      },
    });
    expect(runtime.cn("p:1", input)).toBe("p:2");
    expect(runtime.cn("p:1", input)).toBe("p:1");
    expect(calls).toBe(2);
  });
});

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
}
function protocolError(run: () => unknown): Error {
  return captureError(run) as Error;
}
function forgedLengthArray<Value>(values: Value[], length: unknown): Value[] {
  return new Proxy(values, {
    getOwnPropertyDescriptor(target, property) {
      const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
      if (property === "length" && descriptor !== undefined && "value" in descriptor) {
        return { ...descriptor, value: length };
      }
      return descriptor;
    },
  });
}

describe("class-value input", () => {
  it("joins strings, arrays, objects, falsy values, and numbers", () => {
    expect(cn("a", ["b", false && "x"], { c: true, d: false })).toEqual("a b c");
    expect(cn("a", null, undefined, 0, "", false, true)).toEqual("a");
    expect(cn(1, "b")).toEqual("1 b");
  });

  it("accepts readonly arrays and tuples", () => {
    const values = ["a", ["b", false] as const] as const;

    expect(cn(values)).toEqual("a b");
  });

  it("snapshots a Proxy class-array slot before its descriptor trap deletes it", () => {
    let fallbackReads = 0;
    const values = new Proxy(["safe"], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "0") Reflect.deleteProperty(target, property);
        return descriptor;
      },
      get(target, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return "polluted";
        }
        return Reflect.get(target, property, receiver);
      },
    });

    expect(cn(values)).toEqual("safe");
    expect(fallbackReads).toEqual(0);
  });

  it("ignores inherited values in sparse class arrays", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    Object.defineProperty(Array.prototype, "0", { configurable: true, value: "inherited" });
    try {
      const values = new Array(1) as string[];

      expect(cn(values)).toEqual("");
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["0"];
      else Object.defineProperty(Array.prototype, "0", previous);
    }
  });

  it("rejects a nested class array with a forged negative length", () => {
    const values = forgedLengthArray(["a"], -1);
    const error = protocolError(() => cn(values));

    expect(error instanceof TypeError).toEqual(true);
    expect(error.message).toEqual("[TeaCSS classes] class-value array must have an integer length from 0 through 4294967294");
  });

  it("snapshots a nested class array own length descriptor exactly once", () => {
    let descriptorReads = 0;
    const values = new Proxy(["a"], {
      getOwnPropertyDescriptor(target, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, property);
        if (property === "length") {
          descriptorReads++;
          if (descriptorReads > 1 && descriptor !== undefined && "value" in descriptor) {
            return { ...descriptor, value: 0xffffffff };
          }
        }
        return descriptor;
      },
    });

    expect(cn(values)).toEqual("a");
    expect(descriptorReads).toEqual(1);
  });

  it("does not trust a Proxy get trap for class-array length", () => {
    let lengthGets = 0;
    const values = new Proxy(["a"], {
      get(target, property, receiver) {
        if (property === "length") {
          lengthGets++;
          return 0;
        }
        return Reflect.get(target, property, receiver);
      },
    });

    expect(cn(values)).toEqual("a");
    expect(lengthGets).toEqual(0);
  });

  it("interleaves tagged-template expressions", () => {
    const on = true;
    const off = false;

    expect(cn`p:4 ${on && "p:8"} flex`).toEqual("p:8 flex");
    expect(cn`p:4 ${off && "p:8"} flex`).toEqual("p:4 flex");
  });

  it("concatenates tagged-template literals and expressions exactly", () => {
    expect(cn`p:${4}`).toEqual("p:4");
    expect(cn`p:4@${"hover"}`).toEqual("p:4@hover");
    expect(cn`content:["${"hello"}"]`).toEqual('content:["hello"]');
  });

  it("preserves zero-valued tagged-template expressions", () => {
    expect(cn`p:${0}`).toEqual("p:0");
    expect(cn`z:${0n}`).toEqual("z:0");
  });

  it("falls back to raw text for an undefined cooked template literal", () => {
    expect(cn`\unicode`).toEqual("\\unicode");
  });

  it("does not mistake an ordinary class array with a non-array raw field for a tagged template", () => {
    const classes = Object.assign(["p:4", "m:2"], { raw: false });

    expect(cn(classes)).toEqual("p:4 m:2");
    expect(cn(null, classes)).toEqual("p:4 m:2");
  });

  it("snapshots a Proxy tagged-template cooked slot before descriptor deletion", () => {
    let fallbackReads = 0;
    const target = Object.assign(["p:1"], { raw: ["p:1"] });
    const strings = new Proxy(target, {
      getOwnPropertyDescriptor(current, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, property);
        if (property === "0") Reflect.deleteProperty(current, property);
        return descriptor;
      },
      get(current, property, receiver) {
        if (property === "0") {
          fallbackReads++;
          return "m:1";
        }
        return Reflect.get(current, property, receiver);
      },
    }) as unknown as TemplateStringsArray;

    expect(cn(strings)).toEqual("p:1");
    expect(fallbackReads).toEqual(0);
  });

  it("snapshots a Proxy tagged-template raw array before descriptor deletion", () => {
    let fallbackReads = 0;
    const target = Object.assign([undefined], { raw: ["p:1"] });
    const strings = new Proxy(target, {
      getOwnPropertyDescriptor(current, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, property);
        if (property === "raw") Reflect.deleteProperty(current, property);
        return descriptor;
      },
      get(current, property, receiver) {
        if (property === "raw") {
          fallbackReads++;
          return ["m:1"];
        }
        return Reflect.get(current, property, receiver);
      },
    }) as unknown as TemplateStringsArray;

    expect(cn(strings)).toEqual("p:1");
    expect(fallbackReads).toEqual(0);
  });

  it("snapshots a self-deleting raw accessor once with the tagged array as receiver", () => {
    const prototype = Object.assign(Object.create(Array.prototype), { raw: ["bad0", " inherited"] });
    const strings = [undefined, undefined] as unknown[];
    Object.setPrototypeOf(strings, prototype);
    let getterReceiver: unknown;
    Object.defineProperty(strings, "raw", {
      configurable: true,
      get(this: object) {
        getterReceiver = this;
        Reflect.deleteProperty(this, "raw");
        return ["safe ", ""];
      },
    });

    expect(cn(strings as unknown as TemplateStringsArray, "x")).toEqual("safe x");
    expect(getterReceiver === strings).toEqual(true);
  });

  it("preserves forged tagged-template expression bounds", () => {
    const strings = Object.assign(["a", "", "c"], { raw: ["a", "", "c"] }) as unknown as TemplateStringsArray;

    expect(cn(strings, "b")).toEqual("abc");
    expect(cn(strings, "b", "d", "e", "ignored")).toEqual("abdc");
  });

  it("rejects a forged tagged-template length at the array limit", () => {
    const target = Object.assign(["a"], { raw: ["a"] });
    const strings = forgedLengthArray(target, 0xffffffff) as unknown as TemplateStringsArray;
    const error = protocolError(() => cn(strings));

    expect(error instanceof TypeError).toEqual(true);
    expect(error.message).toEqual("[TeaCSS classes] tagged-template strings must have an integer length from 0 through 4294967294");
  });

  it("ignores inherited literal slots in forged tagged-template arrays", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    const strings = new Array(2) as string[];
    const raw = new Array(2) as string[];
    strings[0] = "a ";
    raw[0] = "a ";
    Object.defineProperty(strings, "raw", { value: raw });
    Object.defineProperty(Array.prototype, "1", { configurable: true, value: "polluted", writable: true });
    try {
      expect(cn(strings as unknown as TemplateStringsArray, "b")).toEqual("a b");
    } finally {
      if (previous === undefined) delete (Array.prototype as unknown as Record<string, unknown>)["1"];
      else Object.defineProperty(Array.prototype, "1", previous);
    }
  });

  it("isolates condition indexes from Object.prototype storage fields", () => {
    const previousChildren = Object.getOwnPropertyDescriptor(Object.prototype, "children");
    const previousPostings = Object.getOwnPropertyDescriptor(Object.prototype, "postings");
    const previousWinners = Object.getOwnPropertyDescriptor(Object.prototype, "winners");
    const previousDeclarations = Object.getOwnPropertyDescriptor(Object.prototype, "declarations");
    const previousKeywords = Object.getOwnPropertyDescriptor(Object.prototype, "keywords");
    Object.defineProperty(Object.prototype, "children", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "postings", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "winners", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "declarations", { configurable: true, value: {} });
    Object.defineProperty(Object.prototype, "keywords", { configurable: true, value: {} });
    try {
      const direct = createRuntime({ tupleCache: false, resultCache: false, descriptorCache: false }).cn;
      const scoped = createRuntime().cn;
      const indexed = createRuntime({ descriptorCache: false }).cn;

      expect(direct("p:1 p:2")).toEqual("p:2");
      expect(direct("p:1@hover p:2@hover")).toEqual("p:2@hover");
      expect(direct("block block")).toEqual("block");
      expect(scoped("p:1 p:2 p:3 p:4 p:5 p:6 p:7 p:8 p:9 p:10 p:11 p:12 p:13 p:14 p:15 p:16")).toEqual("p:16");
      expect(indexed("a:1 b:1 c:1 d:1 e:1 f:1 g:1 h:1 i:1 j:1 k:1 l:1 m:1 n:1 o:1 p:1")).toEqual("a:1 b:1 c:1 d:1 e:1 f:1 g:1 h:1 i:1 j:1 k:1 l:1 m:1 n:1 o:1 p:1");
    } finally {
      if (previousChildren === undefined) delete (Object.prototype as Record<string, unknown>).children;
      else Object.defineProperty(Object.prototype, "children", previousChildren);
      if (previousPostings === undefined) delete (Object.prototype as Record<string, unknown>).postings;
      else Object.defineProperty(Object.prototype, "postings", previousPostings);
      if (previousWinners === undefined) delete (Object.prototype as Record<string, unknown>).winners;
      else Object.defineProperty(Object.prototype, "winners", previousWinners);
      if (previousDeclarations === undefined) delete (Object.prototype as Record<string, unknown>).declarations;
      else Object.defineProperty(Object.prototype, "declarations", previousDeclarations);
      if (previousKeywords === undefined) delete (Object.prototype as Record<string, unknown>).keywords;
      else Object.defineProperty(Object.prototype, "keywords", previousKeywords);
    }
  });

  it("keeps every internal array isolated from getter-only numeric prototype fields", () => {
    const previousZero = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const previousOne = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    const indexedInput = "a:1 b:1 c:1 d:1 e:1 f:1 g:1 h:1 i:1 j:1 k:1 l:1 m:1 n:1 o:1 p:1";
    let direct: string | undefined;
    let indexed: string | undefined;
    let error: unknown;
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      get() {
        return "prototype-zero";
      },
    });
    Object.defineProperty(Array.prototype, "1", {
      configurable: true,
      get() {
        return "prototype-one";
      },
    });

    try {
      direct = createRuntime({ tupleCache: false, resultCache: false, descriptorCache: false }).cn("p:1 p:2");
      indexed = createRuntime().cn(indexedInput);
    } catch (caught) {
      error = caught;
    } finally {
      if (previousZero === undefined) Reflect.deleteProperty(Array.prototype, "0");
      else Object.defineProperty(Array.prototype, "0", previousZero);
      if (previousOne === undefined) Reflect.deleteProperty(Array.prototype, "1");
      else Object.defineProperty(Array.prototype, "1", previousOne);
    }

    expect(error).toEqual(undefined);
    expect(direct).toEqual("p:2");
    expect(indexed).toEqual(indexedInput);
  });

  it("handles empty and single inputs", () => {
    expect(cn()).toEqual("");
    expect(cn("flex")).toEqual("flex");
    expect(cn(" \t\n ")).toEqual("");
    expect(cn("\n p:4\t p:8 \r")).toEqual("p:8");
  });

  it("reads only own keys from class dictionaries", () => {
    const dictionary = Object.assign(Object.create({ inherited: true }), { own: true });

    expect(cn(dictionary)).toEqual("own");
  });

  it("does not fall through to inherited dictionary values after an own key is deleted", () => {
    const dictionary = Object.create({ b: true }) as Record<string, unknown>;
    Object.defineProperty(dictionary, "a", {
      enumerable: true,
      get() {
        delete dictionary.b;
        return false;
      },
    });
    Object.defineProperty(dictionary, "b", {
      configurable: true,
      enumerable: true,
      value: false,
    });

    expect(cn(dictionary)).toEqual("");
  });

  it("snapshots a Proxy dictionary descriptor without reading its prototype fallback", () => {
    const target = Object.assign(Object.create({ own: true }), { own: false }) as Record<string, unknown>;
    let descriptorReads = 0;
    let fallbackReads = 0;
    const dictionary = new Proxy(target, {
      getOwnPropertyDescriptor(current, property) {
        const descriptor = Reflect.getOwnPropertyDescriptor(current, property);
        if (property === "own") {
          descriptorReads++;
          if (descriptorReads === 2) Reflect.deleteProperty(current, property);
        }
        return descriptor;
      },
      get(current, property, receiver) {
        if (property === "own") fallbackReads++;
        return Reflect.get(current, property, receiver);
      },
    });

    expect(cn(dictionary)).toEqual("");
    expect(fallbackReads).toEqual(0);
  });
});

describe("alignment shorthands", () => {
  const groups = [
    { place: "plc", align: "alc", justify: "juc" },
    { place: "pli", align: "ali", justify: "jui" },
    { place: "pls", align: "als", justify: "jus" },
  ];

  for (const { place, align, justify } of groups) {
    it(`${place} covers ${align} and ${justify} but not the reverse`, () => {
      expect(cn(`${align}:center`, `${align}:start`)).toBe(`${align}:start`);
      expect(cn(`${place}:center`, `${align}:start`)).toBe(`${place}:center ${align}:start`);
      expect(cn(`${place}:center`, `${justify}:start`)).toBe(`${place}:center ${justify}:start`);
      expect(cn(`${align}:start`, `${place}:center`)).toBe(`${place}:center`);
      expect(cn(`${justify}:start`, `${place}:center`)).toBe(`${place}:center`);
      expect(cn(`${align}:start`, `${justify}:end`)).toBe(`${align}:start ${justify}:end`);
    });

    it(`${place} keeps importance and condition domains`, () => {
      expect(cn(`${place}:center!`, `${align}:start`)).toBe(`${place}:center!`);
      expect(cn(`${align}:start!`, `${place}:center`)).toBe(`${align}:start! ${place}:center`);
      expect(cn(`${place}:center@hover`, `${align}:start`)).toBe(`${place}:center@hover ${align}:start`);
      expect(cn(`${place}:center@hover`, `${align}:start@hover`)).toBe(`${place}:center@hover ${align}:start@hover`);
      expect(cn(`${align}:start@hover`, `${place}:center@hover`)).toBe(`${place}:center@hover`);
      expect(cn(`${align}:start@md`, `${place}:center@hover`)).toBe(`${align}:start@md ${place}:center@hover`);
    });
  }

  it("treats removed full prefixes as unknown declarations", () => {
    expect(cn("align-items:center", "align-items:start")).toBe("align-items:start");
    expect(cn("align-items:center", "ali:start")).toBe("align-items:center ali:start");
    expect(cn("place-items:center", "ali:start")).toBe("place-items:center ali:start");
    expect(cn("ali:start", "place-items:center")).toBe("ali:start place-items:center");
  });
});
