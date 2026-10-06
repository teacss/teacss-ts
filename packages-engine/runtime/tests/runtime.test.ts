import { describe, expect, it, spyOn } from "bun:test";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { originalPositionFor, TraceMap } from "@jridgewell/trace-mapping";
import { extractorSplit, IGNORE_COMMENT, type SourceCodeTransformer, type UserConfig } from "@teacss/core";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard } from "@teacss/preset-standard";
import { consola } from "consola";
import MagicString from "magic-string";
import { applyTransformerPipeline, applyTransformers, createContext, defaultFilesystemGlobs, defaultPipelineInclude, getModuleOutput } from "../src/index";
import { acquireModuleLifecycle, getModuleContent, getModulePhaseVersion, getModulePipelineVersion, getModuleRemovalVersion, getModuleSource } from "../src/module-state";
import { getTransformerContext } from "../src/transformer-context";
import { replayTransformerPipeline } from "../src/transformers";

describe("defaults", () => {
  it("pipeline include matches common source files", () => {
    expect(defaultPipelineInclude.some((re) => re.test("App.tsx"))).toBe(true);
    expect(defaultFilesystemGlobs.join(",")).toContain("tsx");
  });

  it("matches the literal Vine extension rather than arbitrary characters or path separators", async () => {
    const ctx = createContext();
    await ctx.ready;

    expect(defaultPipelineInclude.some((re) => re.test("Component.vine.ts"))).toEqual(true);
    expect(defaultPipelineInclude.some((re) => re.test("Component.vine.ts?module"))).toEqual(true);
    expect(defaultPipelineInclude.some((re) => re.test("Component.vineXts"))).toEqual(false);
    expect(defaultPipelineInclude.some((re) => re.test("components.vine/ts"))).toEqual(false);
    expect(ctx.filter("token", "Component.vine.ts")).toEqual(true);
    expect(ctx.filter("token", "Component.vine.ts?module#fragment")).toEqual(true);
    expect(ctx.filter("token", "Component.vineXts")).toEqual(false);
    expect(ctx.filter("token", "components.vine/ts")).toEqual(false);
    expect(ctx.filter("token", "components.vine\\ts")).toEqual(false);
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

  it("uses pipeline filters resolved from presets", async () => {
    const ctx = createContext({
      presets: [
        {
          name: "preset-filter",
          content: { pipeline: { include: [/only[.]tea$/] } },
        },
      ],
    });
    await ctx.ready;

    expect(ctx.filter("token", "app.tsx")).toEqual(false);
    expect(ctx.filter("token", "only.tea")).toEqual(true);
  });

  it("keeps the default pipeline filter when content does not configure it", async () => {
    const ctx = createContext({ content: { filesystem: [] } });
    await ctx.ready;

    expect(ctx.filter("token", "app.tsx")).toEqual(true);
    expect(ctx.filter("token", "app.js")).toEqual(false);
    expect(ctx.filter("token", "styles.css")).toEqual(false);
    expect(ctx.filter("token", "notes.txt")).toEqual(false);
  });

  it("resolves pipeline globs from an explicit CSS entry directory", async () => {
    const root = mkdtempSync(join(tmpdir(), "teacss-runtime-entry-filter-"));
    const entry = join(root, "styles", "index.css");
    const preset = join(root, "styles", "preset.mjs");
    const source = join(root, "styles", "src", "app.tsx");

    try {
      mkdirSync(join(root, "styles"), { recursive: true });
      writeFileSync(preset, 'export default { name: "entry-filter", content: { pipeline: { include: ["./src/**/*.tsx"] } } };\n');
      writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');
      const ctx = createContext(entry);
      await ctx.ready;

      expect(ctx.filter("token", source)).toEqual(true);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it("removes complete query and hash suffixes before pipeline filtering", async () => {
    const ctx = createContext({
      content: { pipeline: { include: [/[.]tsx$/] } },
    });
    await ctx.ready;

    expect(ctx.filter("token", "app.tsx?raw")).toEqual(true);
    expect(ctx.filter("token", "app.tsx?vue&type=script")).toEqual(true);
    expect(ctx.filter("token", "app.tsx#fragment")).toEqual(true);
  });

  it("strips multiline query and fragment suffixes before filtering and reloading modules", async () => {
    const ctx = createContext({ content: { pipeline: { include: [/[.]tsx$/] } } });
    await ctx.ready;
    const id = "app.tsx?source=first\nsecond#fragment";

    expect(ctx.filter("token", id)).toEqual(true);
    expect(ctx.filter("token", "app.tsx#first\rsecond")).toEqual(true);
    expect(ctx.filter("token", "app.tsx?first\u2028second")).toEqual(true);
    expect(ctx.filter("token", "app.tsx#first\u2029second")).toEqual(true);
    await ctx.extract("module-token", id);
    await ctx.reloadConfig();

    expect(ctx.modules.get(id)).toEqual("module-token");
    expect([...ctx.tokens]).toEqual(["module-token"]);
  });

  it("does not let multiline suffix contents make an excluded path look like a source file", async () => {
    const ctx = createContext();
    await ctx.ready;

    expect(ctx.filter("token", "notes.txt?source=\napp.tsx")).toEqual(false);
    expect(ctx.filter("token", "notes.txt#source=\rapp.tsx")).toEqual(false);
    expect(ctx.filter("token", "notes.txt?source=\u2028app.tsx")).toEqual(false);
    expect(ctx.filter("token", "notes.txt#source=\u2029app.tsx")).toEqual(false);
    expect(ctx.filter("token", "directory\nname/app.tsx")).toEqual(true);
  });

  it("evaluates each tracked module filter once while staging a reload", async () => {
    const include = /[.]tsx$/;
    const test = include.test.bind(include);
    let filterChecks = 0;
    include.test = (id) => {
      filterChecks++;
      return test(id);
    };
    const ctx = createContext({ content: { pipeline: { include: [include] } } });
    await ctx.ready;
    await ctx.extract("first:token", "first.tsx");
    await ctx.extract("second-token", "second.tsx");
    await ctx.extract("third-token", "third.tsx");
    filterChecks = 0;

    await ctx.reloadConfig();

    expect(filterChecks).toEqual(3);
    expect(Array.from(ctx.modules.keys())).toEqual(["first.tsx", "second.tsx", "third.tsx"]);
    expect(Array.from(ctx.tokens)).toEqual(["first:token", "second-token", "third-token"]);
  });

  it("reuses unchanged default extraction while staging a config reload", async () => {
    let extractionCalls = 0;
    const config: UserConfig = { rules: [["first:token", { color: "red" }]] };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("first:token second-token", "app.tsx");
    const prepareConfig = ctx.generator.prepareConfig.bind(ctx.generator);
    ctx.generator.prepareConfig = async (...args) => {
      const prepared = await prepareConfig(...args);
      const applyExtractors = prepared.generator.applyExtractors.bind(prepared.generator);
      prepared.generator.applyExtractors = ((...extractorArgs: Parameters<typeof applyExtractors>) => {
        extractionCalls++;
        return applyExtractors(...extractorArgs);
      }) as typeof prepared.generator.applyExtractors;
      return prepared;
    };
    config.rules = [["first:token", { color: "blue" }]];

    await ctx.reloadConfig();

    expect(extractionCalls).toEqual(0);
    expect(Array.from(ctx.tokens)).toEqual(["first:token", "second-token"]);
  });

  it("reextracts tracked modules when replay changes the candidate extractors", async () => {
    let installBrokenExtractor = false;
    const transformer: SourceCodeTransformer = {
      name: "candidate-extractor-mutation",
      transform(_code, _id, { generator }) {
        if (!installBrokenExtractor) return;
        generator.config.extractors.push({
          name: "broken",
          extract() {
            throw new Error("extract failed");
          },
        });
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    const transformed = await applyTransformerPipeline(ctx, "base", "app.tsx");
    await ctx.extract(transformed?.code ?? "base", "app.tsx");
    const previousConfig = ctx.generator.config;
    installBrokenExtractor = true;

    await expect(ctx.reloadConfig()).rejects.toThrow("extract failed");
    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
    expect(Array.from(ctx.tokens)).toEqual(["base"]);
  });

  it("reextracts changed modules after staged tasks change the candidate extractors", async () => {
    let stageMutation = false;
    let releaseTask = () => {};
    let markExtractionFinished = () => {};
    const taskRelease = new Promise<void>((resolve) => {
      releaseTask = resolve;
    });
    const extractionFinished = new Promise<void>((resolve) => {
      markExtractionFinished = resolve;
    });
    const transformer: SourceCodeTransformer = {
      name: "task-extractor-mutation",
      transform(code, _id, { generator, tasks }) {
        if (!stageMutation) return;
        code.overwrite(0, code.original.length, "changed");
        tasks.push(
          taskRelease.then(() => {
            generator.config.extractors.push({
              name: "broken",
              extract() {
                throw new Error("broken committed");
              },
            });
          }),
        );
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    const transformed = await applyTransformerPipeline(ctx, "base", "app.tsx");
    await ctx.extract(transformed?.code ?? "base", "app.tsx");
    const previousConfig = ctx.generator.config;
    const prepareConfig = ctx.generator.prepareConfig.bind(ctx.generator);
    ctx.generator.prepareConfig = async (...args) => {
      const prepared = await prepareConfig(...args);
      const applyExtractors = prepared.generator.applyExtractors.bind(prepared.generator);
      prepared.generator.applyExtractors = (async (...extractorArgs: Parameters<typeof applyExtractors>) => {
        const extracted = await applyExtractors(...extractorArgs);
        if (extractorArgs[0] === "changed") markExtractionFinished();
        return extracted;
      }) as typeof prepared.generator.applyExtractors;
      return prepared;
    };
    stageMutation = true;
    const reload = ctx.reloadConfig();
    await extractionFinished;
    releaseTask();

    await expect(reload).rejects.toThrow("broken committed");
    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
    expect(ctx.modules.get("app.tsx")).toEqual("base");
    expect(Array.from(ctx.tokens)).toEqual(["base"]);
  });

  it("reextracts tokens that were produced by a temporary default extractor override", async () => {
    const ctx = createContext();
    await ctx.ready;
    const originalExtract = extractorSplit.extract;
    try {
      extractorSplit.extract = ({ code }) => [`mutated:${code}`];
      await ctx.extract("base", "app.tsx");
    } finally {
      extractorSplit.extract = originalExtract;
    }
    expect(Array.from(ctx.tokens)).toEqual(["mutated:base"]);

    await ctx.reloadConfig();

    expect(Array.from(ctx.tokens)).toEqual(["base"]);
  });

  it("reextracts tokens after the public module snapshot changes", async () => {
    const ctx = createContext();
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");
    ctx.modules.set("app.tsx", "new-token");

    await ctx.reloadConfig();

    expect(ctx.modules.get("app.tsx")).toEqual("new-token");
    expect(Array.from(ctx.tokens)).toEqual(["new-token"]);
  });

  it("tracks an explicit reload through the ready promise", async () => {
    const ctx = createContext();
    await ctx.ready;

    const reload = ctx.reloadConfig();

    expect(Object.is(ctx.ready, reload)).toEqual(true);
    await reload;
  });

  it("keeps the generator identity and config subscriptions across reload", async () => {
    const config: UserConfig = { rules: [["tone:initial", { color: "blue" }]] };
    const ctx = createContext(config);
    await ctx.ready;
    const generator = ctx.generator;
    let configEvents = 0;
    let eventTransformerConfig: object | undefined;
    let eventInvalidations = 0;
    ctx.onInvalidate(() => {
      eventInvalidations++;
    });
    generator.events.on("config", () => {
      configEvents++;
      const transformerContext = getTransformerContext(ctx);
      eventTransformerConfig = transformerContext.generator.config;
      transformerContext.invalidate();
    });

    config.rules = [["tone:next", { color: "green" }]];
    await ctx.reloadConfig();

    expect(Object.is(ctx.generator, generator)).toEqual(true);
    expect(configEvents).toEqual(1);
    expect(Object.is(eventTransformerConfig, ctx.generator.config)).toEqual(true);
    expect(eventInvalidations).toEqual(2);
  });

  it("publishes the next pipeline filter before config observer microtasks run", async () => {
    const config: UserConfig = { content: { pipeline: { include: ["**/*.old"] } } };
    const ctx = createContext(config);
    await ctx.ready;
    const observedFilters: boolean[] = [];
    ctx.generator.events.on("config", () => {
      queueMicrotask(() => observedFilters.push(ctx.filter("token", "only.tea")));
    });

    config.content = { pipeline: { include: ["**/*.tea"] } };
    await ctx.reloadConfig();

    expect(observedFilters).toEqual([true]);
  });

  it("detaches the previous transformer context before reload observer microtasks run", async () => {
    let capturedContext: ReturnType<typeof getTransformerContext> | undefined;
    const config: UserConfig = {
      transformers: [
        {
          name: "capture-context",
          transform(_code, _id, transformerContext) {
            capturedContext = transformerContext;
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "source", "app.tsx");
    if (!capturedContext) throw new Error("transformer context was not captured");
    const previousTransformerContext = capturedContext;
    const observedTaskCounts: number[] = [];
    ctx.generator.events.on("config", () => {
      previousTransformerContext.tasks.push(Promise.resolve());
    });
    ctx.onReload(() => {
      queueMicrotask(() => observedTaskCounts.push(previousTransformerContext.tasks.length));
    });

    config.transformers = [{ name: "replacement", transform() {} }];
    await ctx.reloadConfig();

    expect(observedTaskCounts).toEqual([0]);
  });

  it("dispatches reload observers in the same turn as module publication", async () => {
    let invalidations = 0;
    let reloads = 0;
    const observedEvents: Array<[number, number]> = [];
    const config: UserConfig = { transformers: [{ name: "initial", transform() {} }] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old", "app.tsx");
    await ctx.extract("old", "app.tsx");
    ctx.onInvalidate(() => {
      invalidations++;
    });
    ctx.onReload(() => {
      reloads++;
    });
    const setModule = ctx.modules.set.bind(ctx.modules);
    ctx.modules.set = ((id: string, code: string) => {
      const result = setModule(id, code);
      if (id === "app.tsx" && code === "old new") queueMicrotask(() => observedEvents.push([invalidations, reloads]));
      return result;
    }) as typeof ctx.modules.set;

    config.transformers = [
      {
        name: "replacement",
        transform(code) {
          const source = code.toString();
          code.update(0, source.length, `${source} new`);
        },
      },
    ];
    await ctx.reloadConfig();

    expect(observedEvents).toEqual([[1, 1]]);
  });

  it("reports post-commit cleanup errors before reload observer microtasks run", async () => {
    const order: string[] = [];
    const report = spyOn(console, "error").mockImplementation((label) => {
      if (label === "[@teacss/runtime] Post-commit module cleanup failed:") order.push("report");
    });
    const config: UserConfig = {
      transformers: [
        {
          name: "failing-cleanup",
          transform() {},
          onModuleRemoved() {
            throw new Error("cleanup failed");
          },
        },
      ],
    };
    const ctx = createContext(config);

    try {
      await ctx.ready;
      await applyTransformerPipeline(ctx, "source", "app.tsx");
      await ctx.extract("source", "app.tsx");
      ctx.onReload(() => {
        queueMicrotask(() => order.push("observer-microtask"));
      });

      config.transformers = [{ name: "replacement", transform() {} }];
      await ctx.reloadConfig();

      expect(order).toEqual(["report", "observer-microtask"]);
    } finally {
      report.mockRestore();
    }
  });

  it("keeps anonymous tokens added after config commit while old transformer cleanup is pending", async () => {
    let markCleanupStarted = () => {};
    let releaseCleanup = () => {};
    const cleanupStarted = new Promise<void>((resolve) => {
      markCleanupStarted = resolve;
    });
    const cleanupRelease = new Promise<void>((resolve) => {
      releaseCleanup = resolve;
    });
    const config: UserConfig = {
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
      transformers: [
        {
          name: "old-cleanup",
          transform() {},
          async onModuleRemoved() {
            markCleanupStarted();
            await cleanupRelease;
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "module-token", "app.tsx");
    await ctx.extract("module-token", "app.tsx");

    config.transformers = [];
    const reload = ctx.reloadConfig();
    await cleanupStarted;
    await ctx.extract("anonymous-token");
    releaseCleanup();
    await reload;

    expect(Array.from(ctx.tokens)).toEqual(["module-token", "anonymous-token"]);
  });

  it("publishes staged tokens before public tokens added during and after config commit", async () => {
    let markCleanupStarted = () => {};
    let releaseCleanup = () => {};
    const cleanupStarted = new Promise<void>((resolve) => {
      markCleanupStarted = resolve;
    });
    const cleanupRelease = new Promise<void>((resolve) => {
      releaseCleanup = resolve;
    });
    const config: UserConfig = {
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
      transformers: [
        {
          name: "old-cleanup",
          transform() {},
          async onModuleRemoved() {
            markCleanupStarted();
            await cleanupRelease;
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "module-token", "app.tsx");
    await ctx.extract("module-token", "app.tsx");
    ctx.generator.events.on("config", () => {
      ctx.tokens.add("observer-token");
    });

    config.transformers = [
      {
        name: "staged-token",
        transform(_code, _id, { tokens }) {
          tokens.add("staged-token");
        },
      },
    ];
    const reload = ctx.reloadConfig();
    await cleanupStarted;
    ctx.tokens.add("public-token");
    ctx.tokens.delete("public-token");
    ctx.tokens.add("public-token");
    releaseCleanup();
    await reload;

    expect(Array.from(ctx.tokens)).toEqual(["module-token", "staged-token", "observer-token", "public-token"]);
  });

  it("keeps committed reload state when observers and old cleanup fail", async () => {
    const report = spyOn(console, "error").mockImplementation(() => {});
    let cleanupCalls = 0;
    let configObserverCalls = 0;
    let invalidationObserverCalls = 0;
    let reloadObserverCalls = 0;
    const config: UserConfig = {
      transformers: [
        {
          name: "old",
          transform() {},
          onModuleRemoved() {
            cleanupCalls++;
            throw new Error("cleanup observer failed");
          },
        },
      ],
    };
    const ctx = createContext(config);

    try {
      await ctx.ready;
      await applyTransformerPipeline(ctx, "old", "app.tsx");
      await ctx.extract("old", "app.tsx");
      ctx.generator.events.on("config", () => {
        throw new Error("config observer failed");
      });
      ctx.generator.events.on("config", () => {
        configObserverCalls++;
      });
      ctx.onInvalidate(() => {
        throw new Error("invalidation observer failed");
      });
      ctx.onInvalidate(() => {
        invalidationObserverCalls++;
      });
      ctx.onReload(() => {
        throw new Error("reload observer failed");
      });
      ctx.onReload(() => {
        reloadObserverCalls++;
      });

      config.transformers = [{ name: "replacement", transform() {} }];
      await ctx.reloadConfig();

      expect(ctx.generator.config.transformers?.[0]?.name).toEqual("replacement");
      expect((await ctx.getConfig()).transformers?.[0]?.name).toEqual("replacement");
      expect(cleanupCalls).toEqual(1);
      expect(configObserverCalls).toEqual(1);
      expect(invalidationObserverCalls).toEqual(1);
      expect(reloadObserverCalls).toEqual(1);
      expect(report.mock.calls.length).toEqual(4);
      expect(report.mock.calls.every((call) => call[1] instanceof AggregateError)).toEqual(true);

      await applyTransformerPipeline(ctx, "current", "app.tsx");
      await ctx.extract("current", "app.tsx");
      expect(ctx.modules.get("app.tsx")).toEqual("current");
    } finally {
      report.mockRestore();
    }
  });

  it("keeps a committed reload successful when the diagnostic sink throws", async () => {
    const config: UserConfig = {
      transformers: [
        {
          name: "old",
          transform() {},
          onModuleRemoved() {
            throw new Error("cleanup failed");
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "source", "app.tsx");
    await ctx.extract("source", "app.tsx");
    const notifications: string[] = [];
    ctx.onInvalidate(() => {
      throw new Error("invalidation failed");
    });
    ctx.onInvalidate(() => {
      notifications.push("invalidate");
    });
    ctx.onReload(() => {
      throw new Error("reload observer failed");
    });
    ctx.onReload(() => {
      notifications.push("reload");
    });
    const report = spyOn(console, "error").mockImplementation(() => {
      throw new Error("diagnostic sink failed");
    });

    try {
      config.transformers = [{ name: "replacement", transform() {} }];
      await ctx.reloadConfig();

      expect(ctx.generator.config.transformers?.[0]?.name).toEqual("replacement");
      expect((await ctx.getConfig()).transformers?.[0]?.name).toEqual("replacement");
      expect(notifications).toEqual(["invalidate", "reload"]);
      expect(report.mock.calls.length).toEqual(3);
    } finally {
      report.mockRestore();
    }
  });

  it("finishes module removal cleanup when invalidation diagnostics cannot be logged", async () => {
    const removed: string[] = [];
    const ctx = createContext({
      transformers: [
        {
          name: "cleanup",
          transform() {},
          onModuleRemoved(id) {
            removed.push(id);
          },
        },
      ],
    });
    await ctx.ready;
    await ctx.extract("source", "app.tsx");
    ctx.onInvalidate(() => {
      throw new Error("invalidation failed");
    });
    const report = spyOn(console, "error").mockImplementation(() => {
      throw new Error("diagnostic sink failed");
    });

    try {
      await ctx.extract("", "app.tsx");

      expect(removed).toEqual(["app.tsx"]);
      expect(ctx.modules.has("app.tsx")).toEqual(false);
      expect([...ctx.tokens]).toEqual([]);
      expect(report.mock.calls.length).toEqual(1);
    } finally {
      report.mockRestore();
    }
  });

  it("releases module locks and restores the old transformer context when commit throws", async () => {
    const config: UserConfig = { transformers: [{ name: "initial", transform() {} }] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old", "app.tsx");
    await ctx.extract("old", "app.tsx");
    const previousConfig = ctx.generator.config;
    const commitConfig = ctx.generator.commitConfig;
    ctx.generator.commitConfig = () => {
      throw new Error("commit failed before commit point");
    };
    config.transformers = [{ name: "candidate", transform() {} }];

    await expect(ctx.reloadConfig()).rejects.toThrow("commit failed before commit point");
    ctx.generator.commitConfig = commitConfig;
    const update = ctx.extract("current", "app.tsx").then(() => true);
    const settled = await Promise.race([
      update,
      new Promise<false>((resolve) => {
        setTimeout(() => resolve(false), 50);
      }),
    ]);

    expect(settled).toEqual(true);
    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
    expect(Object.is(getTransformerContext(ctx).generator.config, previousConfig)).toEqual(true);
    expect(ctx.modules.get("app.tsx")).toEqual("current");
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

  it("disposes large listener registries without quadratic work", async () => {
    const ctx = createContext();
    await ctx.ready;
    let calls = 0;
    const listener = () => {
      calls++;
    };
    const disposers = Array.from({ length: 100_000 }, () => ctx.onInvalidate(listener));
    const startedAt = performance.now();

    for (const dispose of disposers) dispose();

    expect(performance.now() - startedAt < 250).toEqual(true);
    ctx.invalidate();
    expect(calls).toEqual(0);
  });

  it("settles an empty task flush without an extra microtask gap", async () => {
    const ctx = createContext();
    await ctx.ready;
    let settled = false;
    const flush = ctx.flushTasks().then(() => {
      settled = true;
    });

    await Promise.resolve();

    expect(settled).toEqual(true);
    await flush;
  });

  it("drains settled tasks after a flush failure", async () => {
    const ctx = createContext();
    await ctx.ready;
    let resolveDelayedTask = () => {};
    const delayedTask = new Promise<void>((resolve) => {
      resolveDelayedTask = resolve;
    });
    const failedTask = Promise.reject(new Error("task failed"));
    ctx.tasks.push(failedTask, delayedTask);
    let flushSettled = false;
    const flush = ctx.flushTasks().finally(() => {
      flushSettled = true;
    });

    await Promise.resolve();
    expect(flushSettled).toEqual(false);
    expect(ctx.tasks).toEqual([failedTask, delayedTask]);
    resolveDelayedTask();

    await expect(flush).rejects.toThrow("task failed");
    expect(ctx.tasks).toEqual([]);
    await expect(ctx.flushTasks()).resolves.toEqual(undefined);
  });

  it("drains tasks appended by a failing task before the flush settles", async () => {
    const ctx = createContext();
    await ctx.ready;
    let resolveFollowup = () => {};
    const followup = new Promise<void>((resolve) => {
      resolveFollowup = resolve;
    });
    const first = Promise.reject(new Error("first task failed")).finally(() => {
      ctx.tasks.push(followup);
    });
    ctx.tasks.push(first);
    let flushSettled = false;
    const flush = ctx.flushTasks().finally(() => {
      flushSettled = true;
    });

    await Promise.resolve();
    await Promise.resolve();
    expect(flushSettled).toEqual(false);
    resolveFollowup();

    await expect(flush).rejects.toThrow("first task failed");
    expect(ctx.tasks).toEqual([]);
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
    let firstFlushSettled = false;
    const firstFlush = ctx.flushTasks().finally(() => {
      firstFlushSettled = true;
    });
    ctx.tasks.push(secondTask);
    const secondFlush = ctx.flushTasks();

    resolveFirst();
    await Promise.resolve();
    expect(firstFlushSettled).toEqual(false);

    resolveSecond();
    await Promise.all([firstFlush, secondFlush]);
    expect(ctx.tasks).toEqual([]);
  });

  it("settles every copy of a duplicate task reference appended during a flush", async () => {
    const ctx = createContext();
    await ctx.ready;
    const taskError = new Error("duplicate task failed");
    let rejectTask!: (error: Error) => void;
    const task = new Promise<void>((_resolve, reject) => {
      rejectTask = reject;
    });

    ctx.tasks.push(task, task);
    const flush = ctx.flushTasks();
    ctx.tasks.push(task);

    await Promise.resolve();
    expect(ctx.tasks).toEqual([task, task, task]);

    rejectTask(taskError);
    let caught: unknown;
    try {
      await flush;
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AggregateError);
    expect((caught as AggregateError).errors).toEqual([taskError, taskError, taskError]);
    expect(ctx.tasks).toEqual([]);
  });

  it("keeps newly prepended tasks when overlapping flushes remove the same batch", async () => {
    const ctx = createContext();
    await ctx.ready;
    let resolveFirst!: () => void;
    let resolveLate!: () => void;
    const first = new Promise<void>((resolve) => {
      resolveFirst = resolve;
    });
    const late = new Promise<void>((resolve) => {
      resolveLate = resolve;
    });
    first.then(() => ctx.tasks.unshift(late));
    ctx.tasks.push(first);
    let firstFlushSettled = false;
    let secondFlushSettled = false;
    const firstFlush = ctx.flushTasks().finally(() => {
      firstFlushSettled = true;
    });
    const secondFlush = ctx.flushTasks().finally(() => {
      secondFlushSettled = true;
    });

    resolveFirst();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(ctx.tasks).toEqual([late]);
    expect(firstFlushSettled).toEqual(false);
    expect(secondFlushSettled).toEqual(false);

    resolveLate();
    await Promise.all([firstFlush, secondFlush]);
    expect(ctx.tasks).toEqual([]);
  });

  it("reports task failures in queue order after draining every task", async () => {
    const ctx = createContext();
    await ctx.ready;
    const firstError = new Error("first task failed");
    const secondError = new Error("second task failed");
    ctx.tasks.push(Promise.reject(firstError), Promise.resolve(), Promise.reject(secondError));
    let caught: unknown;

    try {
      await ctx.flushTasks();
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AggregateError);
    expect((caught as AggregateError).errors).toEqual([firstError, secondError]);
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

  it("appends the first extraction of a new module without rebuilding existing tokens", async () => {
    const ctx = createContext({
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
    });
    await ctx.ready;
    await ctx.extract("first:token", "first.tsx");
    const clearTokens = ctx.tokens.clear.bind(ctx.tokens);
    let clearCalls = 0;
    ctx.tokens.clear = () => {
      clearCalls++;
      clearTokens();
    };

    await ctx.extract("second-token", "second.tsx");

    expect(clearCalls).toEqual(0);
    expect(Array.from(ctx.tokens)).toEqual(["first:token", "second-token"]);
  });

  it("keeps anonymous-extraction tokens across later module extractions and reloads", async () => {
    const ctx = createContext({
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
    });
    await ctx.ready;
    await ctx.extract("anonymous-token");
    await ctx.extract("module-token", "app.tsx");
    expect(Array.from(ctx.tokens).sort()).toEqual(["anonymous-token", "module-token"]);

    await ctx.reloadConfig();
    expect(Array.from(ctx.tokens).sort()).toEqual(["anonymous-token", "module-token"]);

    // A deleted anonymous token stays deleted through the next rebuild.
    ctx.tokens.delete("anonymous-token");
    await ctx.extract("second-token", "second.tsx");
    expect(Array.from(ctx.tokens).sort()).toEqual(["module-token", "second-token"]);
  });

  it("rebuilds before a first module when the public token set was mutated", async () => {
    const ctx = createContext({
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
    });
    await ctx.ready;
    ctx.tokens.add("manual-token");

    await ctx.extract("module-token", "app.tsx");

    expect(Array.from(ctx.tokens)).toEqual(["module-token"]);
  });

  it("does not let a slow anonymous extraction restore tokens removed while it was pending", async () => {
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
          name: "delayed-anonymous",
          async extract({ code }) {
            if (code === "anonymous-token") {
              markStarted();
              await pending;
            }
            return [code];
          },
        },
      ],
    });
    await ctx.ready;
    await ctx.extract("module-token", "app.tsx");
    const extraction = ctx.extract("anonymous-token");
    await started;

    await ctx.extract("", "app.tsx");
    release();
    await extraction;

    expect(Array.from(ctx.tokens)).toEqual(["anonymous-token"]);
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

  it("keeps a re-added module when an extraction from before deletion finishes later", async () => {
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
            if (code === "stale:token") {
              markStarted();
              await pending;
            }
            return [code];
          },
        },
      ],
    });
    await ctx.ready;

    const stale = ctx.extract("stale:token", "app.tsx");
    await started;
    await ctx.extract("", "app.tsx");
    await ctx.extract("current-token", "app.tsx");
    release();
    await stale;

    expect(ctx.modules.get("app.tsx")).toEqual("current-token");
    expect(Array.from(ctx.tokens)).toEqual(["current-token"]);
  });

  it("keeps the previous module, content, and tokens when an extraction update fails", async () => {
    let fail = false;
    const config = {
      content: { pipeline: { include: [/app[.]tsx$/] } },
      extractors: [
        {
          name: "controlled",
          extract({ code }: { code: string }) {
            if (fail) throw new Error("extraction failed");
            return [code];
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");

    fail = true;
    await expect(ctx.extract("new-token", "app.tsx")).rejects.toThrow("extraction failed");

    expect(ctx.modules.get("app.tsx")).toEqual("old-token");
    expect(Array.from(ctx.tokens)).toEqual(["old-token"]);

    config.content.pipeline.include = [/other[.]tsx$/];
    await ctx.reloadConfig();
    fail = false;
    config.content.pipeline.include = [/app[.]tsx$/];
    await ctx.reloadConfig();

    expect(ctx.modules.get("app.tsx")).toEqual("old-token");
    expect(Array.from(ctx.tokens)).toEqual(["old-token"]);
  });

  it("does not retain a new module after its first extraction fails", async () => {
    let fail = true;
    const ctx = createContext({
      extractors: [
        {
          name: "controlled",
          extract({ code }) {
            if (fail) throw new Error("first extraction failed");
            return [code];
          },
        },
      ],
    });
    await ctx.ready;

    await expect(ctx.extract("ghost-token", "app.tsx")).rejects.toThrow("first extraction failed");
    await ctx.reloadConfig();
    expect(ctx.modules.has("app.tsx")).toEqual(false);
    expect(ctx.tokens.has("ghost-token")).toEqual(false);

    fail = false;
    await ctx.extract("current-token", "app.tsx");
    expect(ctx.modules.get("app.tsx")).toEqual("current-token");
    expect(Array.from(ctx.tokens)).toEqual(["current-token"]);
  });

  it("retries a first identified extraction after configuration commits", async () => {
    let markExtractionStarted = () => {};
    let releaseExtraction = () => {};
    const extractionStarted = new Promise<void>((resolve) => {
      markExtractionStarted = resolve;
    });
    const extractionRelease = new Promise<void>((resolve) => {
      releaseExtraction = resolve;
    });
    const config: UserConfig = {
      extractors: [
        {
          name: "old-delayed",
          async extract({ code }) {
            markExtractionStarted();
            await extractionRelease;
            return [`old:${code}`];
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;

    const extraction = ctx.extract("first:token", "first.tsx");
    await extractionStarted;
    config.extractors = [{ name: "current", extract: ({ code }) => [`current:${code}`] }];
    await ctx.reloadConfig();
    releaseExtraction();
    await extraction;

    expect(ctx.modules.get("first.tsx")).toEqual("first:token");
    expect(Array.from(ctx.tokens).sort()).toEqual(["current:first:token", "first:token"]);
    expect(ctx.tokens.has("old:first:token")).toEqual(false);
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

  it("keeps the last good config and candidates when reload extraction fails", async () => {
    const config: UserConfig = {
      extractors: [
        {
          name: "working",
          extract({ code }) {
            return [code];
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");
    const previousConfig = ctx.generator.config;
    const previousRawConfig = await ctx.getConfig();
    let configEvents = 0;
    let reloadEvents = 0;
    ctx.generator.events.on("config", () => {
      configEvents++;
    });
    ctx.onReload(() => {
      reloadEvents++;
    });

    config.extractors = [
      {
        name: "broken",
        extract() {
          throw new Error("extract failed");
        },
      },
    ];

    await expect(ctx.reloadConfig()).rejects.toThrow("extract failed");
    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
    expect(Array.from(ctx.tokens)).toEqual(["old-token"]);
    expect(ctx.modules.get("app.tsx")).toEqual("old-token");
    expect(configEvents).toEqual(0);
    expect(reloadEvents).toEqual(0);
    expect(Object.is(await ctx.getConfig(), previousRawConfig)).toEqual(true);
  });

  it("keeps the last good config when transformer replay fails", async () => {
    const config: UserConfig = {
      transformers: [{ name: "working", transform() {} }],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old-token", "app.tsx");
    await ctx.extract("old-token", "app.tsx");
    const previousConfig = ctx.generator.config;
    const previousRawConfig = await ctx.getConfig();
    let configEvents = 0;
    let reloadEvents = 0;
    ctx.generator.events.on("config", () => {
      configEvents++;
    });
    ctx.onReload(() => {
      reloadEvents++;
    });

    config.transformers = [
      {
        name: "broken",
        transform(_code, _id, { generator, tokens }) {
          generator.config.shortcuts.push(["leaked-shortcut", "old-token"]);
          tokens.add("leaked-token");
          throw new Error("transform failed");
        },
      },
    ];

    await expect(ctx.reloadConfig()).rejects.toThrow("transform failed");
    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
    expect(Object.is(await ctx.getConfig(), previousRawConfig)).toEqual(true);
    expect(ctx.modules.get("app.tsx")).toEqual("old-token");
    expect(Array.from(ctx.tokens)).toEqual(["old-token"]);
    expect(ctx.generator.config.shortcuts.some(([name]) => name === "leaked-shortcut")).toEqual(false);
    expect(ctx.tokens.has("leaked-token")).toEqual(false);
    expect(getModuleOutput(ctx, "app.tsx")).toEqual("old-token");
    expect(configEvents).toEqual(0);
    expect(reloadEvents).toEqual(0);
  });

  it("commits modules extracted by staged transformers with durable token ownership", async () => {
    let extractVirtualModule = false;
    let virtualSource = "virtual-token";
    const config: UserConfig = {
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
      transformers: [
        {
          name: "virtual-module",
          async transform(_code, id, transformerContext) {
            if (extractVirtualModule && id === "app.tsx") await transformerContext.extract(virtualSource, "virtual.tsx");
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");

    extractVirtualModule = true;
    await ctx.reloadConfig();

    expect(ctx.modules.get("virtual.tsx")).toEqual("virtual-token");
    expect(Array.from(ctx.tokens).sort()).toEqual(["app-token", "virtual-token"]);

    virtualSource = "updated-virtual-token";
    await ctx.reloadConfig();
    expect(ctx.modules.get("virtual.tsx")).toEqual("updated-virtual-token");
    expect(Array.from(ctx.tokens).sort()).toEqual(["app-token", "updated-virtual-token"]);

    await ctx.extract("other-token", "other.tsx");
    expect(Array.from(ctx.tokens).sort()).toEqual(["app-token", "other-token", "updated-virtual-token"]);

    await ctx.extract("", "virtual.tsx");
    expect(Array.from(ctx.tokens).sort()).toEqual(["app-token", "other-token"]);
  });

  it("reextracts transformer-owned modules after staged tasks change extractors", async () => {
    let stageVirtualModule = false;
    const transformer: SourceCodeTransformer = {
      name: "virtual-extractor-mutation",
      async transform(_code, id, transformerContext) {
        if (!stageVirtualModule || id !== "app.tsx") return;
        await transformerContext.extract("virtual", "virtual.tsx");
        transformerContext.tasks.push(
          Promise.resolve().then(() => {
            transformerContext.generator.config.extractors.push({ name: "extra", extract: ({ code }) => [`extra:${code}`] });
          }),
        );
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app", "app.tsx");
    await ctx.extract("app", "app.tsx");
    stageVirtualModule = true;

    await ctx.reloadConfig();

    expect(ctx.modules.get("virtual.tsx")).toEqual("virtual");
    expect(ctx.tokens.has("virtual")).toEqual(true);
    expect(ctx.tokens.has("extra:virtual")).toEqual(true);
  });

  it("replaces anonymous staged extraction tokens after extractors change", async () => {
    let stageAnonymousSource = false;
    const transformer: SourceCodeTransformer = {
      name: "anonymous-extractor-mutation",
      async transform(_code, id, transformerContext) {
        if (!stageAnonymousSource || id !== "app.tsx") return;
        await transformerContext.extract("anonymous");
        transformerContext.tokens.delete("anonymous");
        transformerContext.tokens.add("manual-token");
        transformerContext.tasks.push(
          Promise.resolve().then(() => {
            transformerContext.generator.config.extractors.splice(0, transformerContext.generator.config.extractors.length, {
              name: "replacement",
              extract: ({ code }) => [`replacement:${code}`],
            });
          }),
        );
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app", "app.tsx");
    await ctx.extract("app", "app.tsx");
    stageAnonymousSource = true;

    await ctx.reloadConfig();

    expect(ctx.tokens.has("anonymous")).toEqual(false);
    expect(ctx.tokens.has("replacement:anonymous")).toEqual(true);
    expect(ctx.tokens.has("manual-token")).toEqual(true);
  });

  it("rolls back when token mutations overlap an anonymous extraction that needs replay", async () => {
    let markEarlyAdded = () => {};
    let releaseLate = () => {};
    let stageAnonymousSource = false;
    const stagedOwners = new Set<string>();
    const earlyAdded = new Promise<void>((resolve) => {
      markEarlyAdded = resolve;
    });
    const lateRelease = new Promise<void>((resolve) => {
      releaseLate = resolve;
    });
    const transformer: SourceCodeTransformer = {
      name: "interleaved-anonymous-extraction",
      async transform(_code, id, transformerContext) {
        if (!stageAnonymousSource || id !== "app.tsx") return;
        await transformerContext.extract("virtual", "virtual.tsx");
        stagedOwners.add("virtual.tsx");
        const extraction = transformerContext.extract("anonymous");
        await earlyAdded;
        transformerContext.tokens.delete("early");
        releaseLate();
        await extraction;
        transformerContext.tasks.push(
          Promise.resolve().then(() => {
            transformerContext.generator.config.extractors.push({ name: "extra", extract: ({ code }) => [`extra:${code}`] });
          }),
        );
      },
      onModuleRemoved(id) {
        stagedOwners.delete(id);
      },
    };
    const ctx = createContext({
      extractors: [
        {
          name: "delayed-anonymous",
          async extract({ code, extracted }) {
            if (code === "anonymous") {
              extracted.add("early");
              markEarlyAdded();
              await lateRelease;
              extracted.add("late");
              return;
            }
            extracted.add(code);
          },
        },
      ],
      transformers: [transformer],
    });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app", "app.tsx");
    await ctx.extract("app", "app.tsx");
    const previousConfig = ctx.generator.config;
    stageAnonymousSource = true;

    await expect(ctx.reloadConfig()).rejects.toThrow("Cannot safely replay an anonymous extraction with interleaved token mutations");

    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
    expect(Array.from(ctx.tokens)).toEqual(["app"]);
    expect(stagedOwners.size).toEqual(0);
  });

  it("removes skip-marked regions from staged transformer extractions", async () => {
    let extractVirtualModule = false;
    const anonymousSource = "anonymous-visible /* @teacss-skip-start */ anonymous-hidden /* @teacss-skip-end */ anonymous-tail";
    const virtualSource = "visible-token /* @teacss-skip-start */ hidden-token /* @teacss-skip-end */ tail-token";
    const config: UserConfig = {
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
      transformers: [
        {
          name: "skip-aware-virtual-module",
          async transform(_code, id, transformerContext) {
            if (!extractVirtualModule || id !== "app.tsx") return;
            await transformerContext.extract(virtualSource, "virtual.tsx");
            await transformerContext.extract(anonymousSource);
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");

    extractVirtualModule = true;
    await ctx.reloadConfig();

    expect(ctx.modules.get("virtual.tsx")).toEqual(virtualSource);
    expect(Array.from(ctx.tokens).sort()).toEqual(["anonymous-tail", "anonymous-visible", "app-token", "tail-token", "visible-token"]);
  });

  it("keeps repeated unfinished skip regions responsive during extraction", async () => {
    const ctx = createContext();
    const code = "// @teacss-skip-start\n".repeat(10_000);
    await ctx.ready;

    const start = performance.now();
    await ctx.extract(code, "app.tsx");

    expect(performance.now() - start < 1_000).toEqual(true);
    expect(ctx.modules.get("app.tsx")).toEqual(code);
  }, 1_000);

  it("commits the latest overlapping extraction from a staged transformer", async () => {
    let markOlderStarted = () => {};
    let markNewerFinished = () => {};
    let releaseOlder = () => {};
    let stageOverlappingExtractions = false;
    const olderStarted = new Promise<void>((resolve) => {
      markOlderStarted = resolve;
    });
    const newerFinished = new Promise<void>((resolve) => {
      markNewerFinished = resolve;
    });
    const olderRelease = new Promise<void>((resolve) => {
      releaseOlder = resolve;
    });
    const config: UserConfig = {
      extractors: [
        {
          name: "controlled",
          async extract({ code }) {
            if (code === "older-token") {
              markOlderStarted();
              await olderRelease;
            }
            return [code];
          },
        },
      ],
      transformers: [
        {
          name: "overlapping-virtual-module",
          async transform(_code, id, transformerContext) {
            if (!stageOverlappingExtractions || id !== "app.tsx") return;
            const older = transformerContext.extract("older-token", "virtual.tsx");
            await olderStarted;
            await transformerContext.extract("newer-token", "virtual.tsx");
            markNewerFinished();
            await older;
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");

    stageOverlappingExtractions = true;
    const reload = ctx.reloadConfig();
    await newerFinished;
    releaseOlder();
    await reload;

    expect(ctx.modules.get("virtual.tsx")).toEqual("newer-token");
    expect(Array.from(ctx.tokens).sort()).toEqual(["app-token", "newer-token"]);
  });

  it("commits module deletions requested by staged transformers", async () => {
    let removeVirtualModule = false;
    const config: UserConfig = {
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
      transformers: [
        {
          name: "virtual-module-removal",
          async transform(_code, id, transformerContext) {
            if (removeVirtualModule && id === "app.tsx") await transformerContext.extract("", "virtual.tsx");
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");
    await applyTransformerPipeline(ctx, "virtual-token", "virtual.tsx");
    await ctx.extract("virtual-token", "virtual.tsx");

    removeVirtualModule = true;
    await ctx.reloadConfig();

    expect(ctx.modules.has("virtual.tsx")).toEqual(false);
    expect(ctx.tokens.has("virtual-token")).toEqual(false);
    expect(getModuleOutput(ctx, "virtual.tsx")).toEqual(undefined);
    expect(getModuleSource(ctx, "virtual.tsx")).toEqual(undefined);

    await ctx.extract("other-token", "other.tsx");
    expect(Array.from(ctx.tokens).sort()).toEqual(["app-token", "other-token"]);
  });

  it("discards modules extracted by a staged transformer when replay fails", async () => {
    let stageBrokenTransformer = false;
    const config: UserConfig = {
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
      transformers: [
        {
          name: "candidate",
          async transform(_code, id, transformerContext) {
            if (!stageBrokenTransformer || id !== "app.tsx") return;
            await transformerContext.extract("", "retained.tsx");
            await transformerContext.extract("leaked-token", "leaked.tsx");
            throw new Error("candidate failed");
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");
    await ctx.extract("retained-token", "retained.tsx");

    stageBrokenTransformer = true;
    await expect(ctx.reloadConfig()).rejects.toThrow("candidate failed");

    expect(ctx.modules.has("leaked.tsx")).toEqual(false);
    expect(ctx.tokens.has("leaked-token")).toEqual(false);
    expect(ctx.modules.get("retained.tsx")).toEqual("retained-token");
    expect(ctx.modules.get("app.tsx")).toEqual("app-token");
    expect(Array.from(ctx.tokens).sort()).toEqual(["app-token", "retained-token"]);
  });

  it("publishes recovery config sources when transformer staging fails", async () => {
    const root = mkdtempSync(join(tmpdir(), "teacss-runtime-watch-recovery-"));
    const entry = join(root, "index.css");
    const workingPreset = join(root, "working.mjs");
    const recoveryPreset = join(root, "recovery.mjs");
    const moduleId = join(root, "app.tsx");
    writeFileSync(workingPreset, 'export default { name: "working", transformers: [{ name: "working", transform() {} }] };\n');
    writeFileSync(entry, '@presets "./working.mjs";\n@teacss;\n');
    const ctx = createContext(root);

    try {
      await ctx.ready;
      await applyTransformerPipeline(ctx, "source", moduleId);
      await ctx.extract("source", moduleId);
      expect(ctx.getConfigFileList()).toEqual([entry, realpathSync(workingPreset)]);

      writeFileSync(recoveryPreset, 'export default { name: "recovery", transformers: [{ name: "broken", transform() { throw new Error("staging failed"); } }] };\n');
      writeFileSync(entry, '@presets "./recovery.mjs";\n@teacss;\n');

      await expect(ctx.reloadConfig()).rejects.toThrow("staging failed");

      expect(ctx.generator.config.transformers?.[0]?.name).toEqual("working");
      expect(ctx.getConfigFileList()).toEqual([entry, realpathSync(recoveryPreset)]);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it("publishes config sources when the initial config attempt fails", async () => {
    const root = mkdtempSync(join(tmpdir(), "teacss-runtime-initial-recovery-"));
    const entry = join(root, "index.css");
    const missingPreset = join(root, "missing.mjs");
    writeFileSync(entry, '@presets "./missing.mjs";\n@teacss;\n');
    const ctx = createContext(entry);

    try {
      const state = await ctx.ready.then(
        () => "resolved",
        () => "rejected",
      );
      expect(state).toEqual("rejected");
      expect(new Set(ctx.getConfigFileList())).toEqual(new Set([entry, missingPreset]));
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it("waits for staged tasks even when another module replay fails", async () => {
    let markSlowFinished = () => {};
    let markSlowStarted = () => {};
    let releaseSlow = () => {};
    const slowFinished = new Promise<void>((resolve) => {
      markSlowFinished = resolve;
    });
    const slowStarted = new Promise<void>((resolve) => {
      markSlowStarted = resolve;
    });
    const slowRelease = new Promise<void>((resolve) => {
      releaseSlow = resolve;
    });
    const stagedOwners = new Set<string>();
    const config: UserConfig = { transformers: [{ name: "initial", transform() {} }] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "fail", "fail.tsx");
    await ctx.extract("fail", "fail.tsx");
    await applyTransformerPipeline(ctx, "slow", "slow.tsx");
    await ctx.extract("slow", "slow.tsx");
    const previousConfig = ctx.generator.config;

    config.transformers = [
      {
        name: "partially-failing",
        transform(_code, id, { tasks }) {
          if (id === "fail.tsx") throw new Error("staging failed");
          tasks.push(
            (async () => {
              markSlowStarted();
              await slowRelease;
              stagedOwners.add(id);
              markSlowFinished();
            })(),
          );
        },
        onModuleRemoved(id) {
          stagedOwners.delete(id);
        },
      },
    ];
    let reloadSettled = false;
    const reloadOutcome = ctx.reloadConfig().then(
      () => undefined,
      (error) => error as Error,
    );
    void reloadOutcome.finally(() => {
      reloadSettled = true;
    });
    await slowStarted;
    await Promise.resolve();
    expect(reloadSettled).toEqual(false);
    releaseSlow();
    const error = await reloadOutcome;
    await slowFinished;

    expect(error?.message).toEqual("staging failed");
    expect(Array.from(stagedOwners)).toEqual([]);
    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
  });

  it("isolates an old transform that finishes after reload commits", async () => {
    let markTransformStarted = () => {};
    let releaseTransform = () => {};
    let delay = false;
    const transformStarted = new Promise<void>((resolve) => {
      markTransformStarted = resolve;
    });
    const transformRelease = new Promise<void>((resolve) => {
      releaseTransform = resolve;
    });
    const config: UserConfig = {
      rules: [["d:block", { display: "block" }]],
      transformers: [
        {
          name: "old",
          async transform(_code, _id, { generator, tokens }) {
            if (!delay) return;
            const setConfig = generator.setConfig;
            markTransformStarted();
            await transformRelease;
            await setConfig({ rules: [["stale:rule", { color: "red" }]] });
            generator.config.shortcuts.push(["stale-shortcut", "d:block"]);
            tokens.add("stale:token");
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;

    delay = true;
    const staleTransform = applyTransformerPipeline(ctx, "source", "app.tsx");
    await transformStarted;
    config.transformers = [{ name: "replacement", transform() {} }];
    await ctx.reloadConfig();
    releaseTransform();
    await staleTransform;

    expect(ctx.generator.config.shortcuts.some(([name]) => name === "stale-shortcut")).toEqual(false);
    expect(ctx.generator.config.transformers?.[0]?.name).toEqual("replacement");
    expect((await ctx.generator.generate(["stale:rule"], { preflights: false })).matched.has("stale:rule")).toEqual(false);
    expect(ctx.tokens.has("stale:token")).toEqual(false);
  });

  it("isolates generator collections captured by an old transform", async () => {
    let markTransformStarted = () => {};
    let releaseTransform = () => {};
    let delay = false;
    const transformStarted = new Promise<void>((resolve) => {
      markTransformStarted = resolve;
    });
    const transformRelease = new Promise<void>((resolve) => {
      releaseTransform = resolve;
    });
    const config: UserConfig = {
      rules: [["tone:shared", { color: "blue" }]],
      transformers: [
        {
          name: "old-cache-owner",
          async transform(_code, _id, { generator }) {
            if (!delay) return;
            const cache = generator.cache;
            const cached = cache.get("tone:shared");
            markTransformStarted();
            await transformRelease;
            if (cached) cache.set("tone:shared", cached);
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.generator.generate(["tone:shared"], { preflights: false });

    delay = true;
    const staleTransform = applyTransformerPipeline(ctx, "source", "app.tsx");
    await transformStarted;
    config.rules = [["tone:shared", { color: "green" }]];
    config.transformers = [{ name: "replacement", transform() {} }];
    await ctx.reloadConfig();
    releaseTransform();
    await staleTransform;

    const generated = await ctx.generator.generate(["tone:shared"], { preflights: false });
    expect(generated.css.includes("color:green")).toEqual(true);
    expect(generated.css.includes("color:blue")).toEqual(false);
  });

  it("reruns a pipeline from its original source when reload commits between phases", async () => {
    let markTransformStarted = () => {};
    let releaseTransform = () => {};
    const transformStarted = new Promise<void>((resolve) => {
      markTransformStarted = resolve;
    });
    const transformRelease = new Promise<void>((resolve) => {
      releaseTransform = resolve;
    });
    const config: UserConfig = {
      transformers: [
        {
          name: "old-pre",
          enforce: "pre",
          async transform(code) {
            markTransformStarted();
            await transformRelease;
            code.overwrite(0, code.original.length, "old");
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;

    const transforming = applyTransformerPipeline(ctx, "source", "app.tsx");
    await transformStarted;
    config.transformers = [
      {
        name: "new-default",
        transform(code) {
          code.overwrite(0, code.original.length, "new");
        },
      },
    ];
    await ctx.reloadConfig();
    releaseTransform();
    const transformed = await transforming;

    expect(transformed?.code).toEqual("new");
  });

  it("does not let a superseded reload permanently remove a module", async () => {
    let markSlowStarted = () => {};
    let releaseSlow = () => {};
    let delay = false;
    const slowStarted = new Promise<void>((resolve) => {
      markSlowStarted = resolve;
    });
    const slowRelease = new Promise<void>((resolve) => {
      releaseSlow = resolve;
    });
    const config = {
      content: { pipeline: { include: [/[.]tsx$/] } },
      extractors: [
        {
          name: "controlled",
          async extract({ code }: { code: string }) {
            if (delay && code === "slow-token") {
              markSlowStarted();
              await slowRelease;
            }
            return [code];
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("app-token", "app.tsx");
    await ctx.extract("slow-token", "slow.tsx");

    delay = true;
    config.content.pipeline.include = [/slow[.]tsx$/];
    const staleReload = ctx.reloadConfig();
    await slowStarted;
    config.content.pipeline.include = [/[.]tsx$/];
    const latestReload = ctx.reloadConfig();
    releaseSlow();
    await Promise.all([staleReload, latestReload]);

    expect(ctx.modules.get("app.tsx")).toEqual("app-token");
    expect(ctx.tokens.has("app-token")).toEqual(true);
    expect(ctx.tokens.has("slow-token")).toEqual(true);
  });

  it("does not let reload extraction overwrite a newer module update", async () => {
    let markReloadStarted = () => {};
    let releaseReload = () => {};
    let delayOldToken = false;
    const reloadStarted = new Promise<void>((resolve) => {
      markReloadStarted = resolve;
    });
    const reloadRelease = new Promise<void>((resolve) => {
      releaseReload = resolve;
    });
    const config: UserConfig = {
      extractors: [
        {
          name: "controlled",
          async extract({ code }) {
            if (delayOldToken && code === "old-token") {
              markReloadStarted();
              await reloadRelease;
            }
            return [code];
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");

    delayOldToken = true;
    const reload = ctx.reloadConfig();
    await reloadStarted;
    await ctx.extract("new-token", "app.tsx");
    releaseReload();
    await reload;

    expect(ctx.modules.get("app.tsx")).toEqual("new-token");
    expect(Array.from(ctx.tokens)).toEqual(["new-token"]);
  });

  it("retries a changed module against the candidate extractors", async () => {
    let markReloadStarted = () => {};
    let releaseReload = () => {};
    const reloadStarted = new Promise<void>((resolve) => {
      markReloadStarted = resolve;
    });
    const reloadRelease = new Promise<void>((resolve) => {
      releaseReload = resolve;
    });
    const config: UserConfig = {
      extractors: [{ name: "old", extract: ({ code }) => [`old:${code}`] }],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");

    config.extractors = [
      {
        name: "new",
        async extract({ code }) {
          if (code === "old-token") {
            markReloadStarted();
            await reloadRelease;
          }
          return [`new:${code}`];
        },
      },
    ];
    const reload = ctx.reloadConfig();
    await reloadStarted;
    await ctx.extract("new-token", "app.tsx");
    releaseReload();
    await reload;

    expect(ctx.modules.get("app.tsx")).toEqual("new-token");
    expect(ctx.tokens.has("new-token")).toEqual(true);
    expect(ctx.tokens.has("new:new-token")).toEqual(true);
    expect(ctx.tokens.has("old:new-token")).toEqual(false);
    expect(ctx.tokens.size).toEqual(2);
  });

  it("replays tracked source transformers after reload", async () => {
    const transformer = {
      name: "compiled-class-test",
      transform(code: { original: string; overwrite: (start: number, end: number, content: string) => void }, _id: string, { generator }: any) {
        const start = code.original.indexOf(":compiled:");
        if (start < 0) return;
        generator.config.shortcuts.push(["compiled", "d:flex"]);
        generator.cache.clear();
        code.overwrite(start, start + ":compiled:".length, "compiled");
      },
    };
    const ctx = createContext({
      rules: [["d:flex", { display: "flex" }]],
      transformers: [transformer],
    });
    await ctx.ready;
    const source = '<div class=":compiled:"></div>';
    const transformed = await applyTransformerPipeline(ctx, source, "app.tsx");
    await ctx.extract(transformed?.code ?? source, "app.tsx");

    expect((await ctx.generator.generate(ctx.tokens)).css.includes(".compiled")).toEqual(true);

    await ctx.reloadConfig();

    expect((await ctx.generator.generate(ctx.tokens)).css.includes(".compiled")).toEqual(true);
  });

  it("keeps the staged transformer context active after commit", async () => {
    const calls = new Map<object, number>();
    const transformer: SourceCodeTransformer = {
      name: "context-owner",
      transform(_code, _id, transformerContext) {
        calls.set(transformerContext, (calls.get(transformerContext) ?? 0) + 1);
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "first", "app.tsx");
    await ctx.extract("first", "app.tsx");

    await ctx.reloadConfig();
    await applyTransformerPipeline(ctx, "second", "app.tsx");

    expect(calls.size).toEqual(2);
    expect(Array.from(calls.values()).sort()).toEqual([1, 2]);
  });

  it("stages transformer modules, tokens, and tasks before commit", async () => {
    let markTaskQueued = () => {};
    let releaseTask = () => {};
    let stage = false;
    const taskQueued = new Promise<void>((resolve) => {
      markTaskQueued = resolve;
    });
    const taskRelease = new Promise<void>((resolve) => {
      releaseTask = resolve;
    });
    const transformer: SourceCodeTransformer = {
      name: "transactional-context",
      transform(_code, id, { generator, modules, tasks, tokens }) {
        if (!stage) return;
        if (modules.get(id) !== "source") throw new Error("missing staged module");
        tokens.add("staged-token");
        tasks.push(
          taskRelease.then(() => {
            generator.config.shortcuts.push(["task-shortcut", "source"]);
          }),
        );
        markTaskQueued();
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "source", "app.tsx");
    await ctx.extract("source", "app.tsx");

    stage = true;
    let reloadSettled = false;
    const reload = ctx.reloadConfig().finally(() => {
      reloadSettled = true;
    });
    await taskQueued;
    await Promise.resolve();
    expect(reloadSettled).toEqual(false);
    releaseTask();
    await reload;

    expect(ctx.tokens.has("staged-token")).toEqual(true);
    expect(ctx.generator.config.shortcuts.some(([name]) => name === "task-shortcut")).toEqual(true);

    stage = false;
    await ctx.reloadConfig();

    expect(ctx.tokens.has("staged-token")).toEqual(false);
  });

  it("lets staged module cleanup delete a staged direct token before publication", async () => {
    let composed = false;
    let deleted = false;
    let iterated = false;
    let visible = false;
    const config: UserConfig = { transformers: [] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");

    config.transformers = [
      {
        name: "staged-token-cleanup",
        async transform(_code, id, transformerContext) {
          if (id !== "app.tsx") return;
          transformerContext.tokens.add("virtual-token");
          await transformerContext.extract("", "virtual.tsx");
        },
        onModuleRemoved(id, transformerContext) {
          if (id !== "virtual.tsx") return;
          visible = transformerContext.tokens.has("virtual-token");
          iterated = Array.from(transformerContext.tokens).includes("virtual-token");
          composed = Array.from((transformerContext.tokens as any).union(new Set())).includes("virtual-token");
          if (visible) deleted = transformerContext.tokens.delete("virtual-token");
        },
      },
    ];

    await ctx.reloadConfig();

    expect(visible).toEqual(true);
    expect(iterated).toEqual(true);
    expect(composed).toEqual(true);
    expect(deleted).toEqual(true);
    expect(Array.from(ctx.tokens)).toEqual(["app-token"]);
  });

  it("exposes candidate module tokens to cleanup and keeps deleted tokens removed", async () => {
    let candidateIterated = false;
    let candidateVisible = false;
    let deleted = false;
    let prefix = "old";
    let ctx: ReturnType<typeof createContext>;
    const cleanup: SourceCodeTransformer = {
      name: "candidate-token-cleanup",
      transform() {},
      onModuleRemoved(id) {
        if (id !== "a.tsx") return;
        candidateVisible = ctx.tokens.has("new:b-source");
        candidateIterated = Array.from(ctx.tokens).includes("new:b-source");
        if (candidateVisible) deleted = ctx.tokens.delete("new:b-source");
      },
    };
    const config: UserConfig = {
      extractors: [{ name: "prefixed", extract: ({ code }) => [`${prefix}:${code}`] }],
      transformers: [cleanup],
    };
    ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("a-source", "a.tsx");
    await ctx.extract("b-source", "b.tsx");

    prefix = "new";
    config.transformers = [];
    await ctx.reloadConfig();

    expect(candidateVisible).toEqual(true);
    expect(candidateIterated).toEqual(true);
    expect(deleted).toEqual(true);
    expect(ctx.tokens.has("new:b-source")).toEqual(false);
    expect(Array.from(ctx.tokens)).toEqual(["a-source", "new:a-source", "b-source"]);
  });

  it("exposes candidate tokens through Set composition methods during cleanup", async () => {
    let prefix = "old";
    let union: string[] = [];
    let intersection: string[] = [];
    let difference: string[] = [];
    let symmetricDifference: string[] = [];
    let subset = true;
    let superset = false;
    let disjoint = true;
    let ctx: ReturnType<typeof createContext>;
    const cleanup: SourceCodeTransformer = {
      name: "candidate-set-methods",
      transform() {},
      onModuleRemoved(id) {
        if (id !== "a.tsx") return;
        const previous = new Set(["old:a-source", "old:b-source"]);
        const candidate = new Set(["new:b-source"]);
        const candidateTokens = ctx.tokens as any;
        union = (Array.from(candidateTokens.union(new Set())) as string[]).sort();
        intersection = Array.from(candidateTokens.intersection(candidate)) as string[];
        difference = (Array.from(candidateTokens.difference(previous)) as string[]).sort();
        symmetricDifference = (Array.from(candidateTokens.symmetricDifference(previous)) as string[]).sort();
        subset = candidateTokens.isSubsetOf(previous);
        superset = candidateTokens.isSupersetOf(candidate);
        disjoint = candidateTokens.isDisjointFrom(candidate);
      },
    };
    const config: UserConfig = {
      extractorDefault: false,
      extractors: [{ name: "prefixed", extract: ({ code }) => [`${prefix}:${code}`] }],
      transformers: [cleanup],
    };
    ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("a-source", "a.tsx");
    await ctx.extract("b-source", "b.tsx");

    prefix = "new";
    config.transformers = [];
    await ctx.reloadConfig();

    expect(union).toEqual(["new:a-source", "new:b-source", "old:a-source", "old:b-source"]);
    expect(intersection).toEqual(["new:b-source"]);
    expect(difference).toEqual(["new:a-source", "new:b-source"]);
    expect(symmetricDifference).toEqual(["new:a-source", "new:b-source"]);
    expect(subset).toEqual(false);
    expect(superset).toEqual(true);
    expect(disjoint).toEqual(false);
  });

  it("uses the smaller set order for transformer-context intersections", async () => {
    let intersection: string[] = [];
    const config: UserConfig = { transformers: [] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");

    config.transformers = [
      {
        name: "ordered-intersection",
        async transform(_code, id, transformerContext) {
          if (id !== "app.tsx") return;
          transformerContext.tokens.add("first:token");
          transformerContext.tokens.add("second-token");
          await transformerContext.extract("", "virtual.tsx");
        },
        onModuleRemoved(id, transformerContext) {
          if (id !== "virtual.tsx") return;
          intersection = Array.from((transformerContext.tokens as any).intersection(new Set(["second-token", "first:token"]))) as string[];
        },
      },
    ];

    await ctx.reloadConfig();

    expect(intersection).toEqual(["second-token", "first:token"]);
  });

  it("drops staged direct tokens when a later module extraction publishes their replacement", async () => {
    let directToken = "old-token";
    const ctx = createContext({
      extractors: [{ name: "words", extract: ({ code }) => code.split(/\s+/).filter(Boolean) }],
      transformers: [
        {
          name: "direct-token",
          transform(_code, _id, { tokens }) {
            tokens.add(directToken);
          },
        },
      ],
    });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old-token", "app.tsx");
    await ctx.extract("old-token", "app.tsx");
    await ctx.reloadConfig();

    directToken = "new-token";
    await applyTransformerPipeline(ctx, "new-token", "app.tsx");
    await ctx.extract("new-token", "app.tsx");

    expect(Array.from(ctx.tokens)).toEqual(["new-token"]);
  });

  it("does not leak subscriptions from a failed staged transformer context", async () => {
    let leakedInvalidations = 0;
    let leakedReloads = 0;
    const config: UserConfig = { transformers: [{ name: "initial", transform() {} }] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "source", "app.tsx");
    await ctx.extract("source", "app.tsx");

    config.transformers = [
      {
        name: "failing-subscriber",
        transform(_code, _id, transformerContext) {
          transformerContext.onInvalidate(() => {
            leakedInvalidations++;
          });
          transformerContext.onReload(() => {
            leakedReloads++;
          });
          throw new Error("staged subscription failed");
        },
      },
    ];
    await expect(ctx.reloadConfig()).rejects.toThrow("staged subscription failed");

    ctx.invalidate();
    config.transformers = [{ name: "replacement", transform() {} }];
    await ctx.reloadConfig();

    expect(leakedInvalidations).toEqual(0);
    expect(leakedReloads).toEqual(0);
  });

  it("does not leak subscriptions from a superseded staged context", async () => {
    let markStagingStarted = () => {};
    let releaseStaging = () => {};
    const stagingStarted = new Promise<void>((resolve) => {
      markStagingStarted = resolve;
    });
    const stagingRelease = new Promise<void>((resolve) => {
      releaseStaging = resolve;
    });
    let leakedInvalidations = 0;
    const config: UserConfig = { transformers: [{ name: "initial", transform() {} }] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "source", "app.tsx");
    await ctx.extract("source", "app.tsx");

    config.transformers = [
      {
        name: "superseded-subscriber",
        async transform(_code, _id, transformerContext) {
          transformerContext.onInvalidate(() => {
            leakedInvalidations++;
          });
          markStagingStarted();
          await stagingRelease;
        },
      },
    ];
    const superseded = ctx.reloadConfig();
    await stagingStarted;
    config.transformers = [{ name: "replacement", transform() {} }];
    const current = ctx.reloadConfig();
    releaseStaging();
    await Promise.all([superseded, current]);

    ctx.invalidate();
    expect(ctx.generator.config.transformers?.[0]?.name).toEqual("replacement");
    expect(leakedInvalidations).toEqual(0);
  });

  it("drains and releases staged task references before activation", async () => {
    let staged = false;
    let capturedTasks: Promise<unknown>[] | undefined;
    const transformer: SourceCodeTransformer = {
      name: "staged-task-owner",
      transform(_code, _id, { tasks }) {
        if (!staged) return;
        capturedTasks = tasks;
        tasks.push(
          Promise.resolve().then(() => {
            tasks.push(Promise.resolve());
          }),
        );
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "source", "app.tsx");
    await ctx.extract("source", "app.tsx");

    staged = true;
    await ctx.reloadConfig();

    expect(capturedTasks).toEqual([]);
  });

  it("rolls back when a staged transformer task fails", async () => {
    let markDelayedTaskFinished = () => {};
    let markDelayedTaskStarted = () => {};
    let markTaskQueued = () => {};
    let rejectTask = (_error: Error) => {};
    let releaseDelayedTask = () => {};
    let stage = false;
    const delayedTaskFinished = new Promise<void>((resolve) => {
      markDelayedTaskFinished = resolve;
    });
    const delayedTaskStarted = new Promise<void>((resolve) => {
      markDelayedTaskStarted = resolve;
    });
    const delayedTaskRelease = new Promise<void>((resolve) => {
      releaseDelayedTask = resolve;
    });
    const taskQueued = new Promise<void>((resolve) => {
      markTaskQueued = resolve;
    });
    const stagedTaskOwners = new Set<string>();
    const transformer: SourceCodeTransformer = {
      name: "failing-task",
      transform(_code, id, { tasks, tokens }) {
        if (!stage) return;
        tokens.add("leaked-task-token");
        tasks.push(
          new Promise<void>((_resolve, reject) => {
            rejectTask = reject;
          }),
        );
        tasks.push(
          (async () => {
            markDelayedTaskStarted();
            await delayedTaskRelease;
            stagedTaskOwners.add(id);
            markDelayedTaskFinished();
          })(),
        );
        markTaskQueued();
      },
      onModuleRemoved() {
        stagedTaskOwners.clear();
      },
    };
    const ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "source", "app.tsx");
    await ctx.extract("source", "app.tsx");
    const previousConfig = ctx.generator.config;
    const previousRawConfig = await ctx.getConfig();

    stage = true;
    let reloadSettled = false;
    const reloadOutcome = ctx.reloadConfig().then(
      () => undefined,
      (error) => error as Error,
    );
    void reloadOutcome.finally(() => {
      reloadSettled = true;
    });
    await taskQueued;
    await delayedTaskStarted;
    await Promise.resolve();
    rejectTask(new Error("staged task failed"));
    await Promise.resolve();
    expect(reloadSettled).toEqual(false);
    releaseDelayedTask();
    const error = await reloadOutcome;
    await delayedTaskFinished;

    expect(error?.message).toEqual("staged task failed");
    expect(Object.is(ctx.generator.config, previousConfig)).toEqual(true);
    expect(Object.is(await ctx.getConfig(), previousRawConfig)).toEqual(true);
    expect(ctx.tokens.has("leaked-task-token")).toEqual(false);
    expect(Array.from(stagedTaskOwners)).toEqual([]);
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

  it("cleans a pipeline request once when deletion happens while it waits for a lifecycle lock", async () => {
    let cleanupCalls = 0;
    let transformCalls = 0;
    const ctx = createContext({
      transformers: [
        {
          name: "waiting-pipeline",
          idFilter: () => true,
          transform() {
            transformCalls++;
          },
          onModuleRemoved() {
            cleanupCalls++;
          },
        },
      ],
    });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old", "app.tsx");
    await ctx.extract("old", "app.tsx");

    const releaseLock = await acquireModuleLifecycle(ctx, "app.tsx");
    const pendingTransform = applyTransformerPipeline(ctx, "new", "app.tsx");
    const pipelineVersionWhileWaiting = getModulePipelineVersion(ctx, "app.tsx");
    const deletion = ctx.extract("", "app.tsx");
    const removalVersionWhileWaiting = getModuleRemovalVersion(ctx, "app.tsx");
    releaseLock();
    const [result] = await Promise.all([pendingTransform, deletion]);

    expect(pipelineVersionWhileWaiting).toEqual(2);
    expect(removalVersionWhileWaiting).toEqual(1);
    expect(result).toEqual(undefined);
    expect(transformCalls).toEqual(1);
    expect(cleanupCalls).toEqual(1);
    expect(getModuleSource(ctx, "app.tsx")).toEqual(undefined);
    expect(getModulePipelineVersion(ctx, "app.tsx")).toEqual(0);
    expect(getModuleRemovalVersion(ctx, "app.tsx")).toEqual(0);
  });

  it("does not let asynchronous removal cleanup erase a newer transform", async () => {
    let markRemovalStarted = () => {};
    let releaseRemoval = () => {};
    const removalStarted = new Promise<void>((resolve) => {
      markRemovalStarted = resolve;
    });
    const removalRelease = new Promise<void>((resolve) => {
      releaseRemoval = resolve;
    });
    let active = "";
    let updateStarted = false;
    const ctx = createContext({
      transformers: [
        {
          name: "stateful",
          idFilter: () => true,
          transform(code) {
            if (code.original === "new") updateStarted = true;
            active = code.original;
          },
          async onModuleRemoved() {
            markRemovalStarted();
            await removalRelease;
            active = "";
          },
        },
      ],
    });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old", "app.tsx");
    await ctx.extract("old", "app.tsx");

    const deletion = ctx.extract("", "app.tsx");
    const update = applyTransformerPipeline(ctx, "new", "app.tsx");
    await removalStarted;
    await Promise.resolve();
    expect(updateStarted).toEqual(false);
    releaseRemoval();
    const transformed = await update;
    await deletion;
    await ctx.extract(transformed?.code ?? "new", "app.tsx");

    expect(active).toEqual("new");
    expect(ctx.modules.get("app.tsx")).toEqual("new");
  });

  it("allows removal cleanup to reenter the same module without recursive deletion", async () => {
    let cleanupCalls = 0;
    let ctx: ReturnType<typeof createContext>;
    const transformer: SourceCodeTransformer = {
      name: "reentrant-cleanup",
      transform() {},
      async onModuleRemoved(id, cleanupContext) {
        cleanupCalls++;
        await cleanupContext.extract("", id);
        const transformed = await applyTransformerPipeline(ctx, "readded", id);
        await cleanupContext.extract(transformed?.code ?? "readded", id);
      },
    };
    ctx = createContext({ transformers: [transformer] });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old", "app.tsx");
    await ctx.extract("old", "app.tsx");

    const deletion = ctx.extract("", "app.tsx").then(() => true);
    const settled = await Promise.race([
      deletion,
      new Promise<false>((resolve) => {
        setTimeout(() => resolve(false), 50);
      }),
    ]);

    expect(settled).toEqual(true);
    if (!settled) return;
    expect(cleanupCalls).toEqual(1);
    expect(ctx.modules.get("app.tsx")).toEqual("readded");
  });

  it("allows reload cleanup to update another module held by the reload transaction", async () => {
    const config: UserConfig = { transformers: [] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");

    config.transformers = [
      {
        name: "cross-module-cleanup",
        async transform(_code, id, transformerContext) {
          if (id === "app.tsx") await transformerContext.extract("", "virtual.tsx");
        },
        async onModuleRemoved(id, transformerContext) {
          if (id === "virtual.tsx") await transformerContext.extract("app-token-next", "app.tsx");
        },
      },
    ];

    const outcome = await Promise.race([ctx.reloadConfig().then(() => "resolved"), Bun.sleep(1_000).then(() => "timeout")]);

    expect(outcome).toEqual("resolved");
    if (outcome !== "resolved") return;
    expect(ctx.modules.get("app.tsx")).toEqual("app-token-next");
    expect(Array.from(ctx.tokens)).toEqual(["app-token-next"]);
  });

  it("does not publish a staged module deleted by earlier cleanup in the same transaction", async () => {
    const config: UserConfig = { transformers: [] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "app-token", "app.tsx");
    await ctx.extract("app-token", "app.tsx");

    config.transformers = [
      {
        name: "cleanup-deletes-later-stage",
        async transform(_code, id, transformerContext) {
          if (id !== "app.tsx") return;
          await transformerContext.extract("", "a.tsx");
          await transformerContext.extract("b-token", "b.tsx");
        },
        async onModuleRemoved(id, transformerContext) {
          if (id === "a.tsx") await transformerContext.extract("", "b.tsx");
        },
      },
    ];

    await ctx.reloadConfig();

    expect(ctx.modules.has("b.tsx")).toEqual(false);
    expect(ctx.tokens.has("b-token")).toEqual(false);
    expect(Array.from(ctx.tokens)).toEqual(["app-token"]);
  });

  it("hides a deleted staged module from later cleanup while preserving shared tokens", async () => {
    let deletedTokenVisible = true;
    let sharedTokenVisible = false;
    let ctx: ReturnType<typeof createContext>;
    const removeStagedModule: SourceCodeTransformer = {
      name: "remove-staged-module",
      transform() {},
      async onModuleRemoved(id) {
        if (id === "a.tsx") await ctx.extract("", "b.tsx");
      },
    };
    const observeTokens: SourceCodeTransformer = {
      name: "observe-tokens-after-removal",
      transform() {},
      onModuleRemoved(id) {
        if (id !== "a.tsx") return;
        deletedTokenVisible = ctx.tokens.has("b-token");
        sharedTokenVisible = ctx.tokens.has("shared-token");
      },
    };
    const config: UserConfig = { transformers: [removeStagedModule, observeTokens] };
    ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("a-token", "a.tsx");
    await ctx.extract("b-token shared-token", "b.tsx");
    await ctx.extract("shared-token", "c.tsx");

    config.transformers = [];
    await ctx.reloadConfig();

    expect(deletedTokenVisible).toEqual(false);
    expect(sharedTokenVisible).toEqual(true);
    expect(Array.from(ctx.tokens)).toEqual(["a-token", "shared-token"]);
  });

  it("keeps a token added before cleanup deletes another staged module", async () => {
    let ctx: ReturnType<typeof createContext>;
    const cleanup: SourceCodeTransformer = {
      name: "cleanup-adds-token-before-delete",
      transform() {},
      async onModuleRemoved(id) {
        if (id !== "a.tsx") return;
        ctx.tokens.add("manual-token");
        await ctx.extract("", "b.tsx");
      },
    };
    const config: UserConfig = { transformers: [cleanup] };
    ctx = createContext(config);
    await ctx.ready;
    const a = await applyTransformerPipeline(ctx, "a-token", "a.tsx");
    await ctx.extract(a?.code ?? "a-token", "a.tsx");
    const b = await applyTransformerPipeline(ctx, "b-token", "b.tsx");
    await ctx.extract(b?.code ?? "b-token", "b.tsx");

    config.transformers = [];
    await ctx.reloadConfig();

    expect(ctx.modules.has("b.tsx")).toEqual(false);
    expect(ctx.tokens.has("manual-token")).toEqual(true);
    expect(Array.from(ctx.tokens)).toEqual(["a-token", "manual-token"]);
  });

  it("does not overwrite a tracked module updated by earlier cleanup in the same transaction", async () => {
    let ctx: ReturnType<typeof createContext>;
    const cleanup: SourceCodeTransformer = {
      name: "cleanup-updates-tracked-module",
      transform() {},
      async onModuleRemoved(id) {
        if (id !== "a.tsx") return;
        const source = "b-cleanup-token";
        const transformed = await applyTransformerPipeline(ctx, source, "b.tsx");
        await ctx.extract(transformed?.code ?? source, "b.tsx");
      },
    };
    const config: UserConfig = { transformers: [cleanup] };
    ctx = createContext(config);
    await ctx.ready;
    const a = await applyTransformerPipeline(ctx, "a-token", "a.tsx");
    await ctx.extract(a?.code ?? "a-token", "a.tsx");
    const b = await applyTransformerPipeline(ctx, "b-old-token", "b.tsx");
    await ctx.extract(b?.code ?? "b-old-token", "b.tsx");

    config.transformers = [];
    await ctx.reloadConfig();

    expect(ctx.modules.get("b.tsx")).toEqual("b-cleanup-token");
    expect(Array.from(ctx.tokens).sort()).toEqual(["a-token", "b-cleanup-token"]);
    expect(getModuleSource(ctx, "b.tsx")).toEqual("b-cleanup-token");
    expect(getModuleOutput(ctx, "b.tsx")).toEqual("b-cleanup-token");
  });

  it("does not overwrite tracked transformer output updated by earlier cleanup", async () => {
    let ctx: ReturnType<typeof createContext>;
    const cleanup: SourceCodeTransformer = {
      name: "cleanup-updates-tracked-output",
      transform() {},
      async onModuleRemoved(id) {
        if (id === "a.tsx") await applyTransformerPipeline(ctx, "b-cleanup-source", "b.tsx");
      },
    };
    const config: UserConfig = { transformers: [cleanup] };
    ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "a-source", "a.tsx");
    await ctx.extract("a-source", "a.tsx");
    await applyTransformerPipeline(ctx, "b-old-source", "b.tsx");
    await ctx.extract("b-old-source", "b.tsx");

    config.transformers = [];
    await ctx.reloadConfig();

    expect(getModuleSource(ctx, "b.tsx")).toEqual("b-cleanup-source");
    expect(getModuleOutput(ctx, "b.tsx")).toEqual("b-cleanup-source");
  });

  it("does not let cleanup-derived tasks bypass locks after the hook returns", async () => {
    let releaseLateTask = () => {};
    const lateTaskRelease = new Promise<void>((resolve) => {
      releaseLateTask = resolve;
    });
    let lateTask = Promise.resolve();
    let lateTaskSettled = false;
    const ctx = createContext({
      transformers: [
        {
          name: "late-cleanup-task",
          transform() {},
          onModuleRemoved(id, cleanupContext) {
            lateTask = (async () => {
              await lateTaskRelease;
              await cleanupContext.extract("late", id);
              lateTaskSettled = true;
            })();
          },
        },
      ],
    });
    await ctx.ready;
    await ctx.extract("old", "app.tsx");
    await ctx.extract("", "app.tsx");
    const releaseLock = await acquireModuleLifecycle(ctx, "app.tsx");

    let settledWhileLocked = false;
    try {
      releaseLateTask();
      await Promise.resolve();
      await Promise.resolve();
      settledWhileLocked = lateTaskSettled;
    } finally {
      releaseLock();
    }
    await lateTask;

    expect(settledWhileLocked).toEqual(false);
    expect(lateTaskSettled).toEqual(true);
    expect(ctx.modules.get("app.tsx")).toEqual("late");
  });

  it("keeps deletion authoritative when it starts during reload cleanup", async () => {
    let markReloadCleanupStarted = () => {};
    let releaseReloadCleanup = () => {};
    let delayReloadCleanup = false;
    const reloadCleanupStarted = new Promise<void>((resolve) => {
      markReloadCleanupStarted = resolve;
    });
    const reloadCleanupRelease = new Promise<void>((resolve) => {
      releaseReloadCleanup = resolve;
    });
    const oldTransformer = {
      name: "old-state",
      transform() {},
      async onModuleRemoved() {
        if (!delayReloadCleanup) return;
        markReloadCleanupStarted();
        await reloadCleanupRelease;
      },
    };
    const config: UserConfig = { transformers: [oldTransformer] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old-token", "app.tsx");
    await ctx.extract("old-token", "app.tsx");

    delayReloadCleanup = true;
    config.transformers = [{ name: "replacement", transform() {} }];
    const reload = ctx.reloadConfig();
    await reloadCleanupStarted;
    let deletionSettled = false;
    const deletion = ctx.extract("", "app.tsx").finally(() => {
      deletionSettled = true;
    });
    await Promise.resolve();
    expect(deletionSettled).toEqual(false);
    releaseReloadCleanup();
    await Promise.all([reload, deletion]);

    expect(ctx.modules.has("app.tsx")).toEqual(false);
    expect(ctx.tokens.has("old-token")).toEqual(false);
  });

  it("applies a direct update queued after deletion intent", async () => {
    let markReloadCleanupStarted = () => {};
    let releaseReloadCleanup = () => {};
    let delayReloadCleanup = false;
    const reloadCleanupStarted = new Promise<void>((resolve) => {
      markReloadCleanupStarted = resolve;
    });
    const reloadCleanupRelease = new Promise<void>((resolve) => {
      releaseReloadCleanup = resolve;
    });
    const oldTransformer = {
      name: "old-state",
      transform() {},
      async onModuleRemoved() {
        if (!delayReloadCleanup) return;
        markReloadCleanupStarted();
        await reloadCleanupRelease;
      },
    };
    const config: UserConfig = { transformers: [oldTransformer] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old-token", "app.tsx");
    await ctx.extract("old-token", "app.tsx");

    delayReloadCleanup = true;
    config.transformers = [{ name: "replacement", transform() {} }];
    const reload = ctx.reloadConfig();
    await reloadCleanupStarted;
    const deletion = ctx.extract("", "app.tsx");
    const update = ctx.extract("new-token", "app.tsx");
    releaseReloadCleanup();
    await Promise.all([reload, deletion, update]);

    expect(ctx.modules.get("app.tsx")).toEqual("new-token");
    expect(Array.from(ctx.tokens)).toEqual(["new-token"]);
  });

  it("cleans an older transform again when it finishes after deletion", async () => {
    let markTransformStarted = () => {};
    let releaseTransform = () => {};
    const transformStarted = new Promise<void>((resolve) => {
      markTransformStarted = resolve;
    });
    const transformRelease = new Promise<void>((resolve) => {
      releaseTransform = resolve;
    });
    const ctx = createContext({
      transformers: [
        {
          name: "stateful",
          idFilter: () => true,
          async transform(_code, _id, { generator, tokens }) {
            markTransformStarted();
            await transformRelease;
            generator.config.shortcuts.push(["stale-shortcut", "stale:token"]);
            tokens.add("stale:token");
          },
          onModuleRemoved(_id, { generator, tokens }) {
            const index = generator.config.shortcuts.findIndex(([name]) => name === "stale-shortcut");
            if (index >= 0) generator.config.shortcuts.splice(index, 1);
            tokens.delete("stale:token");
          },
        },
      ],
    });
    await ctx.ready;

    const staleTransform = applyTransformerPipeline(ctx, "source", "app.tsx");
    await transformStarted;
    await ctx.extract("", "app.tsx");
    releaseTransform();
    await staleTransform;

    expect(ctx.generator.config.shortcuts.some(([name]) => name === "stale-shortcut")).toEqual(false);
    expect(ctx.tokens.has("stale:token")).toEqual(false);
    expect(getModuleContent(ctx, "app.tsx")).toEqual(undefined);
    expect(getModuleSource(ctx, "app.tsx")).toEqual(undefined);
    expect(getModulePipelineVersion(ctx, "app.tsx")).toEqual(0);
    expect(getModuleRemovalVersion(ctx, "app.tsx")).toEqual(0);
  });

  it("cleans a failed current transform and retains output until deletion", async () => {
    let fail = false;
    const failedOwners = new Set<string>();
    const ctx = createContext({
      transformers: [
        {
          name: "failure-cleanup",
          transform(code, id) {
            if (fail && code.original === "tone:next") {
              failedOwners.add(id);
              throw new Error("current transform failed");
            }
            code.appendRight(code.original.length, "-ok");
          },
          onModuleRemoved(id) {
            failedOwners.delete(id);
          },
        },
      ],
    });
    await ctx.ready;

    const successful = await applyTransformerPipeline(ctx, "source", "app.tsx");
    expect(successful?.code).toEqual("source-ok");
    expect(getModuleOutput(ctx, "app.tsx")).toEqual("source-ok");

    fail = true;
    await expect(applyTransformerPipeline(ctx, "tone:next", "app.tsx")).rejects.toThrow("current transform failed");

    expect(failedOwners.has("app.tsx")).toEqual(false);
    expect(getModuleOutput(ctx, "app.tsx")).toEqual("source-ok");

    await ctx.extract("", "app.tsx");
    expect(getModuleOutput(ctx, "app.tsx")).toEqual(undefined);
  });

  it("restores the last successful transformer state after the latest call fails", async () => {
    const activeSources = new Map<string, string>();
    const ctx = createContext({
      transformers: [
        {
          name: "state-restore",
          transform(code, id) {
            activeSources.set(id, code.original);
            if (code.original === "new") throw new Error("latest transform failed");
            code.overwrite(0, code.original.length, code.original.toUpperCase());
          },
          onModuleRemoved(id) {
            activeSources.delete(id);
          },
        },
      ],
    });
    await ctx.ready;
    await applyTransformerPipeline(ctx, "old", "app.tsx");

    await expect(applyTransformerPipeline(ctx, "new", "app.tsx")).rejects.toThrow("latest transform failed");

    expect(activeSources.get("app.tsx")).toEqual("old");
    expect(getModuleOutput(ctx, "app.tsx")).toEqual("OLD");
  });

  it("drops tracked state when the last successful source cannot be restored", async () => {
    let broken = false;
    const activeSources = new Map<string, string>();
    const ctx = createContext({
      transformers: [
        {
          name: "unrecoverable-state",
          transform(code, id) {
            activeSources.set(id, code.original);
            if (broken) throw new Error("transformer unavailable");
            code.overwrite(0, code.original.length, code.original.toUpperCase());
          },
          onModuleRemoved(id) {
            activeSources.delete(id);
          },
        },
      ],
    });
    await ctx.ready;
    const successful = await applyTransformerPipeline(ctx, "old", "app.tsx");
    await ctx.extract(successful?.code ?? "old", "app.tsx");

    broken = true;
    await expect(applyTransformerPipeline(ctx, "new", "app.tsx")).rejects.toThrow("transformer unavailable");

    expect(activeSources.has("app.tsx")).toEqual(false);
    expect(ctx.modules.has("app.tsx")).toEqual(false);
    expect(getModuleOutput(ctx, "app.tsx")).toEqual(undefined);
  });

  it("reconciles an older failed call to a newer successful transform", async () => {
    let markOldStarted = () => {};
    let releaseOld = () => {};
    const oldStarted = new Promise<void>((resolve) => {
      markOldStarted = resolve;
    });
    const oldRelease = new Promise<void>((resolve) => {
      releaseOld = resolve;
    });
    let active = "";
    const ctx = createContext({
      transformers: [
        {
          name: "stale-failure-reconcile",
          async transform(code) {
            if (code.original === "old") {
              markOldStarted();
              await oldRelease;
              active = "stale";
              throw new Error("stale transform failed");
            }
            active = code.original;
            code.overwrite(0, code.original.length, code.original.toUpperCase());
          },
          onModuleRemoved() {
            active = "";
          },
        },
      ],
    });
    await ctx.ready;

    const oldTransform = applyTransformerPipeline(ctx, "old", "app.tsx");
    await oldStarted;
    const newResult = await applyTransformerPipeline(ctx, "new", "app.tsx");
    releaseOld();
    const oldResult = await oldTransform;

    expect(newResult?.code).toEqual("NEW");
    expect(oldResult?.code).toEqual("NEW");
    expect(oldResult?.map.sourcesContent).toEqual(["new"]);
    expect(active).toEqual("new");
    expect(getModuleOutput(ctx, "app.tsx")).toEqual("NEW");
  });

  it("surfaces cleanup diagnostics after reconciling a stale failure", async () => {
    let markOldStarted = () => {};
    let releaseOld = () => {};
    const oldStarted = new Promise<void>((resolve) => {
      markOldStarted = resolve;
    });
    const oldRelease = new Promise<void>((resolve) => {
      releaseOld = resolve;
    });
    let active = "";
    const ctx = createContext({
      transformers: [
        {
          name: "stale-cleanup-diagnostics",
          async transform(code) {
            if (code.original === "old") {
              markOldStarted();
              await oldRelease;
              throw new Error("stale call failed");
            }
            active = code.original;
            code.overwrite(0, code.original.length, code.original.toUpperCase());
          },
          onModuleRemoved() {
            active = "";
            throw new Error("cleanup diagnostic");
          },
        },
      ],
    });
    await ctx.ready;

    const oldOutcome = applyTransformerPipeline(ctx, "old", "app.tsx").then(
      () => undefined,
      (error) => error,
    );
    await oldStarted;
    await applyTransformerPipeline(ctx, "new", "app.tsx");
    releaseOld();
    const error = await oldOutcome;

    expect(error instanceof AggregateError).toEqual(true);
    expect((error as AggregateError).errors.some((item) => item instanceof Error && item.message === "cleanup diagnostic")).toEqual(true);
    expect(active).toEqual("new");
    expect(getModuleOutput(ctx, "app.tsx")).toEqual("NEW");
  });

  it("restores the latest state when same-id transforms finish out of order", async () => {
    let markOldTransformStarted = () => {};
    let releaseOldTransform = () => {};
    const oldTransformStarted = new Promise<void>((resolve) => {
      markOldTransformStarted = resolve;
    });
    const oldTransformRelease = new Promise<void>((resolve) => {
      releaseOldTransform = resolve;
    });
    let active = "";
    const ctx = createContext({
      transformers: [
        {
          name: "stateful",
          idFilter: () => true,
          async transform(code) {
            if (code.original === "old") {
              markOldTransformStarted();
              await oldTransformRelease;
            }
            active = code.original;
          },
          onModuleRemoved() {
            active = "";
          },
        },
      ],
    });
    await ctx.ready;

    const oldTransform = applyTransformerPipeline(ctx, "old", "app.tsx");
    await oldTransformStarted;
    await applyTransformerPipeline(ctx, "new", "app.tsx");
    expect(active).toEqual("new");
    releaseOldTransform();
    await oldTransform;

    expect(active).toEqual("new");
  });

  it("returns the latest unchanged source and mapping to a superseded same-id call", async () => {
    let markOldTransformStarted = () => {};
    let releaseOldTransform = () => {};
    const oldTransformStarted = new Promise<void>((resolve) => {
      markOldTransformStarted = resolve;
    });
    const oldTransformRelease = new Promise<void>((resolve) => {
      releaseOldTransform = resolve;
    });
    const ctx = createContext({
      transformers: [
        {
          name: "old-only",
          async transform(code) {
            if (code.original !== "old") return;
            markOldTransformStarted();
            await oldTransformRelease;
            code.overwrite(0, code.original.length, "OLD");
          },
        },
      ],
    });
    await ctx.ready;

    const oldTransform = applyTransformerPipeline(ctx, "old", "app.tsx");
    await oldTransformStarted;
    const newResult = await applyTransformerPipeline(ctx, "new", "app.tsx");
    releaseOldTransform();
    const oldResult = await oldTransform;

    expect(newResult).toEqual(undefined);
    expect(oldResult?.code).toEqual("new");
    expect(oldResult?.map.sources).toEqual(["app.tsx"]);
    expect(oldResult?.map.sourcesContent).toEqual(["new"]);
  });

  it("cleans a superseded replay that fails after module deletion", async () => {
    let markOldStarted = () => {};
    let markReplayStarted = () => {};
    let releaseOld = () => {};
    let releaseReplay = () => {};
    const oldStarted = new Promise<void>((resolve) => {
      markOldStarted = resolve;
    });
    const oldRelease = new Promise<void>((resolve) => {
      releaseOld = resolve;
    });
    const replayStarted = new Promise<void>((resolve) => {
      markReplayStarted = resolve;
    });
    const replayRelease = new Promise<void>((resolve) => {
      releaseReplay = resolve;
    });
    let active = "";
    let newCalls = 0;
    const ctx = createContext({
      transformers: [
        {
          name: "stateful",
          async transform(code) {
            if (code.original === "old") {
              markOldStarted();
              await oldRelease;
              active = "old";
              return;
            }
            newCalls++;
            if (newCalls === 2) {
              markReplayStarted();
              await replayRelease;
              active = "leaked";
              throw new Error("replay failed");
            }
            active = "new";
          },
          onModuleRemoved() {
            active = "";
          },
        },
      ],
    });
    await ctx.ready;

    const oldOutcome = applyTransformerPipeline(ctx, "old", "app.tsx").then(
      () => undefined,
      (error) => error as Error,
    );
    await oldStarted;
    await applyTransformerPipeline(ctx, "new", "app.tsx");
    releaseOld();
    await replayStarted;
    await ctx.extract("", "app.tsx");
    releaseReplay();
    const error = await oldOutcome;

    expect(error?.message).toEqual("replay failed");
    expect(active).toEqual("");
  });

  it("waits for the latest same-id state when the older transform finishes first", async () => {
    let markNewTransformStarted = () => {};
    let markOldTransformStarted = () => {};
    let releaseNewTransform = () => {};
    let releaseOldTransform = () => {};
    const newTransformStarted = new Promise<void>((resolve) => {
      markNewTransformStarted = resolve;
    });
    const oldTransformStarted = new Promise<void>((resolve) => {
      markOldTransformStarted = resolve;
    });
    const newTransformRelease = new Promise<void>((resolve) => {
      releaseNewTransform = resolve;
    });
    const oldTransformRelease = new Promise<void>((resolve) => {
      releaseOldTransform = resolve;
    });
    let active = "";
    const ctx = createContext({
      transformers: [
        {
          name: "stateful",
          idFilter: () => true,
          async transform(code) {
            if (code.original === "old") {
              markOldTransformStarted();
              await oldTransformRelease;
            } else {
              markNewTransformStarted();
              await newTransformRelease;
            }
            active = code.original;
            code.overwrite(0, code.original.length, code.original.toUpperCase());
          },
          onModuleRemoved() {
            active = "";
          },
        },
      ],
    });
    await ctx.ready;

    let oldSettled = false;
    const oldTransform = applyTransformerPipeline(ctx, "old", "app.tsx").finally(() => {
      oldSettled = true;
    });
    await oldTransformStarted;
    const newTransform = applyTransformerPipeline(ctx, "new", "app.tsx");
    await newTransformStarted;
    releaseOldTransform();
    await Promise.resolve();
    expect(oldSettled).toEqual(false);
    releaseNewTransform();
    const [oldResult, newResult] = await Promise.all([oldTransform, newTransform]);

    expect(oldResult?.code).toEqual("NEW");
    expect(newResult?.code).toEqual("NEW");
    expect(oldResult?.map.sourcesContent).toEqual(["new"]);
    expect(newResult?.map.sourcesContent).toEqual(["new"]);
    expect(active).toEqual("new");
  });

  it("reports deletion cleanup failures after attempting every hook", async () => {
    const calls: string[] = [];
    const report = spyOn(console, "error").mockImplementation(() => {});
    const ctx = createContext({
      transformers: [
        {
          name: "first",
          transform() {},
          onModuleRemoved() {
            calls.push("first");
            throw new Error("cleanup failed");
          },
        },
        {
          name: "second",
          transform() {},
          onModuleRemoved() {
            calls.push("second");
          },
        },
      ],
    });
    try {
      await ctx.ready;
      await ctx.extract("token", "app.tsx");
      await ctx.extract("", "app.tsx");

      expect(calls).toEqual(["first", "second"]);
      expect(ctx.modules.has("app.tsx")).toEqual(false);
      expect(report.mock.calls.length).toEqual(1);
    } finally {
      report.mockRestore();
    }
  });

  it("removes tracked modules excluded by a reloaded pipeline filter", async () => {
    const removed: string[] = [];
    const config = {
      content: { pipeline: { include: [/app\.tsx$/] } },
      transformers: [
        {
          name: "stateful",
          transform() {},
          onModuleRemoved(id: string) {
            removed.push(id);
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("old-token", "app.tsx");

    config.content.pipeline.include = [/other\.tsx$/];
    await ctx.reloadConfig();

    expect(Array.from(ctx.tokens)).toEqual([]);
    expect(ctx.modules.has("app.tsx")).toEqual(false);
    expect(removed).toEqual(["app.tsx"]);
  });

  it("reactivates remembered source when a reloaded filter includes it", async () => {
    const observedModules: Array<string | undefined> = [];
    const config = {
      content: { pipeline: { include: [/visible[.]tsx$/] } },
      transformers: [
        {
          name: "module-observer",
          transform(_code: unknown, id: string, { modules }: { modules: Map<string, string> }) {
            observedModules.push(modules.get(id));
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "revived-token", "hidden.tsx");

    expect(ctx.modules.has("hidden.tsx")).toEqual(false);
    expect(ctx.tokens.has("revived-token")).toEqual(false);

    config.content.pipeline.include = [/hidden[.]tsx$/];
    await ctx.reloadConfig();

    expect(ctx.modules.get("hidden.tsx")).toEqual("revived-token");
    expect(ctx.tokens.has("revived-token")).toEqual(true);
    expect(observedModules).toEqual(["revived-token"]);

    config.content.pipeline.include = [/visible[.]tsx$/];
    await ctx.reloadConfig();
    expect(ctx.modules.has("hidden.tsx")).toEqual(false);
    expect(ctx.tokens.has("revived-token")).toEqual(false);

    config.content.pipeline.include = [/hidden[.]tsx$/];
    await ctx.reloadConfig();
    expect(ctx.modules.get("hidden.tsx")).toEqual("revived-token");
    expect(ctx.tokens.has("revived-token")).toEqual(true);
    expect(observedModules).toEqual(["revived-token", "revived-token"]);
  });

  it("replays an excluded source matched by a transformer id filter", async () => {
    let suffix = "first";
    const config = {
      content: { pipeline: { include: [/visible[.]tsx$/] } },
      transformers: [
        {
          name: "id-filtered",
          idFilter: (id: string) => id.endsWith("hidden.tsx"),
          transform(code: any) {
            code.overwrite(0, code.original.length, `${code.original}-${suffix}`);
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    const first = await applyTransformerPipeline(ctx, "source", "hidden.tsx");

    expect(first?.code).toEqual("source-first");
    expect(ctx.modules.has("hidden.tsx")).toEqual(false);

    suffix = "second";
    await ctx.reloadConfig();

    expect(ctx.modules.has("hidden.tsx")).toEqual(false);
    expect(getModuleOutput(ctx, "hidden.tsx")).toEqual("source-second");
    expect(ctx.tokens.size).toEqual(0);
  });

  it("reactivates direct extracted content without replaying source transformers", async () => {
    let transformerCalls = 0;
    const config = {
      content: { pipeline: { include: [/app[.]tsx$/] } },
      transformers: [
        {
          name: "source-only",
          transform() {
            transformerCalls++;
          },
        },
      ],
    };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("direct-token", "app.tsx");

    config.content.pipeline.include = [/other[.]tsx$/];
    await ctx.reloadConfig();
    expect(ctx.modules.has("app.tsx")).toEqual(false);
    expect(ctx.tokens.has("direct-token")).toEqual(false);

    config.content.pipeline.include = [/app[.]tsx$/];
    await ctx.reloadConfig();

    expect(ctx.modules.get("app.tsx")).toEqual("direct-token");
    expect(ctx.tokens.has("direct-token")).toEqual(true);
    expect(transformerCalls).toEqual(0);
  });

  it("cleans modules owned by a transformer removed during reload", async () => {
    const removed: string[] = [];
    const oldTransformer = {
      name: "old-stateful",
      transform() {},
      onModuleRemoved(id: string) {
        removed.push(id);
      },
    };
    const config: UserConfig = { transformers: [oldTransformer] };
    const ctx = createContext(config);
    await ctx.ready;
    await applyTransformerPipeline(ctx, "token", "app.tsx");
    await ctx.extract("token", "app.tsx");

    config.transformers = [{ name: "replacement", transform() {} }];
    await ctx.reloadConfig();

    expect(removed).toEqual(["app.tsx"]);
  });

  it("does not promote inherited transformers into a reload cleanup snapshot", async () => {
    const calls: string[] = [];
    const oldTransformer: SourceCodeTransformer = {
      name: "old",
      transform() {},
      onModuleRemoved() {
        calls.push("own");
      },
    };
    const config: UserConfig = { transformers: [oldTransformer] };
    const ctx = createContext(config);
    await ctx.ready;
    await ctx.extract("token", "app.tsx");
    const sparse = new Array<SourceCodeTransformer>(3);
    sparse[1] = oldTransformer;
    const prototype = Object.create(Array.prototype);
    prototype[0] = {
      name: "inherited",
      transform() {},
      onModuleRemoved() {
        calls.push("inherited");
      },
    };
    Object.setPrototypeOf(sparse, prototype);
    ctx.generator.config.transformers = sparse;

    config.transformers = [];
    await ctx.reloadConfig();

    expect(calls).toEqual(["own"]);
  });
});

describe("applyTransformers", () => {
  // Minimal stand-in for TeacssPluginContext — only the fields applyTransformers reads.
  const ctxWith = (transformers: any[]): any => ({ generator: { config: { transformers } }, filter: () => true });

  it("does not select inherited transformer entries for a phase", async () => {
    const transformers = new Array<SourceCodeTransformer>(2);
    transformers[1] = {
      name: "own",
      transform: (code) => {
        code.appendLeft(code.original.length, "!");
      },
    };
    const prototype = Object.create(Array.prototype);
    prototype[0] = {
      name: "inherited",
      transform: (code: MagicString) => {
        code.append("?");
      },
    };
    Object.setPrototypeOf(transformers, prototype);

    const result = await applyTransformers(ctxWith(transformers), "a", "a.ts");

    expect(result?.code).toEqual("a!");
  });

  it("does not add sparse-list cleanup errors to a pipeline failure", async () => {
    const failure = new Error("transform failed");
    let cleanupCalls = 0;
    const transformers = new Array<SourceCodeTransformer>(2);
    transformers[1] = {
      name: "own",
      transform() {
        throw failure;
      },
      onModuleRemoved() {
        cleanupCalls++;
      },
    };

    await expect(applyTransformerPipeline(ctxWith(transformers), "a", "a.ts")).rejects.toEqual(failure);
    expect(cleanupCalls).toEqual(1);
  });

  it("returns before selecting phases when no transformers are configured", async () => {
    let lengthReads = 0;
    const transformers = new Proxy([], {
      get(target, property, receiver) {
        if (property === "length") lengthReads++;
        return Reflect.get(target, property, receiver);
      },
    });

    expect(await replayTransformerPipeline(ctxWith(transformers), "a{}", "a.ts")).toEqual(undefined);
    expect(lengthReads).toEqual(1);
  });

  it("returns undefined when there are no transformers", async () => {
    expect(await applyTransformers(ctxWith([]), "a{}", "a.ts")).toBeUndefined();
  });

  it("selects a transformer phase with one list pass", async () => {
    const transformerCount = 1_024;
    let indexedReads = 0;
    const transformers = new Proxy(
      Array.from({ length: transformerCount }, () => ({ idFilter: () => false, transform() {} })),
      {
        get(target, property, receiver) {
          if (typeof property === "string" && /^\d+$/.test(property)) indexedReads++;
          return Reflect.get(target, property, receiver);
        },
      },
    );

    expect(await applyTransformers(ctxWith(transformers), "a{}", "a.ts")).toEqual(undefined);
    expect(indexedReads <= transformerCount + 1).toEqual(true);
  });

  it("applies a matching default-enforce transformer", async () => {
    const ctx = ctxWith([{ transform: (s: any) => s.append("/*x*/") }]);
    const res = await applyTransformers(ctx, "a{}", "a.ts");
    expect(res?.code).toBe("a{}/*x*/");
  });

  it("reads a transformer id-filter getter once per decision and preserves its receiver", async () => {
    let reads = 0;
    let fallbackCalls = 0;
    const transformer: SourceCodeTransformer = {
      name: "getter-filter",
      get idFilter() {
        reads++;
        return reads === 1
          ? function (this: SourceCodeTransformer, id: string) {
              return this === transformer && id === "a.ts";
            }
          : undefined;
      },
      transform(code) {
        code.appendLeft(code.original.length, "!");
      },
    };
    const ctx = ctxWith([transformer]);
    ctx.filter = () => {
      fallbackCalls++;
      return false;
    };

    expect((await applyTransformers(ctx, "a", "a.ts"))?.code).toEqual("a!");
    expect(reads).toEqual(1);
    expect(fallbackCalls).toEqual(0);
    expect(await applyTransformers(ctx, "b", "b.ts")).toEqual(undefined);
    expect(reads).toEqual(2);
    expect(fallbackCalls).toEqual(1);
  });

  it("uses id filters directly and filters later transformers against current code", async () => {
    const filteredCodes: string[] = [];
    const calls: string[] = [];
    const ctx = {
      generator: {
        config: {
          transformers: [
            {
              idFilter: () => true,
              transform(s: any) {
                calls.push("first");
                s.append(" ready");
              },
            },
            {
              transform(s: any) {
                calls.push("second");
                s.append("!");
              },
            },
            {
              idFilter: () => false,
              transform() {
                calls.push("missed");
              },
            },
          ],
        },
      },
      filter(code: string) {
        filteredCodes.push(code);
        return code.includes("ready");
      },
    } as any;

    const res = await applyTransformers(ctx, "a", "a.ts");

    expect(res?.code).toEqual("a ready!");
    expect(filteredCodes).toEqual(["a ready"]);
    expect(calls).toEqual(["first", "second"]);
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

  it("maps transformed code after a skipped region to its exact original column", async () => {
    const original = "/* @teacss-skip-start */inside/* @teacss-skip-end */outside tail";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("outside");
          s.overwrite(start, start + "outside".length, "changed");
        },
      },
    ]);

    const res = await applyTransformers(ctx, original, "a.ts");
    const generatedColumn = res!.code.indexOf("changed");
    const traceMap = new TraceMap(res!.map);
    const position = originalPositionFor(traceMap, { line: 1, column: generatedColumn });
    const tailPosition = originalPositionFor(traceMap, { line: 1, column: res!.code.indexOf("tail") });

    expect(res?.code).toEqual("/* @teacss-skip-start */inside/* @teacss-skip-end */changed tail");
    expect(position).toEqual({ source: "a.ts", line: 1, column: original.indexOf("outside"), name: null });
    expect(tailPosition).toEqual({ source: "a.ts", line: 1, column: original.indexOf("tail"), name: null });
  });

  it("restores a skipped region after a transformer trims leading whitespace", async () => {
    const original = "/* @teacss-skip-start */inside/* @teacss-skip-end */outside";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          s.trimStart();
          const start = s.toString().indexOf("outside");
          s.overwrite(start, start + "outside".length, "changed");
        },
      },
    ]);

    const res = await applyTransformers(ctx, original, "a.ts");

    expect(res?.code).toEqual("/* @teacss-skip-start */inside/* @teacss-skip-end */changed");
  });

  it("restores and maps a multiline skipped region after line indentation", async () => {
    const original = "head\n/* @teacss-skip-start */\ninside\n/* @teacss-skip-end */\ntail";
    const ctx = ctxWith([{ transform: (s: MagicString) => s.indent("  ") }]);

    const res = await applyTransformers(ctx, original, "a.ts");
    const traceMap = new TraceMap(res!.map);

    expect(res?.code).toEqual("  head\n  /* @teacss-skip-start */\ninside\n/* @teacss-skip-end */\n  tail");
    expect(originalPositionFor(traceMap, { line: 3, column: 0 })).toEqual({ source: "a.ts", line: 3, column: 0, name: null });
    expect(originalPositionFor(traceMap, { line: 3, column: 3 })).toEqual({ source: "a.ts", line: 3, column: 3, name: null });
    expect(originalPositionFor(traceMap, { line: 5, column: 2 })).toEqual({ source: "a.ts", line: 5, column: 0, name: null });
  });

  it("restores skipped code after a comment-removing transformer", async () => {
    const original = "before /* @teacss-skip-start */inside/* @teacss-skip-end */ after";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const comments = [...s.toString().matchAll(/\/\*[\s\S]*?\*\//g)];
          for (const comment of comments.reverse()) s.remove(comment.index, comment.index + comment[0].length);
          s.append("!");
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${original}!`);
  });

  it("restores repeated skipped code after one end sentinel is removed", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `${skipped}|${skipped}|${skipped}`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const end = s.toString().indexOf("~*/");
          s.overwrite(end, end + 3, "~~~");
          s.append("!");
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${original}!`);
  });

  it("restores skipped code after an extra end sentinel is inserted locally", async () => {
    const original = "before /* @teacss-skip-start */inside/* @teacss-skip-end */ after";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.appendLeft(start + 12, s.toString().slice(end - 9, end));
          s.append("!");
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${original}!`);
  });

  it("fails closed when a whole-file overwrite removes skip anchors", async () => {
    const original = "before /* @teacss-skip-start */inside/* @teacss-skip-end */ after";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const withoutComments = s.toString().replace(/\/\*[\s\S]*?\*\//g, "");
          s.overwrite(0, s.original.length, withoutComments);
        },
      },
    ]);

    await expect(applyTransformers(ctx, original, "a.ts")).rejects.toThrow('Failed to restore skipped source in "a.ts"');
  });

  it("keeps an adjacent outside overwrite while resetting a skipped region", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.overwrite(start, end, "X");
          s.overwrite(end, end + 2, "YY");
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`AA${skipped}YY`);
  });

  it("preserves boundary insertions while resetting a skipped region", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.appendLeft(start, "a");
          s.prependRight(end, "d");
          s.overwrite(start, end, "X");
          s.prependRight(start, "b");
          s.appendLeft(end, "c");
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`AAab${skipped}cdZZ`);
  });

  it("does not replay a skipped boundary insertion cleared by reset", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.overwrite(start, end, "X");
          s.appendRight(start, "x");
          s.reset(start, end);
          s.append("!");
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${original}!`);
  });

  it("relocates a removed skipped block copied with boundary insertions", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const appendLeft = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          s.remove(start, end);
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);
    const appendRight = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          s.remove(start, end);
          s.appendRight(s.original.length, masked);
        },
      },
    ]);
    const partial = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          s.remove(start + 1, end);
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);
    const protectedBodyRemoval = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.remove(start + 12, end - 9);
          s.append("!");
        },
      },
    ]);

    const appendLeftResult = await applyTransformers(appendLeft, original, "a.ts");
    const appendRightResult = await applyTransformers(appendRight, original, "a.ts");
    const appendLeftMap = new TraceMap(appendLeftResult!.map);

    expect(appendLeftResult?.code).toEqual(`AAZZ${skipped}`);
    expect(appendRightResult?.code).toEqual(`AAZZ${skipped}`);
    expect(originalPositionFor(appendLeftMap, { line: 1, column: 2 })).toEqual({ source: "a.ts", line: 1, column: original.indexOf("ZZ"), name: null });
    await expect(applyTransformers(partial, original, "a.ts")).rejects.toThrow('Failed to restore skipped source in "a.ts"');
    expect((await applyTransformers(protectedBodyRemoval, original, "a.ts"))?.code).toEqual(`${original}!`);
  });

  it("treats adjacent removals covering a skipped block as a complete relocation", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const middle = Math.floor((start + end) / 2);
          const masked = s.original.slice(start, end);
          s.remove(start, middle);
          s.remove(middle, end);
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`AAZZ${skipped}`);
  });

  it("fails closed when a partial relocation assembles a complete mask across insertions", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          const middle = Math.floor(masked.length / 2);
          s.remove(start + 1, end);
          s.appendLeft(s.original.length, masked.slice(0, middle));
          s.appendRight(s.original.length, masked.slice(middle));
        },
      },
    ]);

    await expect(applyTransformers(ctx, original, "a.ts")).rejects.toThrow('Failed to restore skipped source in "a.ts"');
  });

  it("ignores a relocation insertion cleared by a later overwrite", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          s.remove(start + 1, end);
          s.appendLeft(end, masked);
          s.overwrite(start, end, "X");
        },
      },
    ]);

    expect(await applyTransformers(ctx, original, "a.ts")).toEqual(undefined);
  });

  it("clears a partial removal state after a full-region update", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          s.remove(start + 1, end);
          s.update(start, end, "X");
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);
    const matchingRange = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          s.remove(start + 1, end);
          s.update(start + 1, end, masked.slice(1));
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`AA${skipped}ZZ${skipped}`);
    expect((await applyTransformers(matchingRange, original, "a.ts"))?.code).toEqual(`${original}${skipped}`);
  });

  it("keeps an exact removal partial after a narrow update", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          s.remove(start, end);
          s.update(start + 12, start + 13, "X");
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);

    await expect(applyTransformers(ctx, original, "a.ts")).rejects.toThrow('Failed to restore skipped source in "a.ts"');
  });

  it("clears a partial removal restored by a matching reset", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          const masked = s.original.slice(start, end);
          const removedStart = start + 12;
          const removedEnd = end - 9;
          s.remove(removedStart, removedEnd);
          s.reset(removedStart, removedEnd);
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${original}${skipped}`);
  });

  it("pairs a complete relocation before rejecting partial edits that share its placeholder", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}|BB${skipped}CC`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const starts = [...s.toString().matchAll(/\/\*~/g)].map((match) => match.index);
          const ends = [...s.toString().matchAll(/~\*\//g)].map((match) => match.index + 3);
          const masked = s.original.slice(starts[1], ends[1]);
          s.remove(starts[0] + 12, ends[0] - 9);
          s.remove(starts[1], ends[1]);
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);
    const resetExactRemoval = ctxWith([
      {
        transform(s: MagicString) {
          const starts = [...s.toString().matchAll(/\/\*~/g)].map((match) => match.index);
          const ends = [...s.toString().matchAll(/~\*\//g)].map((match) => match.index + 3);
          const masked = s.original.slice(starts[1], ends[1]);
          s.remove(starts[0] + 12, ends[0] - 9);
          s.remove(starts[1], ends[1]);
          s.reset(starts[1], ends[1]);
          s.appendLeft(s.original.length, masked);
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`AA${skipped}|BBCC${skipped}`);
    await expect(applyTransformers(resetExactRemoval, original, "a.ts")).rejects.toThrow('Failed to restore skipped source in "a.ts"');
  });

  it("tracks many disjoint skipped-region edits with bounded work", async () => {
    const removalCount = 20_000;
    const skipped = `/* @teacss-skip-start */${"x".repeat(removalCount * 2 + 2)}/* @teacss-skip-end */`;
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const bodyStart = start + 9;
          for (let index = 0; index < removalCount; index++) {
            const position = bodyStart + index * 2;
            s.remove(position, position + 1);
          }
          s.append("!");
        },
      },
    ]);
    const startedAt = performance.now();

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${original}!`);
    expect(performance.now() - startedAt < 750).toEqual(true);
  }, 3_000);

  it("replays many boundary insertions with bounded work", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const insertionCount = 20_000;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.overwrite(start, end, "X");
          for (let index = 0; index < insertionCount; index++) s.appendRight(start, "x");
        },
      },
    ]);
    const startedAt = performance.now();

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`AA${"x".repeat(insertionCount)}${skipped}ZZ`);
    expect(performance.now() - startedAt < 250).toEqual(true);
  }, 1_000);

  it("fails closed when a move crosses into a skipped region", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          s.move(0, 2, start + 12);
        },
      },
    ]);

    await expect(applyTransformers(ctx, original, "a.ts")).rejects.toThrow('Failed to restore skipped source in "a.ts"');
  });

  it("fails closed when a move crosses out of a skipped region", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.move(start + 12, end - 9, 0);
        },
      },
    ]);

    await expect(applyTransformers(ctx, original, "a.ts")).rejects.toThrow('Failed to restore skipped source in "a.ts"');
  });

  it("allows outside code to move to skip boundaries", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const moveTailBeforeSkip = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.move(end, s.original.length, start);
        },
      },
    ]);
    const moveHeadAfterSkip = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.move(0, start, end);
        },
      },
    ]);

    expect((await applyTransformers(moveTailBeforeSkip, original, "a.ts"))?.code).toEqual(`AAZZ${skipped}`);
    expect((await applyTransformers(moveHeadAfterSkip, original, "a.ts"))?.code).toEqual(`${skipped}AAZZ`);
  });

  it("allows a complete skipped region to move as one block", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.move(start, end, 0);
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${skipped}AAZZ`);
  });

  it("ignores a zero-length move near skipped code", async () => {
    const skipped = "/* @teacss-skip-start */inside/* @teacss-skip-end */";
    const original = `AA${skipped}ZZ`;
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          s.move(start + 1, start + 1, start + 2);
          s.append("!");
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual(`${original}!`);
  });

  it("keeps identity mappings after a local skipped-region collapse", async () => {
    const original = "head\n/* @teacss-skip-start */\ninside\n/* @teacss-skip-end */\ntail";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.overwrite(start, end, s.toString().slice(start, end).replaceAll("\n", ""));
          s.append("!");
        },
      },
    ]);
    const result = await applyTransformers(ctx, original, "a.ts");
    const traceMap = new TraceMap(result!.map);

    expect(result?.code).toEqual(`${original}!`);
    expect(originalPositionFor(traceMap, { line: 3, column: 3 })).toEqual({ source: "a.ts", line: 3, column: 3, name: null });
  });

  it("keeps identity mappings after a no-op overwrite of a skipped region", async () => {
    const original = "AA/* @teacss-skip-start */inside/* @teacss-skip-end */ZZ";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const start = s.toString().indexOf("/*~");
          const end = s.toString().indexOf("~*/") + 3;
          s.overwrite(start, end, s.toString().slice(start, end));
          s.append("!");
        },
      },
    ]);
    const result = await applyTransformers(ctx, original, "a.ts");
    const traceMap = new TraceMap(result!.map);
    const inside = original.indexOf("inside");

    expect(result?.code).toEqual(`${original}!`);
    expect(originalPositionFor(traceMap, { line: 1, column: inside })).toEqual({ source: "a.ts", line: 1, column: inside, name: null });
    expect(originalPositionFor(traceMap, { line: 1, column: inside + 5 })).toEqual({ source: "a.ts", line: 1, column: inside + 5, name: null });
  });

  it("restores skipped HTML after a formatter collapses its mask", async () => {
    const original = "<div>\n<!-- @teacss-skip-start -->\n<span>x</span>\n<!-- @teacss-skip-end -->\n</div>";
    const ctx = ctxWith([
      {
        transform(s: MagicString) {
          const compact = s.toString().replace("<div>\n", "<div>").replace("\n</div>", "</div>\n");
          s.overwrite(0, s.original.length, compact);
        },
      },
    ]);

    expect((await applyTransformers(ctx, original, "a.html"))?.code).toEqual("<div><!-- @teacss-skip-start -->\n<span>x</span>\n<!-- @teacss-skip-end --></div>\n");
  });

  it("restores skipped line endings after whole-file newline normalization", async () => {
    const original = "head\r\n/* @teacss-skip-start */\r\ninside\r\n/* @teacss-skip-end */\r\ntail";
    const ctx = ctxWith([{ transform: (s: MagicString) => s.overwrite(0, s.original.length, s.toString().replaceAll("\r", "")) }]);

    expect((await applyTransformers(ctx, original, "a.ts"))?.code).toEqual("head\n/* @teacss-skip-start */\r\ninside\r\n/* @teacss-skip-end */\ntail");
  });

  it("keeps identity mappings inside a single-line skipped region", async () => {
    const original = "before /* @teacss-skip-start */inside/* @teacss-skip-end */ after";
    const res = await applyTransformers(ctxWith([{ transform: (s: MagicString) => s.append("!") }]), original, "a.ts");
    const start = original.indexOf("inside");
    const traceMap = new TraceMap(res!.map);

    expect(originalPositionFor(traceMap, { line: 1, column: start })).toEqual({ source: "a.ts", line: 1, column: start, name: null });
    expect(originalPositionFor(traceMap, { line: 1, column: start + 3 })).toEqual({ source: "a.ts", line: 1, column: start + 3, name: null });
    expect(originalPositionFor(traceMap, { line: 1, column: start + 5 })).toEqual({ source: "a.ts", line: 1, column: start + 5, name: null });
  });

  it("keeps identity mappings inside a multiline skipped region", async () => {
    const original = "head\n/* @teacss-skip-start */\ninside\n/* @teacss-skip-end */\ntail";
    const res = await applyTransformers(ctxWith([{ transform: (s: MagicString) => s.append("!") }]), original, "a.ts");
    const traceMap = new TraceMap(res!.map);

    expect(originalPositionFor(traceMap, { line: 3, column: 0 })).toEqual({ source: "a.ts", line: 3, column: 0, name: null });
    expect(originalPositionFor(traceMap, { line: 3, column: 3 })).toEqual({ source: "a.ts", line: 3, column: 3, name: null });
    expect(originalPositionFor(traceMap, { line: 3, column: 5 })).toEqual({ source: "a.ts", line: 3, column: 5, name: null });
  });

  it("keeps repeated unfinished skip regions responsive", async () => {
    const original = "// @teacss-skip-start\n".repeat(10_000);
    const ctx = ctxWith([{ transform() {} }]);

    expect(await applyTransformers(ctx, original, "a.ts")).toEqual(undefined);
  }, 1_000);

  it("reconciles overlapping same-id calls within one explicit phase", async () => {
    let markOldStarted = () => {};
    let releaseOld = () => {};
    const oldStarted = new Promise<void>((resolve) => {
      markOldStarted = resolve;
    });
    const oldRelease = new Promise<void>((resolve) => {
      releaseOld = resolve;
    });
    let active = "";
    const ctx = ctxWith([
      {
        async transform(code: any) {
          if (code.original === "old") {
            markOldStarted();
            await oldRelease;
          }
          active = code.original;
          code.overwrite(0, code.original.length, code.original.toUpperCase());
        },
        onModuleRemoved() {
          active = "";
        },
      },
    ]);

    const oldTransform = applyTransformers(ctx, "old", "a.ts");
    await oldStarted;
    const newResult = await applyTransformers(ctx, "new", "a.ts");
    releaseOld();
    const oldResult = await oldTransform;

    expect(oldResult?.code).toEqual("NEW");
    expect(newResult?.code).toEqual("NEW");
    expect(oldResult?.map.sourcesContent).toEqual(["new"]);
    expect(active).toEqual("new");
    expect(getModulePhaseVersion(ctx, "a.ts", "default")).toEqual(0);
  });

  it("restores the last successful explicit phase after the latest call fails", async () => {
    let active = "";
    const ctx = ctxWith([
      {
        transform(code: any) {
          active = code.original;
          if (code.original === "new") throw new Error("explicit phase failed");
        },
        onModuleRemoved() {
          active = "";
        },
      },
    ]);
    await applyTransformers(ctx, "old", "a.ts");

    await expect(applyTransformers(ctx, "new", "a.ts")).rejects.toThrow("explicit phase failed");

    expect(active).toEqual("old");
    expect(getModulePhaseVersion(ctx, "a.ts", "default")).toEqual(0);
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

  it("defers source-map generation until a pipeline result map is read", async () => {
    const generateMap = spyOn(MagicString.prototype, "generateMap");
    const ctx = ctxWith([
      { enforce: "pre", transform: (s: any) => s.append("P") },
      { enforce: "default", transform: (s: any) => s.append("D") },
      { enforce: "post", transform: (s: any) => s.append("S") },
    ]);

    const result = await applyTransformerPipeline(ctx, "a", "a.ts");
    const callsBeforeMapRead = generateMap.mock.calls.length;
    const map = result?.map;
    const repeatedMap = result?.map;
    const callsAfterMapRead = generateMap.mock.calls.length;
    generateMap.mockRestore();

    expect(result?.code).toEqual("aPDS");
    expect(callsBeforeMapRead).toEqual(0);
    expect(callsAfterMapRead).toEqual(3);
    expect(map?.sourcesContent).toEqual(["a"]);
    expect(repeatedMap).toBe(map);
    if (result && map) {
      const replacement = { ...map, mappings: "replacement" };
      result.map = replacement;
      expect(result.map).toBe(replacement);
    }
  });

  it("keeps a lazy source map isolated from a transformer reference retained by user code", async () => {
    let retained!: MagicString;
    const ctx = ctxWith([
      {
        transform(code: MagicString) {
          retained = code;
          code.remove(0, 1);
        },
      },
    ]);

    const baseline = await applyTransformerPipeline(ctx, "abc", "baseline.ts");
    const expectedMappings = baseline?.map.mappings;
    const result = await applyTransformerPipeline(ctx, "abc", "lazy.ts");
    retained.prepend("later");

    expect(result?.code).toEqual("bc");
    expect(result?.map.mappings).toEqual(expectedMappings);
  });

  it("retries lazy source-map generation after its factory throws", async () => {
    const generateMap = spyOn(MagicString.prototype, "generateMap").mockImplementationOnce(() => {
      throw new Error("mapping failed");
    });
    try {
      const result = (await applyTransformerPipeline(ctxWith([{ transform: (code: MagicString) => code.append("!") }]), "a", "a.ts"))!;
      expect(() => result.map).toThrow("mapping failed");
      const recovered = result.map;

      expect(recovered.sourcesContent).toEqual(["a"]);
      expect(result.map === recovered).toEqual(true);
      expect(generateMap.mock.calls.length).toEqual(2);
    } finally {
      generateMap.mockRestore();
    }
  });

  it("accepts a replacement source map before the lazy factory is called", async () => {
    const generateMap = spyOn(MagicString.prototype, "generateMap");
    try {
      const result = (await applyTransformerPipeline(ctxWith([{ transform: (code: MagicString) => code.append("!") }]), "a", "a.ts"))!;
      const replacement = { version: 3 as const, names: [], sources: ["replacement"], sourcesContent: ["replacement"], mappings: "" };
      result.map = replacement;

      expect(result.map === replacement).toEqual(true);
      expect(generateMap.mock.calls.length).toEqual(0);
    } finally {
      generateMap.mockRestore();
    }
  });

  it("stops after a transformer introduces the ignore marker", async () => {
    const calls: string[] = [];
    const result = await replayTransformerPipeline(
      ctxWith([
        {
          enforce: "pre",
          transform(code: any) {
            calls.push("pre");
            code.append(`/* ${IGNORE_COMMENT} */`);
          },
        },
        {
          enforce: "post",
          transform() {
            calls.push("post");
          },
        },
      ]),
      "a{}",
      "a.ts",
    );

    expect(calls).toEqual(["pre"]);
    expect(result?.code).toEqual(`a{}/* ${IGNORE_COMMENT} */`);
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

it("scans Official patterns from HTML, static recipes and marked distribution files and removes stale output", async () => {
  const ctx = createContext({ presets: [presetStandard({ preflight: "on-demand" }), presetOfficial()] });
  await ctx.ready;
  const sources = [
    ["card.html", '<div class="bg-pattern-graph-paper $bg-pattern-primary-color:$color-primary-700">content</div>'],
    ["pattern/index.recipe.ts", '/*! @teacss-include */ export const variants = { checker: "bg-pattern-checkerboard" };'],
    ["node_modules/pattern/dist/index.js", '/*! @teacss-include */ export const dot = "bg-pattern-dot-grid@md $bg-pattern-neutral-color:$color-neutral-500";'],
  ];
  for (const [id, source] of sources) {
    expect(ctx.filter(source, id)).toBe(true);
    await ctx.extract(source, id);
  }
  expect(ctx.filter('export const dot = "bg-pattern-dot-grid";', "node_modules/pattern/dist/index.js")).toBe(false);
  const first = (await ctx.generator.generate(ctx.tokens)).css;
  expect(first).toContain("background-size:20px 20px");
  expect(first).toContain("background-size:64px 64px");
  expect(first).toContain("background-size:16px 16px");
  expect(first).toContain("conic-gradient(var(--bg-pattern-primary-color,currentColor) 25%,transparent 0 50%,var(--bg-pattern-primary-color,currentColor) 0 75%,transparent 0)");
  expect(first).toContain("@media (min-width: 1024px)");
  expect(first).toContain("--bg-pattern-primary-color:var(--color-primary-700)");
  expect(first).toContain("--color-primary-700:var(--color-ink-700)");
  expect(first).toContain("--color-neutral-500:var(--color-gray-500)");

  await ctx.extract('/*! @teacss-include */ export const variants = { grain: "bg-pattern-sparse-grain" };', sources[1][0]);
  await ctx.extract("", sources[2][0]);
  const next = (await ctx.generator.generate(ctx.tokens)).css;
  expect(next).toContain("background-size:72px 72px,96px 96px");
  expect(next).not.toContain("conic-gradient");
  expect(next).not.toContain("background-size:16px 16px");
  expect(next).not.toContain("--color-neutral-500:");
  expect(next).toContain("background-size:20px 20px");
});

it("reloads role-only entry changes and recovers a newly invalid import without changing tokens", async () => {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "role-reload-"));
  try {
    const entry = join(dir, "index.css");
    const imported = join(dir, "palettes.css");
    writeFileSync(entry, '@presets "standard"; @primary "red"; @teacss;');
    const ctx = createContext(entry);
    await ctx.ready;
    await ctx.extract('<p class="bg-color:primary-150" data-css-primary="blue">', join(dir, "app.tsx"));
    const css = async () => (await ctx.generator.generate(ctx.tokens)).css;
    const first = await css();
    expect(first).toContain("--color-primary-150:var(--color-red-150)");
    expect(first).not.toContain("--color-primary-150:var(--color-blue-150)");
    writeFileSync(imported, '@primary "missing";');
    writeFileSync(entry, '@presets "standard"; @import "./palettes.css"; @teacss;');
    const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
    const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
    try {
      await ctx.reloadConfig();
      expect(reportError.mock.calls.length).toEqual(1);
      expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
      expect(reportError.mock.calls[0]?.[1]).toBeInstanceOf(TypeError);
      expect(String(reportError.mock.calls[0]?.[1])).toContain("@primary: missing must be a built-in physical palette");
    } finally {
      reportError.mockRestore();
    }
    expect(ctx.getConfigFileList()).toContain(imported);
    expect(await css()).toBe(first);
    writeFileSync(imported, '@primary "blue";');
    await ctx.reloadConfig();
    const next = await css();
    expect(next).toContain("--color-primary-150:var(--color-blue-150)");
    expect(next).not.toContain("--color-primary-150:var(--color-red-150)");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
