#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import { build as viteBuild } from "vite";
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { pluginTeacss as astroPlugin } from "../packages-integrations/astro/dist/index.js";
import { build as cliBuild } from "../packages-integrations/cli/dist/index.mjs";
import { pluginTeacss as postcssPlugin } from "../packages-integrations/postcss/dist/index.js";
import { pluginTeacss as rsbuildPlugin } from "../packages-integrations/rsbuild/dist/index.js";
import { pluginTeacss as vitePlugin } from "../packages-integrations/vite/dist/index.js";
import { presetStandard } from "../packages-presets/preset-standard/dist/index.js";
import { launchOptions } from "./lib/browser-launch.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, ".cache/font-browser-checks");
const manifest = JSON.parse(await readFile(join(root, "packages-presets/preset-standard/fonts/manifest.json"), "utf8"));
const expectedFonts = new Map(
  Object.entries(manifest.assets)
    .filter(([name]) => name.endsWith(".woff2"))
    .map(([name, asset]) => [asset.sha256, name]),
);
const config = { presets: [presetStandard()], content: { filesystem: [] } };
const body = '<main id="sample" style="font-family:var(--font-family-sans);font-size:24px">Hello 0123</main>';
const html = (stylesheet) => `<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="${stylesheet}"><title>Geist font delivery</title>${body}</html>`;
const hosts = ["vite", "astro", "rsbuild", "bun", "postcss", "cli"];
const dirs = new Map(hosts.map((host) => [host, join(output, host, "dist")]));
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

async function fixture(host) {
  const directory = join(output, host);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "package.json"), '{"type":"module"}\n');
  return directory;
}

const viteRoot = await fixture("vite");
await writeFile(join(viteRoot, "index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><script type="module" src="/main.js"></script>${body}</html>`);
await writeFile(join(viteRoot, "main.js"), 'import "virtual:teacss.css";');
await viteBuild({ root: viteRoot, base: "/vite/", configFile: false, logLevel: "silent", plugins: vitePlugin(config), build: { rollupOptions: { output: { assetFileNames: (asset) => (asset.names[0]?.endsWith(".woff2") ? "resources/[name]-[hash][extname]" : "styles/[name]-[hash][extname]") } } } });
console.log("font fixture: Vite built");

const astroRoot = await fixture("astro");
await symlink(join(root, "packages-integrations/astro/node_modules"), join(astroRoot, "node_modules"), "dir");
await mkdir(join(astroRoot, "src/pages"), { recursive: true });
await writeFile(join(astroRoot, "src/pages/index.astro"), `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Geist Astro</title></head><body>${body}</body></html>`);
const astroRequire = createRequire(new URL("../packages-integrations/astro/package.json", import.meta.url));
const { build: astroBuild } = await import(pathToFileURL(astroRequire.resolve("astro")).href);
await astroBuild({ root: astroRoot, base: "/astro/", configFile: false, integrations: [astroPlugin(config)], build: { inlineStylesheets: "never" }, logLevel: "silent" });
console.log("font fixture: Astro built");

const rsbuildRoot = await fixture("rsbuild");
await writeFile(join(rsbuildRoot, "main.js"), 'import "./index.css";');
await writeFile(join(rsbuildRoot, "index.css"), "@teacss;");
await writeFile(join(rsbuildRoot, "template.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><body>${body}</body></html>`);
const rsbuildRequire = createRequire(new URL("../packages-integrations/rsbuild/package.json", import.meta.url));
const { createRsbuild } = await import(pathToFileURL(rsbuildRequire.resolve("@rsbuild/core")).href);
const rsbuild = await createRsbuild({
  cwd: rsbuildRoot,
  rsbuildConfig: {
    mode: "production",
    source: { entry: { main: join(rsbuildRoot, "main.js") } },
    html: { template: join(rsbuildRoot, "template.html") },
    output: { distPath: { root: dirs.get("rsbuild") }, assetPrefix: "/rsbuild/", sourceMap: { css: true } },
    plugins: [rsbuildPlugin({ config, contents: [] })],
    logLevel: "silent",
  },
});
await rsbuild.build();
console.log("font fixture: Rsbuild built");

const bunRoot = await fixture("bun");
await writeFile(join(bunRoot, "main.ts"), 'import "virtual:teacss.css"; console.log("font fixture");');
const bunScript = `import {pluginTeacss} from ${JSON.stringify(join(root, "packages-integrations/bun/dist/index.js"))};\nimport {presetStandard} from ${JSON.stringify(join(root, "packages-presets/preset-standard/dist/index.js"))};\nconst result=await Bun.build({root:${JSON.stringify(bunRoot)},entrypoints:[${JSON.stringify(join(bunRoot, "main.ts"))}],outdir:${JSON.stringify(dirs.get("bun"))},publicPath:"/bun/",naming:{entry:"styles/[name]-[hash].[ext]"},sourcemap:"external",plugins:[pluginTeacss({presets:[presetStandard()],content:{filesystem:[]}})]});if(!result.success)throw new Error(String(result.logs));`;
const bunFile = join(bunRoot, "build.ts");
await writeFile(bunFile, bunScript);
const bunResult = spawnSync("bun", [bunFile], { cwd: root, encoding: "utf8", timeout: 60000 });
assert.equal(bunResult.status, 0, bunResult.stdout + bunResult.stderr);
const bunCss = (await readdir(join(dirs.get("bun"), "styles"))).find((name) => name.endsWith(".css"));
assert.ok(bunCss);
await writeFile(join(dirs.get("bun"), "index.html"), html(`./styles/${bunCss}`));
console.log("font fixture: Bun built");

const postcssRoot = await fixture("postcss");
const postcssRequire = createRequire(new URL("../packages-integrations/postcss/package.json", import.meta.url));
const { default: postcss } = await import(pathToFileURL(postcssRequire.resolve("postcss")).href);
const postcssOutput = join(dirs.get("postcss"), "nested/style.css");
const postcssResult = await postcss([postcssPlugin({ configOrPath: config })]).process("@teacss;", { from: join(postcssRoot, "input.css"), to: postcssOutput, map: { inline: false } });
await writeFile(postcssOutput, postcssResult.css);
await writeFile(`${postcssOutput}.map`, postcssResult.map.toString());
await writeFile(join(dirs.get("postcss"), "index.html"), html("./nested/style.css"));
console.log("font fixture: PostCSS built");

const cliRoot = await fixture("cli");
await writeFile(join(cliRoot, "index.css"), '@presets "standard"; @source "./source.html"; @teacss;');
await writeFile(join(cliRoot, "source.html"), body);
await cliBuild({ cwd: cliRoot, config: join(cliRoot, "index.css"), patterns: ["source.html"], outFile: "dist/nested/style.css" });
await writeFile(join(dirs.get("cli"), "index.html"), html("./nested/style.css"));
console.log("font fixture: CLI built");

const embedded = (await (await createGenerator(config)).generate(new Set())).css;
await mkdir(join(output, "embedded"), { recursive: true });
await writeFile(join(output, "embedded/index.html"), `<!doctype html><meta charset="utf-8"><style>${embedded}</style>${body}`);
dirs.set("embedded", join(output, "embedded"));

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const [, host, ...rest] = pathname.split("/");
    const directory = dirs.get(host);
    if (!directory) {
      response.writeHead(404).end();
      return;
    }
    const file = resolve(directory, rest.join("/") || (host === "rsbuild" ? "main.html" : "index.html"));
    if (!file.startsWith(`${directory}/`)) {
      response.writeHead(403).end();
      return;
    }
    const bytes = await readFile(file);
    response.setHeader("Content-Type", file.endsWith(".css") ? "text/css" : file.endsWith(".woff2") ? "font/woff2" : file.endsWith(".js") ? "text/javascript" : "text/html");
    response.end(bytes);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((accept) => server.listen(0, "127.0.0.1", accept));
const origin = `http://127.0.0.1:${server.address().port}`;
const report = { passed: false, hosts, engines: [] };
try {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch(launchOptions(engine, { headless: true }));
    const result = { name: engine.name(), version: browser.version(), hosts: [] };
    report.engines.push(result);
    try {
      for (const host of [...hosts, "embedded"]) {
        const page = await browser.newPage();
        const responses = [];
        const failures = [];
        const pending = [];
        page.on("requestfailed", (request) => failures.push(`${request.url()}: ${request.failure()?.errorText}`));
        page.on("pageerror", (error) => failures.push(error.message));
        page.on("response", (response) => {
          if (response.status() >= 400) failures.push(`${response.status()}: ${response.url()}`);
          if (!response.url().includes(".woff2")) return;
          pending.push(response.body().then((bytes) => responses.push({ url: response.url(), status: response.status(), font: expectedFonts.get(createHash("sha256").update(bytes).digest("hex")) })));
        });
        const navigation = await page.goto(`${origin}/${host}/`, { waitUntil: "networkidle" });
        assert.equal(navigation.status(), 200, `${engine.name()} ${host}: fixture page`);
        await page.evaluate(() => document.fonts.ready);
        await Promise.all(pending);
        if (host !== "embedded")
          assert.deepEqual(
            responses.map((response) => response.font),
            ["geist-sans-latin.woff2"],
            `${engine.name()} ${host}: initial Latin text must request only Sans Latin`,
          );
        const loaded = [];
        for (const [family, text] of [
          ["Geist Sans", "Ā"],
          ["Geist Mono", "Hello"],
          ["Geist Mono", "Ā"],
        ]) {
          loaded.push(
            await page.evaluate(
              async ({ family, text }) => {
                const faces = await document.fonts.load(`24px "${family}"`, text);
                return { family, text, count: faces.length, loaded: faces.every((face) => face.status === "loaded") };
              },
              { family, text },
            ),
          );
        }
        await Promise.all(pending);
        assert.ok(
          loaded.every((item) => item.count > 0 && item.loaded),
          `${engine.name()} ${host}: FontFaceSet did not load requested faces`,
        );
        if (host !== "embedded") assert.deepEqual(responses.map((response) => response.font).sort(), [...expectedFonts.values()].sort(), `${engine.name()} ${host}: missing or duplicate subset requests`);
        assert.deepEqual(failures, [], `${engine.name()} ${host}: request or page errors`);
        result.hosts.push({ host, requests: responses, loaded });
        await page.close();
        console.log(`font browser: ${engine.name()} ${host} passed`);
      }
    } finally {
      await browser.close();
    }
  }
  report.passed = true;
} finally {
  await new Promise((accept) => server.close(accept));
  await writeFile(join(output, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
}
console.log(`font delivery: all three browsers passed six hosts and embedded Core; report ${join(output, "report.json")}`);
