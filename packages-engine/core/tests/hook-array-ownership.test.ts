import { expect, it } from "bun:test";
import { createGenerator, type Extractor, type Postprocessor, type Preflight, type Preprocessor, type VariantHandler, type VariantObject } from "@teacss/core";

it("does not generate inherited input tokens exposed by an earlier getter", async () => {
  const tokens = ["own:test", "removed"];
  Object.setPrototypeOf(tokens, Object.assign([], { 1: "inherited:test" }));
  Object.defineProperty(tokens, "0", {
    get() {
      Reflect.deleteProperty(tokens, "1");
      return "own:test";
    },
  });
  const generator = await createGenerator({
    rules: [
      ["own:test", { color: "red" }],
      ["inherited:test", { color: "blue" }],
    ],
  });

  expect((await generator.generate(tokens, { minify: true })).css).toEqual(".own\\:test{color:red;}");
});

it("does not generate inherited safelist results exposed by an earlier getter", async () => {
  const tokens = ["own:test", "removed"];
  Object.setPrototypeOf(tokens, Object.assign([], { 1: "inherited:test" }));
  Object.defineProperty(tokens, "0", {
    get() {
      Reflect.deleteProperty(tokens, "1");
      return "own:test";
    },
  });
  const generator = await createGenerator({
    rules: [
      ["own:test", { color: "red" }],
      ["inherited:test", { color: "blue" }],
    ],
    safelist: [() => tokens],
  });

  expect((await generator.generate([], { minify: true })).css).toEqual(".own\\:test{color:red;}");
});

it("does not retain inherited sorted layers exposed by an earlier getter", async () => {
  const generator = await createGenerator({
    rules: [
      ["own:test", { color: "red" }, { layer: "own:test" }],
      ["inherited:test", { color: "blue" }, { layer: "inherited:test" }],
    ],
    sortLayers() {
      const layers = ["own:test", "removed"];
      Object.setPrototypeOf(layers, Object.assign([], { 1: "inherited:test" }));
      Object.defineProperty(layers, "0", {
        get() {
          Reflect.deleteProperty(layers, "1");
          return "own:test";
        },
      });
      return layers;
    },
  });
  const result = await generator.generate(["own:test", "inherited:test"], { minify: true });

  expect(result.layers).toEqual(["own:test"]);
  expect(result.css).toEqual(".own\\:test{color:red;}");
});

it("does not include inherited layers exposed by an earlier include getter", async () => {
  const generator = await createGenerator({
    rules: [
      ["own:test", { color: "red" }, { layer: "own:test" }],
      ["inherited:test", { color: "blue" }, { layer: "inherited:test" }],
    ],
  });
  const result = await generator.generate(["own:test", "inherited:test"], { minify: true });
  const includes = ["own:test", "removed"];
  Object.setPrototypeOf(includes, Object.assign([], { 1: "inherited:test" }));
  Object.defineProperty(includes, "0", {
    get() {
      Reflect.deleteProperty(includes, "1");
      return "own:test";
    },
  });

  expect(result.getLayers(includes)).toEqual(".own\\:test{color:red;}");
});

it("does not exclude inherited layers exposed by an earlier exclude getter", async () => {
  const generator = await createGenerator({
    rules: [
      ["own:test", { color: "red" }, { layer: "own:test" }],
      ["inherited:test", { color: "blue" }, { layer: "inherited:test" }],
    ],
  });
  const result = await generator.generate(["own:test", "inherited:test"], { minify: true });
  const excludes = ["own:test", "removed"];
  Object.setPrototypeOf(excludes, Object.assign([], { 1: "inherited:test" }));
  Object.defineProperty(excludes, "0", {
    get() {
      Reflect.deleteProperty(excludes, "1");
      return "own:test";
    },
  });

  expect(result.getLayers(["own:test", "inherited:test"], excludes)).toEqual(".inherited\\:test{color:blue;}");
});

it("does not execute an inherited extractor exposed after awaiting an earlier extractor", async () => {
  const generator = await createGenerator({ extractorDefault: false });
  const extractors: Extractor[] = [
    {
      name: "first",
      async extract() {
        await Promise.resolve();
        Reflect.deleteProperty(extractors, "1");
        return ["own"];
      },
    },
    { name: "removed", extract: () => ["inherited"] },
  ];
  Object.setPrototypeOf(extractors, Object.assign([], { 1: extractors[1] }));
  generator.config.extractors = extractors;

  expect([...(await generator.applyExtractors("source"))]).toEqual(["own"]);
});

it("does not extract inherited tokens exposed by an earlier result getter", async () => {
  const tokens = ["own", "removed"];
  Object.setPrototypeOf(tokens, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(tokens, "0", {
    get() {
      Reflect.deleteProperty(tokens, "1");
      return "own";
    },
  });
  const generator = await createGenerator({ extractorDefault: false, extractors: [{ name: "result-getter", extract: () => tokens }] });

  expect([...(await generator.applyExtractors("source"))]).toEqual(["own"]);
});

it("does not execute an inherited preprocessor exposed by an earlier callback", async () => {
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }]] });
  const preprocessors: Preprocessor[] = [
    (token) => {
      Reflect.deleteProperty(preprocessors, "1");
      return token;
    },
    () => "missing",
  ];
  Object.setPrototypeOf(preprocessors, Object.assign([], { 1: preprocessors[1] }));
  generator.config.preprocess = preprocessors;

  expect((await generator.generate(["probe:test"], { minify: true })).css).toEqual(".probe\\:test{color:red;}");
});

it("does not execute an inherited variant exposed after awaiting an earlier variant", async () => {
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }]] });
  const variants: VariantObject[] = [
    {
      async match() {
        await Promise.resolve();
        Reflect.deleteProperty(variants, "1");
        return undefined;
      },
    },
    { match: () => ({ selector: () => ".inherited" }) },
  ];
  Object.setPrototypeOf(variants, Object.assign([], { 1: variants[1] }));
  generator.config.variants = variants;

  expect((await generator.generate(["probe:test"], { minify: true })).css).toEqual(".probe\\:test{color:red;}");
});

it("does not execute an inherited postprocessor exposed by an earlier callback", async () => {
  const generator = await createGenerator({ rules: [["probe:test", { color: "red" }]] });
  const postprocessors: Postprocessor[] = [
    () => {
      Reflect.deleteProperty(postprocessors, "1");
    },
    (utility) => ({ ...utility, selector: ".inherited" }),
  ];
  Object.setPrototypeOf(postprocessors, Object.assign([], { 1: postprocessors[1] }));
  generator.config.postprocess = postprocessors;

  expect((await generator.generate(["probe:test"], { minify: true })).css).toEqual(".probe\\:test{color:red;}");
});

it("does not create an inherited variant branch exposed by a result getter", async () => {
  const first: VariantHandler = { matcher: "probe:test" };
  const branches: VariantHandler[] = [first, { matcher: "removed" }];
  Object.setPrototypeOf(branches, Object.assign([], { 1: { matcher: "inherited:test" } }));
  Object.defineProperty(branches, "0", {
    get() {
      Reflect.deleteProperty(branches, "1");
      return first;
    },
  });
  const generator = await createGenerator({
    variants: [(token) => (token === "branch:test" ? branches : undefined)],
    rules: [
      ["probe:test", { color: "red" }],
      ["inherited:test", { color: "blue" }],
    ],
  });

  expect((await generator.generate(["branch:test"], { minify: true })).css).toEqual(".branch\\:test{color:red;}");
});

it("does not snapshot inherited variant handlers exposed by an earlier handler getter", async () => {
  const generator = await createGenerator({}, { engine: "ts" });
  const first: VariantHandler = {};
  const handlers: VariantHandler[] = [first, { selector: () => ".inherited" }];
  Object.setPrototypeOf(handlers, Object.assign([], { 1: handlers[1] }));
  Object.defineProperty(first, "selector", {
    get() {
      Reflect.deleteProperty(handlers, "1");
      return (selector: string) => selector;
    },
  });
  const context = generator.makeContext("probe", ["probe", "probe", handlers, new Set()]);

  expect(context.constructCSS({ color: "red" })).toEqual(".probe{color:red;}");
});

it("does not emit inherited postprocessor results exposed by an earlier getter", async () => {
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    postprocess: [
      (utility) => {
        const results = [utility, { ...utility, selector: ".removed" }];
        Object.setPrototypeOf(results, Object.assign([], { 1: { ...utility, selector: ".inherited" } }));
        Object.defineProperty(results, "0", {
          get() {
            Reflect.deleteProperty(results, "1");
            return utility;
          },
        });
        return results;
      },
    ],
  });

  expect((await generator.generate(["probe:test"], { minify: true })).css).toEqual(".probe\\:test{color:red;}");
});

it("does not group inherited preflights exposed by an earlier layer getter", async () => {
  const generator = await createGenerator({}, { engine: "ts" });
  const preflights: Preflight[] = [
    {
      get layer() {
        Reflect.deleteProperty(preflights, "1");
        return "preflights";
      },
      getCSS: () => ".own{color:red;}",
    },
    { getCSS: () => ".inherited{color:blue;}" },
  ];
  Object.setPrototypeOf(preflights, Object.assign([], { 1: preflights[1] }));
  generator.config.preflights = preflights;

  expect((await generator.generate([], { minify: true })).css).toEqual(".own{color:red;}");
});
