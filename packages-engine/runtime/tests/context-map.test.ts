import { expect, it } from "bun:test";
import type { BetterMap } from "@teacss/core";
import { applyTransformerPipeline, createContext } from "../src/index";
import { getTransformerContext } from "../src/transformer-context";

// The project targets ES2022; these newer Map methods are already present in Bun.
type InsertionMap<K, V> = BetterMap<K, V> & {
  getOrInsert(key: K, defaultValue: V): V;
  getOrInsertComputed(key: K, callback: (key: K) => V): V;
};

it("uses the active module map for getOrInsert hits and insertions", async () => {
  const ctx = createContext();
  await ctx.ready;
  await ctx.extract("source", "app.tsx");
  const modules = getTransformerContext(ctx).modules as InsertionMap<string, string>;

  expect(modules.getOrInsert("app.tsx", "wrong")).toEqual("source");
  expect(modules.getOrInsert("new.tsx", "new source")).toEqual("new source");
  expect(ctx.modules.get("new.tsx")).toEqual("new source");
  expect([...modules]).toEqual([
    ["app.tsx", "source"],
    ["new.tsx", "new source"],
  ]);
});

it("computes missing module values once and overwrites reentrant insertions", async () => {
  const ctx = createContext();
  await ctx.ready;
  await ctx.extract("source", "app.tsx");
  const modules = getTransformerContext(ctx).modules as InsertionMap<string, string>;
  let calls = 0;

  expect(
    modules.getOrInsertComputed("app.tsx", () => {
      calls++;
      return "wrong";
    }),
  ).toEqual("source");
  expect(calls).toEqual(0);
  expect(
    modules.getOrInsertComputed("new.tsx", (key) => {
      calls++;
      modules.set(key, "intermediate");
      return "computed source";
    }),
  ).toEqual("computed source");
  expect(calls).toEqual(1);
  expect(ctx.modules.get("new.tsx")).toEqual("computed source");
  expect(() => modules.getOrInsertComputed("app.tsx", undefined as never)).toThrow(TypeError);
});

it("keeps insertions through detached module maps out of the live context", async () => {
  const ctx = createContext();
  await ctx.ready;
  const modules = getTransformerContext(ctx).modules as InsertionMap<string, string>;
  await ctx.reloadConfig();

  modules.getOrInsert("old.tsx", "old source");
  modules.getOrInsertComputed("other.tsx", () => "other source");

  expect(modules.get("old.tsx")).toEqual("old source");
  expect(modules.get("other.tsx")).toEqual("other source");
  expect(ctx.modules.has("old.tsx")).toEqual(false);
  expect(ctx.modules.has("other.tsx")).toEqual(false);
});

it("preserves existing undefined values and leaves failed computations absent", async () => {
  const ctx = createContext();
  await ctx.ready;
  const modules = getTransformerContext(ctx).modules as InsertionMap<string, string | undefined>;
  modules.set("empty.tsx", undefined);
  let calls = 0;
  const failure = new Error("computation failed");

  expect(modules.getOrInsert("empty.tsx", "fallback")).toEqual(undefined);
  expect(
    modules.getOrInsertComputed("empty.tsx", () => {
      calls++;
      return "fallback";
    }),
  ).toEqual(undefined);
  expect(calls).toEqual(0);
  expect(() =>
    modules.getOrInsertComputed("failed.tsx", () => {
      throw failure;
    }),
  ).toThrow(failure);
  expect(modules.has("failed.tsx")).toEqual(false);
});

it("writes into staging storage without leaking a failed candidate into live modules", async () => {
  const failure = new Error("staging failed");
  let staging = false;
  let observed: string | undefined;
  const ctx = createContext({
    transformers: [
      {
        name: "staging-map",
        idFilter: () => true,
        transform(_code, _id, context) {
          if (!staging) return;
          const modules = context.modules as InsertionMap<string, string>;
          modules.getOrInsertComputed("candidate.tsx", () => "candidate source");
          observed = modules.get("candidate.tsx");
          throw failure;
        },
      },
    ],
  });
  await ctx.ready;
  await applyTransformerPipeline(ctx, "source", "app.tsx");
  const previous = ctx.generator.config;
  staging = true;

  await expect(ctx.reloadConfig()).rejects.toThrow(failure);

  expect(observed).toEqual("candidate source");
  expect(ctx.modules.has("candidate.tsx")).toEqual(false);
  expect(ctx.generator.config === previous).toEqual(true);
});
