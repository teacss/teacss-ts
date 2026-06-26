import { expect, it } from "bun:test";
import { createGenerator, type TeacssPluginContext } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { allTokens, categoryOf, generateDTO } from "./analyzer";
import teacssInspector, { createInspectorApi } from "./index";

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

it("teacssInspector is a serve-only Vite plugin", () => {
  const plugin = teacssInspector();
  expect(plugin.name).toBe("teacss:inspector");
  expect(plugin.apply).toBe("serve");
});

it("createInspectorApi routes /, /overview, /repl and 404s missing modules", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const moduleTokens = new Map([["a.tsx", new Set(["p:4"])]]);
  const ctx = {
    ready: Promise.resolve(),
    generator,
    modules: new Map([["a.tsx", '<div class="p:4" />']]),
    tokens: new Set(["p:4"]),
    root: "/proj",
    getConfigFileList: () => [],
  } as unknown as TeacssPluginContext;

  const handler = createInspectorApi(ctx, moduleTokens);
  const call = async (url: string) => {
    let body = "";
    const res = {
      statusCode: 200,
      setHeader() {},
      end(s: string) {
        body = s;
      },
    } as unknown as Parameters<typeof handler>[1];
    let nexted = false;
    await handler({ url } as Parameters<typeof handler>[0], res, () => {
      nexted = true;
    });
    return { status: (res as { statusCode: number }).statusCode, body: body ? JSON.parse(body) : undefined, nexted };
  };

  const root = await call("/");
  expect(root.body.version).toBeTruthy();
  expect(root.body.modules).toEqual(["a.tsx"]);
  expect(root.body.config.presets.length).toBeGreaterThan(0);

  const overview = await call("/overview");
  expect(overview.body.matched.some((m: { token: string }) => m.token === "p:4")).toBe(true);
  expect(typeof overview.body.gzipSize).toBe("number");

  const repl = await call("/repl?token=flex");
  expect(repl.body.matched[0].token).toBe("flex");

  const module = await call("/module?id=a.tsx");
  expect(module.body.code).toContain("p:4");

  const missing = await call("/module?id=nope.tsx");
  expect(missing.status).toBe(404);

  const unknown = await call("/nope");
  expect(unknown.nexted).toBe(true);
});
