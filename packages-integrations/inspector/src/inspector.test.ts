import { expect, it } from "bun:test";
import { EventEmitter } from "node:events";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createGenerator, type TeacssPluginContext } from "@teacss/core";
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

it("categoryOf groups by property prefix / keyword stem", () => {
  expect(categoryOf("bg-color:red-500")).toBe("bg-color");
  expect(categoryOf("p:4@hover")).toBe("p");
  expect(categoryOf("flex")).toBe("flex");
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
  return async (url: string, headers: Record<string, string> = {}) => {
    let body = "";
    const res = {
      statusCode: 200,
      setHeader() {},
      end(s: string) {
        body = s;
      },
    } as unknown as ServerResponse;
    let nexted = false;
    await handler({ url, headers } as unknown as IncomingMessage, res, () => {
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

it("createInspectorApi routes /, /overview, /repl, /module; 404 + host/size guards", async () => {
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

  // Dev-only hardening: non-loopback Host rejected; oversized REPL input rejected.
  expect((await call("/", { host: "evil.com" })).status).toBe(403);
  expect((await call("/", { host: "localhost:5173" })).status).toBe(200);
  expect((await call("/", { host: "[::1]:5173" })).status).toBe(200);
  expect((await call(`/repl?token=${"x".repeat(50_001)}`)).status).toBe(413);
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
  expect(fresh.body.matched.some((m: { token: string }) => m.token === "p:4")).toBe(false);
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

  expect(performance.now() - start < 1_000).toEqual(true);
  expect(extracted).toEqual(code);
}, 1_000);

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
