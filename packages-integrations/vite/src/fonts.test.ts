import { expect, test } from "bun:test";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { build, createServer, type InlineConfig } from "vite";
import { getResetCSS } from "../../../packages-presets/preset-standard/src/preflights/reset";
import { pluginTeacss } from "./index";

for (const base of ["/product/", "./"])
  test(`Vite emits native font assets with ${base} and custom output names`, async () => {
    await mkdir(join(import.meta.dir, ".tmp"), { recursive: true });
    const root = await mkdtemp(join(import.meta.dir, ".tmp/fonts-"));
    try {
      await writeFile(join(root, "index.html"), '<script type="module" src="/main.js"></script>');
      await writeFile(join(root, "main.js"), 'import "virtual:teacss.css";');
      const result = await build({
        root,
        base,
        configFile: false,
        logLevel: "silent",
        plugins: pluginTeacss({ presets: [presetStandard()], content: { filesystem: [] } }),
        build: { write: true, rollupOptions: { output: { assetFileNames: (asset) => (asset.names[0]?.endsWith(".woff2") ? "resources/fonts/[name]-[hash][extname]" : String(asset.source).includes("@font-face") ? "final/nested/[name]-[hash][extname]" : "styles/[name]-[hash][extname]") } } },
      });
      if (Array.isArray(result) || !("output" in result)) throw new Error("Expected a single Vite output");
      expect(result.output.filter((item) => item.type === "asset" && item.fileName.endsWith(".css"))).toHaveLength(1);
      const css = result.output.find((item) => item.type === "asset" && item.fileName.endsWith(".css"))!;
      expect(await readFile(join(root, "dist/index.html"), "utf8")).toContain(css.fileName);
      const text = await readFile(join(root, "dist", css.fileName), "utf8");
      expect(text).not.toContain("data:font/woff2");
      const urls = [...text.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map((match) => match[1]);
      expect(urls).toHaveLength(4);
      for (const url of urls) {
        const file = base === "./" ? resolve(root, "dist", dirname(css.fileName), url) : join(root, "dist", url.slice(base.length));
        expect((await readFile(file)).toString("ascii", 0, 4)).toBe("wOF2");
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

async function buildWithImage(config: InlineConfig) {
  await mkdir(join(import.meta.dir, ".tmp"), { recursive: true });
  const root = await mkdtemp(join(import.meta.dir, ".tmp/image-fonts-"));
  try {
    await writeFile(join(root, "index.html"), '<script type="module" src="/main.js"></script>');
    await writeFile(join(root, "main.js"), 'import "virtual:teacss.css";\nimport "./style.css";');
    await writeFile(join(root, "style.css"), ".hero { background: url(./image.png); }");
    await writeFile(join(root, "image.png"), "image");
    const result = await build({ ...config, root, configFile: false, logLevel: "silent", plugins: pluginTeacss({ presets: [presetStandard()], content: { filesystem: [] } }), build: { ...config.build, write: false, assetsInlineLimit: 0 } });
    if (Array.isArray(result) || !("output" in result)) throw new Error("Expected a single Vite output");
    const css = result.output.find((item) => item.type === "asset" && item.fileName.endsWith(".css"));
    const fileNames = result.output.map((item) => item.fileName);
    return { css: css && "source" in css ? String(css.source) : "", image: fileNames.find((file) => file.endsWith(".png")) ?? "", fonts: fileNames.filter((file) => file.endsWith(".woff2")) };
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const cdn = (file: string, host: { hostId: string; hostType: string; ssr: boolean; type: string }) => `https://cdn.example/${host.hostType}/${host.hostId}/${host.type}/${host.ssr}/${file}`;

test.each([
  ["a URL", { base: "/" }, cdn],
  ["a URL in an SSR build", { base: "/", build: { ssr: "main.js", ssrEmitAssets: true } }, cdn],
  ["a URL that needs encoding", { base: "/" }, (file: string) => `https://cdn.example/my assets/${file}`],
  ["{ relative: true }", { base: "/" }, () => ({ relative: true })],
  ["{ relative: true } in an SSR build", { base: "/", build: { ssr: "main.js", ssrEmitAssets: true } }, () => ({ relative: true })],
  ["{ relative: false }", { base: "./" }, () => ({ relative: false })],
  ["undefined", { base: "/sub/" }, () => undefined],
] as const)("Vite links fonts in built CSS as it links the stylesheet's image when renderBuiltUrl returns %s", async (_, config, renderBuiltUrl) => {
  const { css, image, fonts } = await buildWithImage({ ...config, experimental: { renderBuiltUrl } });
  const imageUrl = css.match(/url\(\s*["']?([^"')\s]*image-[^"')\s]*)/)?.[1] ?? "";
  const fontUrls = new Set(Array.from(css.matchAll(/url\("([^"]+\.woff2)"\)/g), (match) => match[1]));
  expect(fonts).toHaveLength(4);
  expect([...fontUrls].sort()).toEqual(fonts.map((font) => imageUrl.replace(basename(image), basename(font))).sort());
});

test("Vite rejects a renderBuiltUrl runtime for a font in built CSS, as it does for any asset CSS references", async () => {
  const renderBuiltUrl = (file: string) => (file.endsWith(".woff2") ? { runtime: "fontUrl()" } : undefined);
  await expect(buildWithImage({ experimental: { renderBuiltUrl } })).rejects.toThrow(/\{ runtime: "fontUrl\(\)" \} is not supported for assets in css files: assets\/teacss-[a-f0-9]{64}-/);
});

test("Vite dev serves digest-addressed font URLs under the configured base", async () => {
  const server = await createServer({ configFile: false, base: "/product/", logLevel: "silent", plugins: pluginTeacss({ presets: [presetStandard()], content: { filesystem: [] } }), server: { port: 0 } });
  try {
    await server.listen();
    const output = await server.transformRequest("virtual:teacss.css");
    const urls = [...new Set(output!.code.match(/\/product\/__teacss_fonts\/teacss-[a-f0-9]+\.woff2/g))];
    expect(urls).toHaveLength(4);
    for (const url of urls) {
      const response = await fetch(new URL(url, server.resolvedUrls!.local[0]));
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("font/woff2");
      expect(Buffer.from(await response.arrayBuffer()).toString("ascii", 0, 4)).toBe("wOF2");
    }
  } finally {
    await server.close();
  }
});

test("Vite delivers apply-demanded fonts in authored CSS without a virtual entry", async () => {
  await mkdir(join(import.meta.dir, ".tmp"), { recursive: true });
  const root = await mkdtemp(join(import.meta.dir, ".tmp/apply-fonts-"));
  const standard = presetStandard();
  const preset = { ...standard, preflights: standard.preflights?.filter((preflight) => preflight.getCSS !== getResetCSS) };
  const config = { presets: [preset], content: { filesystem: [] } };
  try {
    await writeFile(join(root, "index.html"), '<script type="module" src="/main.js"></script>');
    await writeFile(join(root, "main.js"), 'import "./style.css";');
    await writeFile(join(root, "style.css"), ".authored { @apply font-family:mono; }");
    const result = await build({ root, configFile: false, logLevel: "silent", plugins: pluginTeacss(config), build: { write: false } });
    if (Array.isArray(result) || !("output" in result)) throw new Error("Expected a single Vite output");
    const css = result.output.find((item) => item.type === "asset" && item.fileName.endsWith(".css"));
    expect(css && "source" in css ? String(css.source) : "").not.toContain("data:font/woff2");
    expect(result.output.filter((item) => item.fileName.endsWith(".woff2"))).toHaveLength(2);
    const server = await createServer({ root, configFile: false, base: "/authored/", logLevel: "silent", plugins: pluginTeacss(config), server: { port: 0 } });
    try {
      await server.listen();
      const output = await server.transformRequest("/style.css");
      const urls = [...new Set(output!.code.match(/\/authored\/__teacss_fonts\/teacss-[a-f0-9]+\.woff2/g))];
      expect(urls).toHaveLength(2);
      for (const url of urls) expect((await fetch(new URL(url, server.resolvedUrls!.local[0]))).status).toBe(200);
    } finally {
      await server.close();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
