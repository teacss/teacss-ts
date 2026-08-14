import { expect, it } from "bun:test";
import { EventEmitter } from "node:events";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createGenerator, type TeacssGenerator, type TeacssPluginContext } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { allTokens, categoryOf, generateDTO } from "./analyzer";
import { API_BASE, createInspectorApi, pluginInspector } from "./index";

it("generateDTO returns css, layers and matched tokens with module attribution", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const moduleTokens = new Map([
    ["a.tsx", new Set(["p:4", "bg-color:red-500"])],
    ["b.tsx", new Set(["p:4"])],
  ]);

  const dto = await generateDTO(generator, allTokens(moduleTokens), { moduleTokens });

  const p4 = dto.matched.find((m) => m.token === "p:4");
  expect(p4).toBeTruthy();
  expect(p4?.count).toBeGreaterThan(0);
  expect(p4?.css).toContain("padding");
  // `p:4` appears in both modules; matched lists both, sorted.
  expect(p4?.modules).toEqual(["a.tsx", "b.tsx"]);
  // Sorted by descending count → the shared token leads.
  expect(dto.matched[0]?.token).toBe("p:4");
  expect(dto.css).toContain("padding");
  expect(dto.layers.length).toBeGreaterThan(0);
});

it("generateDTO accepts a raw string (REPL path) and auto-extracts", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const dto = await generateDTO(generator, "p:4 bg-color:red-500");
  expect(dto.matched.map((m) => m.token).sort()).toEqual(["bg-color:red-500", "p:4"]);
  expect(dto.matched.every((m) => m.modules.length === 0)).toBe(true); // no module attribution for REPL
});

it("filters module attribution to generator matches during one source scan", async () => {
  const moduleTokens = new Map([
    ["z.tsx", new Set(["p:4", "unknown:z"])],
    ["a.tsx", new Set(["p:4", "unknown:a"])],
  ]);
  const input = allTokens(moduleTokens);
  const matched = new Map([["p:4", { data: [[0, ".p\\:4", "padding:1rem;"]] }]]);
  const has = matched.has.bind(matched);
  let membershipChecks = 0;
  matched.has = (token) => {
    membershipChecks++;
    return has(token);
  };
  const generator = {
    generate: async () => ({
      css: ".p\\:4{padding:1rem;}",
      layers: [],
      matched,
      getLayer: () => undefined,
    }),
  };

  const dto = await generateDTO(generator as unknown as TeacssGenerator, input, { moduleTokens });

  expect(dto.matched[0]?.modules).toEqual(["a.tsx", "z.tsx"]);
  expect(membershipChecks).toEqual(4);
});

it("skips module attribution scans when the generator matched no tokens", async () => {
  let iterations = 0;
  class CountedTokens extends Set<string> {
    override *[Symbol.iterator](): SetIterator<string> {
      iterations++;
      yield* super[Symbol.iterator]();
    }
  }
  const moduleTokens = new Map([["a.tsx", new CountedTokens(["unknown:a"])]]);
  const generator = {
    generate: async () => ({ css: "", layers: [], matched: new Map(), getLayer: () => undefined }),
  };

  const dto = await generateDTO(generator as unknown as TeacssGenerator, new Set(), { moduleTokens });

  expect(dto.matched).toEqual([]);
  expect(iterations).toEqual(0);
});

it("collects matched declaration bodies without intermediate array mapping", async () => {
  let mapCalls = 0;
  const data = [
    [0, ".p\\:4", "padding:1rem;"],
    [1, ".p\\:4", ""],
    [2, ".p\\:4", "color:red;"],
  ];
  const arrayMap = data.map;
  data.map = ((...args: Parameters<typeof arrayMap>) => {
    mapCalls++;
    return arrayMap.apply(data, args);
  }) as typeof data.map;
  const generator = {
    generate: async () => ({
      css: ".p\\:4{padding:1rem;color:red;}",
      layers: [],
      matched: new Map([["p:4", { data }]]),
      getLayer: () => undefined,
    }),
  };

  const dto = await generateDTO(generator as unknown as TeacssGenerator, new Set());

  expect(dto.matched[0]?.css).toEqual("padding:1rem; color:red;");
  expect(mapCalls).toEqual(0);
});

it("categoryOf groups by property prefix / keyword stem", () => {
  expect(categoryOf("bg-color:red-500")).toBe("bg-color");
  expect(categoryOf("p:4@hover")).toBe("p");
  expect(categoryOf("flex")).toBe("flex");
  expect(categoryOf("flex-row-reverse@hover")).toBe("flex");
});

it("pluginInspector is a serve-only Vite plugin", () => {
  const plugin = pluginInspector();
  expect(plugin.name).toBe("teacss:inspector");
  expect(plugin.apply).toBe("serve");
});

it("registers a TeaCSS iframe dock in Vite DevTools", () => {
  const plugin = pluginInspector() as { devtools?: { setup: (d: unknown) => void } };
  expect(typeof plugin.devtools?.setup).toBe("function");

  let entry: { id?: string; type?: string; url?: string } | undefined;
  plugin.devtools?.setup({ docks: { register: (e: typeof entry) => (entry = e) } });
  expect(entry).toMatchObject({ id: "teacss", type: "iframe", url: "/__teacss/" });
});

it("replaces the context invalidation subscription and disposes it on close", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const listeners: Array<() => void> = [];
  const ctx = {
    ...fakeCtx(generator),
    onInvalidate(listener: () => void) {
      listeners.push(listener);
      return () => {
        const index = listeners.indexOf(listener);
        if (index >= 0) listeners.splice(index, 1);
      };
    },
  } as TeacssPluginContext;
  const plugin = pluginInspector();
  const config = { plugins: [{ name: "teacss:api", api: { getContext: () => ctx } }], logger: { warn() {} } };

  (plugin.configResolved as any)(config);
  (plugin.configResolved as any)(config);
  expect(listeners.length).toEqual(1);

  await (plugin.closeBundle as any)();
  expect(listeners.length).toEqual(0);
});

it("mounts once per server and removes watcher and context listeners on server close", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const invalidationListeners: Array<() => void> = [];
  const ctx = {
    ...fakeCtx(generator),
    onInvalidate(listener: () => void) {
      invalidationListeners.push(listener);
      return () => {
        const index = invalidationListeners.indexOf(listener);
        if (index >= 0) invalidationListeners.splice(index, 1);
      };
    },
  } as TeacssPluginContext;
  const plugin = pluginInspector();
  (plugin.configResolved as any)({ plugins: [{ name: "teacss:api", api: { getContext: () => ctx } }], logger: { warn() {} } });

  const watcher = new EventEmitter();
  const httpServer = new EventEmitter();
  let middlewareMounts = 0;
  const server = {
    watcher,
    httpServer,
    middlewares: { use: () => middlewareMounts++ },
    config: { server: { port: 5173 }, logger: { info() {} } },
  };

  await (plugin.configureServer as any)(server);
  await (plugin.configureServer as any)(server);
  expect(watcher.listenerCount("unlink")).toEqual(1);
  expect(middlewareMounts).toEqual(2);

  httpServer.emit("close");
  expect(watcher.listenerCount("unlink")).toEqual(0);
  expect(invalidationListeners.length).toEqual(0);
});

function fakeCtx(generator: Awaited<ReturnType<typeof createGenerator>>): TeacssPluginContext {
  return { ready: Promise.resolve(), generator, tokens: new Set<string>(["p:4"]), root: "/proj", getConfigFileList: () => [] } as unknown as TeacssPluginContext;
}

function caller(handler: ReturnType<typeof createInspectorApi>) {
  return async (url: string, headers: Record<string, string> = { host: "localhost:5173" }, remoteAddress: string | null = "127.0.0.1") => {
    let body = "";
    const res = {
      statusCode: 200,
      setHeader() {},
      end(s: string) {
        body = s;
      },
    } as unknown as ServerResponse;
    let nexted = false;
    await handler({ url, headers, socket: { remoteAddress: remoteAddress ?? undefined } } as unknown as IncomingMessage, res, () => {
      nexted = true;
    });
    return { status: (res as { statusCode: number }).statusCode, body: body ? JSON.parse(body) : undefined, nexted };
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

async function mountInspector(ctx: TeacssPluginContext, plugin = pluginInspector()) {
  (plugin.configResolved as any)({ plugins: [{ name: "teacss:api", api: { getContext: () => ctx } }], logger: { warn() {} } });

  let api!: ReturnType<typeof createInspectorApi>;
  let unlink!: (file: string) => void;
  await (plugin.configureServer as any)({
    watcher: {
      on(event: string, handler: (file: string) => void) {
        if (event === "unlink") unlink = handler;
      },
      off() {},
    },
    middlewares: {
      use(route: string, handler: ReturnType<typeof createInspectorApi>) {
        if (route === `/${API_BASE}`) api = handler;
      },
    },
    config: { server: { port: 5173 }, logger: { info() {} } },
  });

  return {
    plugin,
    call: caller(api),
    transform: (code: string, id: string) => (plugin.transform as any)(code, id),
    unlink,
  };
}

it("createInspectorApi routes /, /overview, /repl, /module; 404 + size guards", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const store = { modules: new Map([["a.tsx", { code: '<div class="p:4" />', tokens: new Set(["p:4"]) }]]), version: () => 1 };
  const call = caller(createInspectorApi(fakeCtx(generator), store));

  const root = await call("/");
  expect(root.body.modules).toEqual(["a.tsx"]);
  expect(root.body.config.presets.length).toBeGreaterThan(0);
  expect((await call("/overview")).body.matched.some((m: { token: string }) => m.token === "p:4")).toBe(true);
  expect((await call("/repl?token=d%3Aflex")).body.matched[0].token).toBe("d:flex");
  expect((await call("/module?id=a.tsx")).body.code).toContain("p:4");
  expect((await call("/module?id=nope.tsx")).status).toBe(404);
  expect((await call("/nope")).nexted).toBe(true);

  expect((await call(`/repl?token=${"x".repeat(50_001)}`)).status).toBe(413);
});

it("requires both a loopback Host and a loopback socket peer", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const store = { modules: new Map(), version: () => 1 };
  const call = caller(createInspectorApi(fakeCtx(generator), store));

  expect((await call("//[", { host: "example.test" }, "203.0.113.8")).status).toEqual(403);
  expect((await call("/", { host: "localhost:5173" }, "203.0.113.8")).status).toEqual(403);
  expect((await call("/", {}, "127.0.0.1")).status).toEqual(403);
  expect((await call("/", { host: "localhost:5173" }, null)).status).toEqual(403);
  expect((await call("/", { host: "example.test" }, "127.0.0.1")).status).toEqual(403);
});

it("accepts IPv4, IPv6, and IPv4-mapped loopback identities", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const store = { modules: new Map(), version: () => 1 };
  const call = caller(createInspectorApi(fakeCtx(generator), store));

  expect((await call("/", { host: "127.4.3.2:5173" }, "127.4.3.2")).status).toEqual(200);
  expect((await call("/", { host: "[::1]:5173" }, "::1")).status).toEqual(200);
  expect((await call("/", { host: "localhost:5173" }, "::ffff:127.0.0.1")).status).toEqual(200);
});

it("/overview retains context tokens without inventing module attribution", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const store = { modules: new Map([["a.tsx", { code: '<div class="d:flex" />', tokens: new Set(["d:flex"]) }]]), version: () => 1 };
  const call = caller(createInspectorApi(fakeCtx(generator), store));

  const overview = (await call("/overview")).body;
  expect(overview.matched.map((item: { token: string }) => item.token).sort()).toEqual(["d:flex", "p:4"]);
  expect(overview.matched.find((item: { token: string }) => item.token === "d:flex").modules).toEqual(["a.tsx"]);
  expect(overview.matched.find((item: { token: string }) => item.token === "p:4").modules).toEqual([]);
});

it("/overview is recomputed only when the store version changes (cache)", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  let version = 1;
  const modules = new Map([["a.tsx", { code: "", tokens: new Set(["p:4"]) }]]);
  const call = caller(createInspectorApi(fakeCtx(generator), { modules, version: () => version }));

  expect((await call("/overview")).body.matched.some((m: { token: string }) => m.token === "p:4")).toBe(true);
  // Mutate the modules WITHOUT bumping the version → the cache serves the old result.
  modules.set("a.tsx", { code: "", tokens: new Set(["d:flex"]) });
  const cached = await call("/overview");
  expect(cached.body.matched.some((m: { token: string }) => m.token === "p:4")).toBe(true); // stale (cached)
  // Bump the version → recompute reflects the change.
  version = 2;
  const fresh = await call("/overview");
  expect(fresh.body.matched.some((m: { token: string }) => m.token === "d:flex")).toBe(true);
  expect(fresh.body.matched.some((m: { token: string }) => m.token === "p:4")).toBe(true);
});

it("keeps the newest inspector transform when extraction finishes out of order", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const oldExtraction = deferred<Set<string>>();
  const newExtraction = deferred<Set<string>>();
  (generator as any).applyExtractors = (code: string) => (code === "old" ? oldExtraction.promise : newExtraction.promise);
  const ctx = { ...fakeCtx(generator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  const inspector = await mountInspector(ctx);

  const oldTransform = inspector.transform("old", "/a.tsx");
  const newTransform = inspector.transform("new", "/a.tsx");
  newExtraction.resolve(new Set(["d:flex"]));
  await newTransform;
  oldExtraction.resolve(new Set(["p:4"]));
  await oldTransform;

  const module = await inspector.call(`/module?id=${encodeURIComponent("/a.tsx")}`);
  expect(module.body.code).toEqual("new");
  expect(module.body.matched.map((item: { token: string }) => item.token)).toEqual(["d:flex"]);
});

it("keeps repeated unfinished skip regions responsive during inspection", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = "// @teacss-skip-start\n".repeat(10_000);
  let extracted = "";
  (generator as any).applyExtractors = (input: string) => {
    extracted = input;
    return Promise.resolve(new Set(["p:4"]));
  };
  const ctx = { ...fakeCtx(generator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  const inspector = await mountInspector(ctx);

  const start = performance.now();
  await inspector.transform(code, "/a.tsx");

  // A guard against rescanning the 10k unfinished regions quadratically, which
  // costs seconds; the budget stays far above the linear cost so a loaded
  // 12-way suite cannot flake it. The test timeout only bounds a hang.
  expect(performance.now() - start < 3_000).toEqual(true);
  expect(extracted).toEqual(code);
}, 10_000);

it("does not restore an unlinked module after an in-flight extraction", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const extraction = deferred<Set<string>>();
  (generator as any).applyExtractors = () => extraction.promise;
  const ctx = { ...fakeCtx(generator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  const inspector = await mountInspector(ctx);

  const transform = inspector.transform("old", "/a.tsx");
  inspector.unlink("/a.tsx");
  extraction.resolve(new Set(["p:4"]));
  await transform;

  expect((await inspector.call("/")).body.modules).toEqual([]);
});

it("drops old modules and in-flight extractions when the TeaCSS context changes", async () => {
  const oldGenerator = await createGenerator({ presets: [presetStandard()] });
  const extraction = deferred<Set<string>>();
  const started = deferred<void>();
  (oldGenerator as any).applyExtractors = (code: string) => {
    if (code === "settled") return Promise.resolve(new Set(["p:4"]));
    started.resolve();
    return extraction.promise;
  };
  const oldContext = { ...fakeCtx(oldGenerator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  const inspector = await mountInspector(oldContext);

  await inspector.transform("settled", "/old.tsx");
  const pending = inspector.transform("pending", "/pending.tsx");
  await started.promise;

  const nextGenerator = await createGenerator({ presets: [presetStandard()] });
  const nextContext = { ...fakeCtx(nextGenerator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  (inspector.plugin.configResolved as any)({ plugins: [{ name: "teacss:api", api: { getContext: () => nextContext } }], logger: { warn() {} } });
  extraction.resolve(new Set(["d:flex"]));
  await pending;

  const remounted = await mountInspector(nextContext, inspector.plugin);
  expect((await remounted.call("/")).body.modules).toEqual([]);
});

it("aggregates tokens from query submodules under their source module", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  (generator as any).applyExtractors = (code: string) => Promise.resolve(new Set(code === "template" ? ["p:4"] : ["d:flex"]));
  const ctx = { ...fakeCtx(generator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  const inspector = await mountInspector(ctx);

  await inspector.transform("template", "/a.vue?vue&type=template");
  await inspector.transform("script", "/a.vue?vue&type=script");

  expect((await inspector.call("/")).body.modules).toEqual(["/a.vue"]);
  const overview = await inspector.call("/overview");
  expect(overview.body.matched.map((item: { token: string }) => item.token).sort()).toEqual(["d:flex", "p:4"]);
});

it("stores a single module part without copying its extracted tokens", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  let iterations = 0;
  class CountedTokens extends Set<string> {
    override *[Symbol.iterator](): SetIterator<string> {
      iterations++;
      yield* super[Symbol.iterator]();
    }
  }
  const tokens = new CountedTokens(["p:4"]);
  Object.defineProperty(generator, "applyExtractors", { value: () => Promise.resolve(tokens) });
  const ctx = { ...fakeCtx(generator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  const inspector = await mountInspector(ctx);

  await inspector.transform("template", "/a.tsx");

  expect(iterations).toEqual(0);
  expect((await inspector.call("/")).body.modules).toEqual(["/a.tsx"]);
});

it("keeps populated query submodules when another part becomes empty", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  (generator as any).applyExtractors = (code: string) => Promise.resolve(new Set(code === "template" ? ["p:4"] : []));
  const ctx = { ...fakeCtx(generator), filter: () => true, onInvalidate: () => () => {} } as TeacssPluginContext;
  const inspector = await mountInspector(ctx);

  await inspector.transform("template", "/a.vue?vue&type=template");
  await inspector.transform("empty", "/a.vue?vue&type=script");

  expect((await inspector.call("/")).body.modules).toEqual(["/a.vue"]);
  const overview = await inspector.call("/overview");
  expect(overview.body.matched.map((item: { token: string }) => item.token)).toEqual(["p:4"]);
});
