import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

async function buildApplication(options) {
  const [{ build }, { createViteConfig }] = await Promise.all([import("vite"), import("./vite-config.mjs")]);
  await build(await createViteConfig(options));
}

async function collectMetrics(outDir, options) {
  const { collectOutputMetrics } = await import("./output-metrics.mjs");
  return await collectOutputMetrics(outDir, options);
}

export async function runBuildOnce(options, dependencies = {}) {
  const runBuild = dependencies.buildApplication ?? buildApplication;
  const analyzeOutput = dependencies.collectMetrics ?? collectMetrics;
  const cpuStart = process.cpuUsage();
  const wallStart = performance.now();

  await runBuild(options);

  const wallMs = performance.now() - wallStart;
  const cpu = process.cpuUsage(cpuStart);
  const resource = process.resourceUsage();
  const output = await analyzeOutput(options.outDir, {
    includeClassSelectors: options.includeSelectors ?? false,
    includeCssSources: options.includeCssSources ?? false,
  });

  return {
    memory: { maxRssKiB: resource.maxRSS },
    mode: options.mode,
    output,
    side: options.side,
    timing: {
      systemCpuMs: cpu.system / 1_000,
      userCpuMs: cpu.user / 1_000,
      wallMs,
    },
  };
}

function required(values, name) {
  const value = values[name];
  if (!value) throw new TypeError(`--${name.replaceAll("_", "-")} is required`);
  return value;
}

async function main() {
  const { values } = parseArgs({
    options: {
      mode: { type: "string" },
      "include-css-sources": { type: "boolean" },
      "include-selectors": { type: "boolean" },
      "out-dir": { type: "string" },
      root: { type: "string" },
      side: { type: "string" },
    },
    strict: true,
  });
  const result = await runBuildOnce({
    includeCssSources: values["include-css-sources"] ?? false,
    includeSelectors: values["include-selectors"] ?? false,
    mode: required(values, "mode"),
    outDir: required(values, "out-dir"),
    root: required(values, "root"),
    side: required(values, "side"),
  });
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
