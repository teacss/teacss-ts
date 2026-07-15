import { describe, expect, it } from "bun:test";
import type { UserConfig } from "@teacss/core";
import { applyTransformerPipeline, applyTransformers, createContext, defaultFilesystemGlobs, defaultPipelineInclude } from "../src/index";

describe("defaults", () => {
  it("pipeline include matches common source files", () => {
    expect(defaultPipelineInclude.some((re) => re.test("App.tsx"))).toBe(true);
    expect(defaultFilesystemGlobs.join(",")).toContain("tsx");
  });

  it("preserves the caller's envMode default after context reload", async () => {
    const ctx = createContext(undefined, { envMode: "build" });
    await ctx.ready;

    expect(ctx.generator.config.envMode).toBe("build");
  });

  it("does not let explicit undefined inline values clear caller defaults", async () => {
    const ctx = createContext<UserConfig>({ envMode: undefined }, { envMode: "dev" });
    await ctx.ready;

    expect((await ctx.getConfig()).envMode).toEqual("dev");
    expect(ctx.generator.config.envMode).toEqual("dev");
  });

  it("tracks an explicit reload through the ready promise", async () => {
    const ctx = createContext();
    await ctx.ready;

    const reload = ctx.reloadConfig();

    expect(Object.is(ctx.ready, reload)).toEqual(true);
    await reload;
  });

  it("allows lifecycle listeners to unsubscribe", async () => {
    const ctx = createContext();
    await ctx.ready;
    let invalidations = 0;
    let reloads = 0;
    const stopInvalidations = ctx.onInvalidate(() => {
      invalidations++;
    });
    const stopReloads = ctx.onReload(() => {
      reloads++;
    });

    ctx.invalidate();
    await ctx.reloadConfig();
    expect(invalidations).toEqual(2);
    expect(reloads).toEqual(1);

    stopInvalidations();
    stopReloads();
    ctx.invalidate();
    await ctx.reloadConfig();
    expect(invalidations).toEqual(2);
    expect(reloads).toEqual(1);
  });

  it("keeps dispatching when a listener unsubscribes itself", async () => {
    const ctx = createContext();
    await ctx.ready;
    const calls: string[] = [];
    let stopFirst = () => {};
    stopFirst = ctx.onReload(() => {
      calls.push("first");
      stopFirst();
    });
    ctx.onReload(() => {
      calls.push("second");
    });

    await ctx.reloadConfig();
    await ctx.reloadConfig();

    expect(calls).toEqual(["first", "second", "second"]);
  });

  it("keeps duplicate subscriptions independently disposable", async () => {
    const ctx = createContext();
    await ctx.ready;
    let calls = 0;
    const listener = () => {
      calls++;
    };
    const stopFirst = ctx.onInvalidate(listener);
    const stopSecond = ctx.onInvalidate(listener);

    stopFirst();
    stopFirst();
    ctx.invalidate();
    expect(calls).toEqual(1);

    stopSecond();
    ctx.invalidate();
    expect(calls).toEqual(1);
  });

  it("drains settled tasks after a flush failure", async () => {
    const ctx = createContext();
    await ctx.ready;
    ctx.tasks.push(Promise.reject(new Error("task failed")));

    await expect(ctx.flushTasks()).rejects.toThrow("task failed");
    expect(ctx.tasks).toEqual([]);
    await expect(ctx.flushTasks()).resolves.toEqual(undefined);
  });

  it("drains each task when flushes overlap", async () => {
    const ctx = createContext();
    await ctx.ready;
    let resolveFirst!: () => void;
    let resolveSecond!: () => void;
    const firstTask = new Promise<void>((resolve) => {
      resolveFirst = resolve;
    });
    const secondTask = new Promise<void>((resolve) => {
      resolveSecond = resolve;
    });

    ctx.tasks.push(firstTask);
    const firstFlush = ctx.flushTasks();
    ctx.tasks.push(secondTask);
    const secondFlush = ctx.flushTasks();

    resolveFirst();
    await firstFlush;
    expect(ctx.tasks).toEqual([secondTask]);

    resolveSecond();
    await secondFlush;
    expect(ctx.tasks).toEqual([]);
  });

  it("matches custom virtual module prefixes literally", async () => {
    const ctx = createContext({ virtualModulePrefix: "tea+dev" });
    await ctx.ready;
    const { RESOLVED_ID_RE, RESOLVED_ID_WITH_QUERY_RE } = await ctx.getVMPRegexes();

    expect(RESOLVED_ID_RE.test("/tea+dev.css")).toEqual(true);
    expect(RESOLVED_ID_WITH_QUERY_RE.test("/tea+dev.css?inline")).toEqual(true);
    expect(RESOLVED_ID_RE.test("/teaaaaadev.css")).toEqual(false);
    expect(RESOLVED_ID_RE.test("/tea+devXcss")).toEqual(false);
  });

  it("keeps the latest tokens when module extractions finish out of order", async () => {
    let markFirstStarted = () => {};
    let releaseFirst = () => {};
    const firstStarted = new Promise<void>((resolve) => {
      markFirstStarted = resolve;
    });
    const firstRelease = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    const ctx = createContext({
      extractors: [
        {
          name: "delayed",
          async extract({ code }) {
            if (code === "old-token") {
              markFirstStarted();
              await firstRelease;
            }
            return [code];
          },
        },
      ],
    });
    await ctx.ready;

    const first = ctx.extract("old-token", "app.tsx");
    await firstStarted;
    await ctx.extract("new-token", "app.tsx");
    releaseFirst();
    await first;

    expect(Array.from(ctx.tokens)).toEqual(["new-token"]);
  });

  it("does not restore tokens from an extraction that finishes after deletion", async () => {
    let markStarted = () => {};
    let release = () => {};
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const ctx = createContext({
      extractors: [
        {
          name: "delayed",
          async extract({ code }) {
            markStarted();
            await pending;
            return [code];
          },
        },
      ],
    });
    await ctx.ready;

    const extraction = ctx.extract("old-token", "app.tsx");
    await started;
    await ctx.extract("", "app.tsx");
    release();
    await extraction;

    expect(Array.from(ctx.tokens)).toEqual([]);
    expect(ctx.modules.has("app.tsx")).toEqual(false);
  });

  it("does not add anonymous tokens from an extraction that finishes after reload", async () => {
    let markStarted = () => {};
    let release = () => {};
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const config = {
      extractors: [
        {
          name: "old-delayed",
          async extract({ code }: { code: string }) {
            markStarted();
            await pending;
            return [code];
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;

    const stale = ctx.extract("old-token");
    await started;
    config.extractors = [
      {
        name: "new",
        async extract({ code }: { code: string }) {
          return [code];
        },
      },
    ];
    await ctx.reloadConfig();
    release();
    await stale;

    expect(Array.from(ctx.tokens)).toEqual([]);
    await ctx.extract("new-token");
    expect(Array.from(ctx.tokens)).toEqual(["new-token"]);
  });

  it("notifies stateful transformers when a tracked module is deleted", async () => {
    const removed: string[] = [];
    const ctx = createContext({
      transformers: [
        {
          name: "stateful",
          transform() {},
          onModuleRemoved(id) {
            removed.push(id);
          },
        },
      ],
    });
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");

    await ctx.extract("", "app.tsx");

    expect(removed).toEqual(["app.tsx"]);
  });

  it("removes tracked modules excluded by a reloaded pipeline filter", async () => {
    const config = { content: { pipeline: { include: [/app\.tsx$/] } } };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");

    config.content.pipeline.include = [/other\.tsx$/];
    await ctx.reloadConfig();

    expect(Array.from(ctx.tokens)).toEqual([]);
    expect(ctx.modules.has("app.tsx")).toEqual(false);
  });
});

describe("applyTransformers", () => {
  // Minimal stand-in for TeacssPluginContext — only the fields applyTransformers reads.
  const ctxWith = (transformers: any[]): any => ({ generator: { config: { transformers } }, filter: () => true });

  it("returns undefined when there are no transformers", async () => {
    expect(await applyTransformers(ctxWith([]), "a{}", "a.ts")).toBeUndefined();
  });

  it("applies a matching default-enforce transformer", async () => {
    const ctx = ctxWith([{ transform: (s: any) => s.append("/*x*/") }]);
    const res = await applyTransformers(ctx, "a{}", "a.ts");
    expect(res?.code).toBe("a{}/*x*/");
  });

  it("composes multiple transformer maps back to the original source", async () => {
    const ctx = ctxWith([{ transform: (s: any) => s.remove(0, 1) }, { transform: (s: any) => s.prepend("X") }]);
    const res = await applyTransformers(ctx, "abc", "a.ts");

    expect(res?.code).toEqual("Xbc");
    expect(res?.map.mappings).toEqual("CAAC,CAAC");
    expect(res?.map.sourcesContent).toEqual(["abc"]);
  });

  it("keeps skipped regions masked across multiple transformers in one phase", async () => {
    const original = "/* @teacss-skip-start */inside/* @teacss-skip-end */outside";
    const ctx = ctxWith([
      { transform: (s: any) => s.append("!") },
      {
        transform(s: any) {
          const start = s.toString().indexOf("inside");
          if (start >= 0) s.overwrite(start, start + "inside".length, "changed");
        },
      },
    ]);

    const res = await applyTransformers(ctx, original, "a.ts");

    expect(res?.code).toEqual(`${original}!`);
  });

  it("skips transformers whose enforce phase does not match", async () => {
    const ctx = ctxWith([{ enforce: "pre", transform: (s: any) => s.append("X") }]);
    expect(await applyTransformers(ctx, "a", "a.ts", "default")).toBeUndefined();
  });

  it("threads transformed code through pre, default, and post phases", async () => {
    const ctx = ctxWith([
      { enforce: "pre", transform: (s: any) => s.append("P") },
      { enforce: "default", transform: (s: any) => s.append("D") },
      { enforce: "post", transform: (s: any) => s.append("S") },
    ]);
    const res = await applyTransformerPipeline(ctx, "a", "a.ts");
    expect(res?.code).toBe("aPDS");
  });

  it("composes pre, default, and post maps back to the pipeline input", async () => {
    const ctx = ctxWith([
      { enforce: "pre", transform: (s: any) => s.remove(0, 1) },
      { enforce: "default", transform: (s: any) => s.prepend("X") },
      { enforce: "post", transform: (s: any) => s.append("Y") },
    ]);
    const res = await applyTransformerPipeline(ctx, "abc", "a.ts");

    expect(res?.code).toEqual("XbcY");
    expect(res?.map.mappings).toEqual("CAAC,CAAC");
    expect(res?.map.sourcesContent).toEqual(["abc"]);
  });

  it("returns undefined when the three-phase pipeline makes no change", async () => {
    expect(await applyTransformerPipeline(ctxWith([]), "a", "a.ts")).toBeUndefined();
  });
});
