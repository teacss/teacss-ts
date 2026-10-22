import { expect, it } from "bun:test";
import { createGenerator, type VariantHandler } from "@teacss/core";

it("copies only own prefix items from plain cached metadata", async () => {
  const prefix = ["own", "removed"];
  Object.setPrototypeOf(prefix, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(prefix, "0", {
    get() {
      Reflect.deleteProperty(prefix, "1");
      return "own";
    },
  });
  const generator = await createGenerator({}, { engine: "ts" });
  generator.cache.set("probe", [[0, ".probe", "color:red;", undefined, { prefix }, undefined, undefined]]);

  const result = await generator.parseToken("probe");
  expect(result?.[0][4]?.prefix).toEqual(["own"]);
});

it("copies only own autocomplete items from descriptor-based cached metadata", async () => {
  const autocomplete = ["own", "removed"];
  Object.setPrototypeOf(autocomplete, Object.assign([], { 1: "inherited" }));
  Object.defineProperty(autocomplete, "0", {
    get() {
      Reflect.deleteProperty(autocomplete, "1");
      return "own";
    },
  });
  const generator = await createGenerator({}, { engine: "ts" });
  const meta = Object.freeze({ autocomplete });
  generator.cache.set("probe", [[0, ".probe", "color:red;", undefined, meta, undefined, undefined]]);

  const result = await generator.parseToken("probe");
  expect(result?.[0][4]?.autocomplete).toEqual(["own"]);
  expect(Object.getOwnPropertyDescriptor(result?.[0][4], "autocomplete")?.writable).toEqual(false);
});

it("copies only own context handlers when an earlier getter deletes a later item", async () => {
  const generator = await createGenerator({}, { engine: "ts" });
  const context = generator.makeContext("probe", ["probe", "probe", [], new Set()]);
  const first: VariantHandler = {};
  const handlers = [first, { selector: () => ".inherited" }];
  Object.setPrototypeOf(handlers, Object.assign([], { 1: handlers[1] }));
  Object.defineProperty(handlers, "0", {
    get() {
      Reflect.deleteProperty(handlers, "1");
      return first;
    },
  });
  context.variantHandlers = handlers;
  generator.cache.set("probe", [[0, ".probe", "color:red;", undefined, undefined, context, undefined]]);

  const result = await generator.parseToken("probe");
  expect(result?.[0][5]?.variantHandlers).toEqual([first]);
});

it("copies only own variant-match handlers when an earlier getter deletes a later item", async () => {
  const generator = await createGenerator({}, { engine: "ts" });
  const context = generator.makeContext("probe", ["probe", "probe", [], new Set()]);
  const first: VariantHandler = {};
  const handlers = [first, { selector: () => ".inherited" }];
  Object.setPrototypeOf(handlers, Object.assign([], { 1: handlers[1] }));
  Object.defineProperty(handlers, "0", {
    get() {
      Reflect.deleteProperty(handlers, "1");
      return first;
    },
  });
  context.variantMatch[2] = handlers;
  generator.cache.set("probe", [[0, ".probe", "color:red;", undefined, undefined, context, undefined]]);

  const result = await generator.parseToken("probe");
  expect(result?.[0][5]?.variantMatch[2]).toEqual([first]);
});
