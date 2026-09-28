#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, ".cache", "browser-checks");

export function assertBrowserReport(report, label) {
  if (!report || !Number.isInteger(report.count) || report.count <= 0 || !Array.isArray(report.results) || report.results.length !== report.count) {
    throw new Error(`${label}: missing or incomplete browser assertions`);
  }
  const failures = report.results.filter((result) => result.passed !== true);
  if (report.passed !== true || failures.length) throw new Error(`${label}: ${JSON.stringify(failures)}`);
}

async function run() {
  const server = spawn("bun", ["packages-presets/preset-standard/tests/theme-browser.ts"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
  const lines = createInterface({ input: server.stdout });
  let stderr = "";
  server.stderr.on("data", (chunk) => {
    stderr += chunk;
  });
  const report = { passed: false, engines: [] };
  let context = "theme fixture startup";
  try {
    const fixture = await new Promise((accept, reject) => {
      const timer = setTimeout(() => reject(new Error(`Theme fixture did not start within 45s: ${stderr}`)), 45_000);
      const finish = (error, value) => {
        clearTimeout(timer);
        error ? reject(error) : accept(value);
      };
      server.once("error", (error) => finish(error));
      server.once("exit", (code) => finish(new Error(`Theme fixture exited ${code}: ${stderr}`)));
      lines.on("line", (line) => {
        if (!line.startsWith('{"teacssBrowserFixture":')) return;
        try {
          const value = JSON.parse(line);
          if (value.teacssBrowserFixture !== "theme" || !value.routes?.length) throw new Error("Invalid theme fixture manifest");
          finish(undefined, value);
        } catch (error) {
          finish(error);
        }
      });
    });

    for (const engine of [chromium, firefox, webkit]) {
      context = `${engine.name()} launch`;
      const browser = await engine.launch({ headless: true });
      const result = { name: engine.name(), version: browser.version(), routes: [], assertions: 0 };
      report.engines.push(result);
      try {
        const page = await browser.newPage({ viewport: { width: 767, height: 900 } });
        const pageErrors = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        for (const route of fixture.routes) {
          context = `${engine.name()} ${route}`;
          await page.setViewportSize({ width: 767, height: 900 });
          const response = await page.goto(new URL(route, fixture.url).href);
          if (!response?.ok()) throw new Error(`${engine.name()} ${route}: HTTP ${response?.status()}`);
          await page.waitForFunction(() => !!window.regionResult, undefined, { timeout: 10_000 });
          let assertions = await page.evaluate(() => window.regionResult);
          assertBrowserReport(assertions, `${engine.name()} ${route}`);
          if (route.startsWith("/scaling-")) {
            // Both the standard 768px and customized 900px breakpoint, then restoration.
            for (const width of [767, 768, 899, 900, 767]) {
              context = `${engine.name()} ${route} at ${width}px`;
              await page.setViewportSize({ width, height: 900 });
              assertions = await page.evaluate(async () => {
                await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
                return window.checkScalingViewport();
              });
              assertBrowserReport(assertions, `${engine.name()} ${route} at ${width}px`);
            }
          }
          if (pageErrors.length) throw new Error(`${engine.name()} ${route}: ${pageErrors.join("; ")}`);
          result.routes.push({ route, assertions: assertions.count });
          result.assertions += assertions.count;
        }
        console.log(`${result.name} ${result.version}: ${result.routes.length} routes, ${result.assertions} assertions passed`);
      } finally {
        await browser.close();
      }
    }
    report.passed = true;
  } catch (error) {
    report.failure = { context, message: error instanceof Error ? error.message : String(error) };
    throw error;
  } finally {
    lines.close();
    server.kill();
    mkdirSync(output, { recursive: true });
    writeFileSync(join(output, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await run();
}
