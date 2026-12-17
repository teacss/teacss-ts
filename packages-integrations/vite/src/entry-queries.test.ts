import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { build, createServer, type InlineConfig, type Rollup } from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function fixture(files: Record<string, string>) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "entry-queries-"));
  roots.push(root);
  for (const [file, content] of Object.entries({ "index.html": '<script type="module" src="/main.tsx"></script>', ...files })) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  return root;
}

async function outputs(root: string, config: InlineConfig = {}) {
  const result = await build({ root, configFile: false, logLevel: "silent", plugins: pluginTeacss({ presets: [presetStandard()] }), ...config, build: { write: false, minify: false, ...config.build } });
  return (Array.isArray(result) ? result : [result]).flatMap((output) => (output as Rollup.RolldownOutput).output);
}

const textOf = (file: Rollup.OutputChunk | Rollup.OutputAsset) => (file.type === "chunk" ? file.code : typeof file.source === "string" ? file.source : new TextDecoder().decode(file.source));
const chunksOf = (files: (Rollup.OutputChunk | Rollup.OutputAsset)[]) => files.filter((file): file is Rollup.OutputChunk => file.type === "chunk");

for (const query of ["inline", "raw"]) {
  it(`a build puts the generated CSS into the JavaScript string of the entry imported with ?${query}, and links its fonts as assets`, async () => {
    const root = fixture({ "main.tsx": `import css from "virtual:teacss.css?${query}";\nconsole.log(css);\ndocument.body.className = "p:4";\n` });
    const files = await outputs(root);
    const [chunk] = chunksOf(files);
    expect(chunk.code).not.toContain("teacss-placeholder");
    expect(chunk.code).toContain(".p\\\\:4");
    expect(chunk.code).not.toContain("data:font/woff2;teacss=");
    const fonts = [...chunk.code.matchAll(/\/(assets\/teacss-[^"'\\)\s]+\.woff2)/g)].map((match) => match[1]);
    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) {
      expect(files.some((file) => file.fileName === font)).toBe(true);
      expect(chunk.viteMetadata?.importedAssets.has(font)).toBe(true);
    }
  });
}

it("a build turns the entry imported with ?url into a stylesheet with the generated CSS, and the chunk names that file", async () => {
  const root = fixture({ "main.tsx": 'import href from "virtual:teacss.css?url";\nconsole.log(href);\ndocument.body.className = "p:4";\n' });
  const files = await outputs(root);
  const stylesheets = files.filter((file) => file.fileName.endsWith(".css"));
  expect(stylesheets).toHaveLength(1);
  const [stylesheet] = stylesheets;
  expect(textOf(stylesheet)).toContain(".p\\:4");
  expect(textOf(stylesheet)).not.toContain("teacss-placeholder");
  const [chunk] = chunksOf(files);
  expect(chunk.code).toContain(`"/${stylesheet.fileName}"`);
  expect(chunk.viteMetadata?.importedAssets.has(stylesheet.fileName)).toBe(true);
  const fonts = [...textOf(stylesheet).matchAll(/(assets\/teacss-[^"'\\)\s]+\.woff2)/g)].map((match) => match[1]);
  expect(fonts.length).toBeGreaterThan(0);
  for (const font of fonts) expect(chunk.viteMetadata?.importedAssets.has(font)).toBe(true);
});

it("an iife library build with cssCodeSplit puts the generated CSS into the chunk with its fonts embedded", async () => {
  const root = fixture({ "main.tsx": 'import "virtual:teacss.css";\nexport const used = "p:4";\n' });
  const files = await outputs(root, { build: { cssCodeSplit: true, lib: { entry: join(root, "main.tsx"), formats: ["iife"], name: "styles" } } });
  const [chunk] = chunksOf(files);
  expect(chunk.code).not.toContain("teacss-placeholder");
  expect(chunk.code).toContain(".p\\\\:4");
  expect(chunk.code).toContain("data:font/woff2;teacss=");
});

it("dev serves the entry imported with ?url as its URL and with ?raw or ?inline as the current CSS", async () => {
  const root = fixture({ "main.tsx": 'export const used = "p:4";\n' });
  const server = await createServer({ root, configFile: false, logLevel: "silent", server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true }, plugins: pluginTeacss({ presets: [presetStandard()] }) });
  try {
    await server.transformRequest("/main.tsx");
    for (const query of ["url", "raw", "inline"]) expect((await server.environments.client.pluginContainer.resolveId(`virtual:teacss.css?${query}`))?.id).toBe(`\0/__tea.css?${query}`);
    expect((await server.transformRequest("\0/__tea.css?url"))?.code).toContain('export default "/__tea.css"');
    for (const query of ["raw", "inline"]) {
      const code = (await server.transformRequest(`\0/__tea.css?${query}`))?.code ?? "";
      expect(code).toMatch(/^export default "/);
      expect(code).toContain(".p\\\\:4");
    }
  } finally {
    await server.close();
  }
});

it("dev serves CSS at the URL a ?url import exports, and that CSS and ?raw follow new tokens", async () => {
  const root = fixture({ "main.tsx": 'export const used = "p:4";\n' });
  const server = await createServer({ root, configFile: false, logLevel: "silent", server: { port: 0, host: "127.0.0.1" }, optimizeDeps: { noDiscovery: true }, plugins: pluginTeacss({ presets: [presetStandard()] }) });
  try {
    await server.listen();
    const address = server.httpServer?.address();
    const origin = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}`;
    await server.transformRequest("/main.tsx");
    const href = /export default "([^"]+)"/.exec((await server.transformRequest("\0/__tea.css?url"))?.code ?? "")?.[1];
    expect(href).toBe("/__tea.css");
    const stylesheet = async () => {
      const response = await fetch(`${origin}${href}`, { headers: { accept: "text/css" } });
      return { type: response.headers.get("content-type"), css: await response.text() };
    };
    const before = await stylesheet();
    expect(before.type).toContain("text/css");
    expect(before.css).toContain(".p\\:4");
    expect(before.css).not.toContain("createHotContext");
    expect((await server.transformRequest("\0/__tea.css?raw"))?.code).not.toContain(".p\\\\:9");

    writeFileSync(join(root, "taught.tsx"), 'export const taught = "p:9";\n');
    await server.transformRequest("/taught.tsx");
    let after = before;
    for (const deadline = Date.now() + 3000; Date.now() < deadline && !after.css.includes(".p\\:9"); await new Promise((resolve) => setTimeout(resolve, 50))) after = await stylesheet();
    expect(after.css).toContain(".p\\:9");
    expect((await server.transformRequest("\0/__tea.css?raw"))?.code).toContain(".p\\\\:9");
  } finally {
    await server.close();
  }
}, 20_000);
