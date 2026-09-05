import { expect, it } from "bun:test";
import { createContext } from "../src/index";
import { getTransformerContext } from "../src/transformer-context";

it("rejects non-callable forEach callbacks even when the backing collections are empty", async () => {
  const ctx = createContext();
  await ctx.ready;
  const { modules, tokens } = getTransformerContext(ctx);

  expect(() => modules.forEach(undefined as never)).toThrow(TypeError);
  expect(() => tokens.forEach(undefined as never)).toThrow(TypeError);
  modules.set("app.tsx", "source");
  tokens.add("token");
  const fakeCallback = { call() {} };
  expect(() => modules.forEach(fakeCallback as never)).toThrow(TypeError);
  expect(() => tokens.forEach(fakeCallback as never)).toThrow(TypeError);
});

it("calls Map callbacks with their receiver and facade without reading a call property", async () => {
  const ctx = createContext();
  await ctx.ready;
  const modules = getTransformerContext(ctx).modules;
  modules.set("app.tsx", "source");
  const receiver = {};
  const visited: unknown[] = [];
  function callback(this: unknown, value: string, key: string, owner: Map<string, string>) {
    visited.push([this === receiver, value, key, owner === modules]);
  }
  Object.defineProperty(callback, "call", {
    get() {
      throw new Error("callback.call must not be read");
    },
  });

  modules.forEach(callback, receiver);

  expect(visited).toEqual([[true, "source", "app.tsx", true]]);
});

it("calls Set callbacks with their receiver and detached facade without reading a call property", async () => {
  const ctx = createContext();
  await ctx.ready;
  const tokens = getTransformerContext(ctx).tokens;
  await ctx.reloadConfig();
  tokens.add("old-token");
  const receiver = {};
  const visited: unknown[] = [];
  function callback(this: unknown, value: string, key: string, owner: Set<string>) {
    visited.push([this === receiver, value, key, owner === tokens]);
  }
  Object.defineProperty(callback, "call", {
    get() {
      throw new Error("callback.call must not be read");
    },
  });

  tokens.forEach(callback, receiver);

  expect(visited).toEqual([[true, "old-token", "old-token", true]]);
  expect(ctx.tokens.has("old-token")).toEqual(false);
});
