#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import { build as viteBuild } from "vite";
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { build as cliBuild } from "../packages-integrations/cli/dist/index.mjs";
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
const hosts = ["vite", "cli"];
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
    const file = resolve(directory, rest.join("/") || "index.html");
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
