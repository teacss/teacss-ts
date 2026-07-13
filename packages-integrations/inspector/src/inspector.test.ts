import { expect, it } from "bun:test";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createGenerator, type TeacssPluginContext } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { allTokens, categoryOf, generateDTO } from "./analyzer";
import { createInspectorApi, pluginInspector } from "./index";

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
