import { expect, it } from "bun:test";
import { createGenerator, type Extractor, type Postprocessor, type Preprocessor, type VariantObject } from "@teacss/core";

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
  const generator = await createGenerator({ rules: [["probe", { color: "red" }]] });
  const preprocessors: Preprocessor[] = [
    (token) => {
      Reflect.deleteProperty(preprocessors, "1");
      return token;
    },
    () => "missing",
  ];
  Object.setPrototypeOf(preprocessors, Object.assign([], { 1: preprocessors[1] }));
  generator.config.preprocess = preprocessors;

  expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
});

it("does not execute an inherited variant exposed after awaiting an earlier variant", async () => {
  const generator = await createGenerator({ rules: [["probe", { color: "red" }]] });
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

  expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
});

it("does not execute an inherited postprocessor exposed by an earlier callback", async () => {
  const generator = await createGenerator({ rules: [["probe", { color: "red" }]] });
  const postprocessors: Postprocessor[] = [
    () => {
      Reflect.deleteProperty(postprocessors, "1");
    },
    (utility) => ({ ...utility, selector: ".inherited" }),
  ];
  Object.setPrototypeOf(postprocessors, Object.assign([], { 1: postprocessors[1] }));
  generator.config.postprocess = postprocessors;

  expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
});
