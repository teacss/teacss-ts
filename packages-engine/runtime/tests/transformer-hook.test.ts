import { expect, it } from "bun:test";
import type { SourceCodeTransformer } from "@teacss/core";
import { applyTransformerPipeline, createContext, getModuleOutput } from "../src";

it("calls a decorated ID filter once per decision with its transformer receiver", async () => {
  let reads = 0;
  let calls = 0;
  const filter = function (this: SourceCodeTransformer, id: string) {
    calls++;
    expect(this === transformer).toEqual(true);
    return id.endsWith(".tsx");
  };
  Object.defineProperty(filter, "call", {
    get() {
      throw new Error("filter.call must not be read");
    },
  });
  const transformer: SourceCodeTransformer = {
    name: "decorated-filter",
    get idFilter() {
      reads++;
      return filter;
    },
    transform(code) {
      code.overwrite(0, code.original.length, "transformed");
    },
  };
  const ctx = createContext({ transformers: [transformer] });
  await ctx.ready;
  await applyTransformerPipeline(ctx, "source", "app.tsx");

  expect(getModuleOutput(ctx, "app.tsx")).toEqual("transformed");
  expect(reads).toEqual(1);
  expect(calls).toEqual(1);

  await applyTransformerPipeline(ctx, "source", "app.js");

  expect(getModuleOutput(ctx, "app.js")).toEqual("source");
  expect(reads).toEqual(2);
  expect(calls).toEqual(2);
});
