import { expect, mock, test } from "bun:test";
import type { SourceCodeTransformer } from "@teacss/core";
import { applyTransformerPipeline, createContext } from "../src";

const ENGINE_INSTANCE = Symbol.for("@teacss/engine/instance");
const isRust = (generator: object) => Boolean((generator as { [ENGINE_INSTANCE]?: unknown })[ENGINE_INSTANCE]);

// createContext injects engine:"auto" as the host default; the user's config must still decide.
test("a config engine:rust beats the injected engine:auto default", async () => {
  const previous = process.env.TEACSS_ENGINE;
  delete process.env.TEACSS_ENGINE;
  try {
    const ctx = createContext({ engine: "rust", rules: [] } as never);
    await ctx.ready;
    expect(isRust(ctx.generator)).toBe(true);
  } finally {
    if (previous === undefined) delete process.env.TEACSS_ENGINE;
    else process.env.TEACSS_ENGINE = previous;
  }
});

test("a config engine:ts stays on TypeScript even when TEACSS_ENGINE asks for Rust", async () => {
  const previous = process.env.TEACSS_ENGINE;
  process.env.TEACSS_ENGINE = "rust";
  try {
    const ctx = createContext({ engine: "ts" } as never);
    await ctx.ready;
    expect(isRust(ctx.generator)).toBe(false);
  } finally {
    if (previous === undefined) delete process.env.TEACSS_ENGINE;
    else process.env.TEACSS_ENGINE = previous;
  }
});

// The first generator is built from the host default before any config loads; a config that
// asks for another engine swaps in a new owner. Transformers and extraction must see that owner.
test("after an engine swap, transformers and generation use the new owner's committed config", async () => {
  const previous = process.env.TEACSS_ENGINE;
  delete process.env.TEACSS_ENGINE;
  try {
    const seen: number[] = [];
    const ctx = createContext({
      engine: "ts",
      rules: [["a:test", { color: "red" }]],
      transformers: [{ name: "probe", transform: (_code, _id, transformerContext) => void seen.push(transformerContext.generator.config.rules.length) } satisfies SourceCodeTransformer],
    } as never);
    await ctx.ready;
    expect(isRust(ctx.generator)).toBe(false);
    await applyTransformerPipeline(ctx, '<div class="a:test"></div>', "/virtual/probe.html");
    expect(seen).toEqual([ctx.generator.config.rules.length]);
    expect(seen[0]).toBeGreaterThan(0);
    await ctx.extract('<div class="a:test"></div>', "/virtual/probe.html");
    expect((await ctx.generator.generate(ctx.tokens, { preflights: false })).css).toContain("color:red");
  } finally {
    if (previous === undefined) delete process.env.TEACSS_ENGINE;
    else process.env.TEACSS_ENGINE = previous;
  }
});

// User transformers are TS-only for the engine, so the owner is the facade on its TS backend:
// the facade generator behind the transformer-context proxies, which a TS-to-TS swap never reaches.
test("a swap to a facade owner binds transformers to that owner", async () => {
  const previous = process.env.TEACSS_ENGINE;
  delete process.env.TEACSS_ENGINE;
  try {
    const seen: object[] = [];
    const ctx = createContext({
      engine: "rust",
      shortcuts: { "a:test": "a:other" },
      transformers: [{ name: "probe", transform: (_code, _id, transformerContext) => void seen.push(transformerContext.generator.config) } satisfies SourceCodeTransformer],
    } as never);
    await ctx.ready;
    expect(ENGINE_INSTANCE in ctx.generator).toBe(true);
    await applyTransformerPipeline(ctx, '<div class="a:test"></div>', "/virtual/probe.html");
    expect(seen).toEqual([ctx.generator.config]);
  } finally {
    if (previous === undefined) delete process.env.TEACSS_ENGINE;
    else process.env.TEACSS_ENGINE = previous;
  }
});

test("a reload that switches engines releases the replaced owner", async () => {
  const previous = process.env.TEACSS_ENGINE;
  delete process.env.TEACSS_ENGINE;
  try {
    const config = { engine: "rust", shortcuts: { "a:test": "a:other" } } as { engine: string; shortcuts: Record<string, string> };
    const ctx = createContext(config as never);
    await ctx.ready;
    const first = ctx.generator as unknown as { dispose?: () => void };
    expect(isRust(first)).toBe(true);
    const dispose = mock(() => {});
    first.dispose = dispose;
    config.engine = "ts";
    await ctx.reloadConfig();
    expect(isRust(ctx.generator)).toBe(false);
    expect(dispose).toHaveBeenCalledTimes(1);
  } finally {
    if (previous === undefined) delete process.env.TEACSS_ENGINE;
    else process.env.TEACSS_ENGINE = previous;
  }
});
