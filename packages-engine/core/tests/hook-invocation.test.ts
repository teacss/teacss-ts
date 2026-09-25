import { expect, it } from "bun:test";
import { createGenerator, type Extractor, type Preflight, type VariantHandler, type VariantObject } from "../src";

function guardCall(hook: (...args: never[]) => unknown) {
  Object.defineProperty(hook, "call", {
    get() {
      throw new Error("hook.call must not be read");
    },
  });
}

it("awaits a decorated extractor with its receiver intact", async () => {
  const extractor: Extractor = {
    name: "decorated",
    async extract(context) {
      expect(this === extractor).toEqual(true);
      await Promise.resolve();
      return [context.code];
    },
  };
  guardCall(extractor.extract!);
  const generator = await createGenerator({ extractors: [extractor] });

  expect([...(await generator.applyExtractors("token"))]).toEqual(["token"]);
});

it("awaits a decorated preflight with its receiver intact", async () => {
  const preflight: Preflight = {
    async getCSS() {
      expect(this === preflight).toEqual(true);
      await Promise.resolve();
      return "body{margin:0;}";
    },
  };
  guardCall(preflight.getCSS!);
  const generator = await createGenerator({ preflights: [preflight] });

  expect((await generator.generate([], { minify: true })).css).toEqual("body{margin:0;}");
});

it("propagates the original decorated extractor rejection", async () => {
  const failure = new Error("extract failed");
  const extractor: Extractor = {
    name: "rejected",
    async extract() {
      throw failure;
    },
  };
  guardCall(extractor.extract!);
  const generator = await createGenerator({ extractors: [extractor] });

  await expect(generator.applyExtractors("source")).rejects.toThrow(failure);
});

it("propagates the original decorated preflight rejection", async () => {
  const failure = new Error("preflight failed");
  const preflight: Preflight = {
    async getCSS() {
      throw failure;
    },
  };
  guardCall(preflight.getCSS!);
  const generator = await createGenerator({ preflights: [preflight] });

  await expect(generator.generate([])).rejects.toThrow(failure);
});

it("awaits a decorated variant matcher with its receiver intact", async () => {
  const variant: VariantObject = {
    async match() {
      expect(this === variant).toEqual(true);
      await Promise.resolve();
      return "probe:test";
    },
  };
  guardCall(variant.match);
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }]], variants: [variant] });

  expect((await generator.generate(["input:test"], { minify: true, preflights: false })).css).toEqual(".input\\:test{color:red;}");
});

it("calls a decorated variant body with its original handler receiver", async () => {
  const handler: VariantHandler = {
    body(entries) {
      expect(this === handler).toEqual(true);
      return [...entries, ["display", "block"]];
    },
  };
  guardCall(handler.body!);
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }]], variants: [() => handler] });

  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).css).toEqual(".probe\\:test{color:red;display:block;}");
});

it("calls a decorated variant selector with its original handler receiver", async () => {
  const handler: VariantHandler = {
    selector(selector, entries) {
      expect(this === handler).toEqual(true);
      expect(entries).toEqual([["color", "red"]]);
      return `${selector}:hover`;
    },
  };
  guardCall(handler.selector!);
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }]], variants: [() => handler] });

  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).css).toEqual(".probe\\:test:hover{color:red;}");
});

it("calls a decorated variant handle with its original receiver and continuation", async () => {
  const handler: VariantHandler = {
    handle(input, next) {
      expect(this === handler).toEqual(true);
      return next({ ...input, selector: `${input.selector}:focus` });
    },
  };
  guardCall(handler.handle!);
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }]], variants: [() => handler] });

  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).css).toEqual(".probe\\:test:focus{color:red;}");
});

it("propagates a decorated variant match rejection", async () => {
  const failure = new Error("variant failed");
  const variant: VariantObject = {
    async match() {
      throw failure;
    },
  };
  guardCall(variant.match);
  const generator = await createGenerator({ variants: [variant] });

  await expect(generator.generate(["probe"])).rejects.toThrow(failure);
});

it("calls a decorated layer sorter with the resolved configuration as receiver", async () => {
  let receiver: unknown;
  const sortLayers = function (this: unknown, layers: string[]) {
    receiver = this;
    return [...layers].reverse();
  };
  guardCall(sortLayers);
  const generator = await createGenerator({
    sortLayers,
    rules: [
      ["a:test", { color: "red" }, { layer: "first" }],
      ["b:test", { color: "blue" }, { layer: "last" }],
    ],
  });

  const result = await generator.generate(["a:test", "b:test"], { minify: true, preflights: false });

  expect(result.layers).toEqual(["utilities", "last", "first"]);
  expect(result.css).toEqual(".b\\:test{color:blue;}.a\\:test{color:red;}");
  expect(receiver === generator.config).toEqual(true);
});

it("calls a decorated CSS layer alias hook with its configuration receiver", async () => {
  let receiver: unknown;
  const outputToCssLayers = {
    cssLayerName(this: unknown, layer: string) {
      receiver = this;
      return `named-${layer}`;
    },
  };
  guardCall(outputToCssLayers.cssLayerName);
  const generator = await createGenerator({ outputToCssLayers, rules: [["probe:test", { color: "red" }, { layer: "components" }]] });

  const result = await generator.generate(["probe:test"], { minify: true, preflights: false });

  expect(result.css).toEqual("@layer named-components, named-utilities;@layer named-components{.probe\\:test{color:red;}}");
  expect(receiver === generator.config.outputToCssLayers).toEqual(true);
});

it("consumes a rule generator whose iterator method has its own call property", async () => {
  const values = (function* () {
    yield { color: "red" };
  })();
  const iterator = function (this: typeof values) {
    expect(this === values).toEqual(true);
    return values;
  };
  guardCall(iterator);
  Object.defineProperty(values, Symbol.iterator, { value: iterator });
  const generator = await createGenerator({ rules: [[/^probe:test$/, () => values]] });

  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).css).toEqual(".probe\\:test{color:red;}");
});

it("consumes an async rule generator whose iterator method has its own call property", async () => {
  const values = (async function* () {
    yield { color: "red" };
  })();
  const iterator = function (this: typeof values) {
    expect(this === values).toEqual(true);
    return values;
  };
  guardCall(iterator);
  Object.defineProperty(values, Symbol.asyncIterator, { value: iterator });
  const generator = await createGenerator({ rules: [[/^probe:test$/, () => values]] });

  expect((await generator.generate(["probe:test"], { minify: true, preflights: false })).css).toEqual(".probe\\:test{color:red;}");
});
