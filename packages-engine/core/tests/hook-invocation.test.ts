import { expect, it } from "bun:test";
import { createGenerator, type Extractor, type Preflight } from "../src";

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
