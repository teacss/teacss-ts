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

function observePresetTransformWrites() {
  const descriptor = Object.getOwnPropertyDescriptor(Error, "prepareStackTrace");
  let current = Error.prepareStackTrace;
  let transformHookWrites = 0;
  Object.defineProperty(Error, "prepareStackTrace", {
    configurable: true,
    get: () => current,
    set(value) {
      transformHookWrites++;
      current = value;
    },
  });
  return {
    result() {
      return {
        mechanism: "error-prepare-stack-trace-write-observer",
        scope: "timed-vite-build",
        setupAndTeardown: "outside-build-timing",
        transformHookWrites,
      };
    },
    restore() {
      if (descriptor) Object.defineProperty(Error, "prepareStackTrace", descriptor);
      else Reflect.deleteProperty(Error, "prepareStackTrace");
    },
  };
}

export async function runBuildOnce(options, dependencies = {}) {
  const runBuild = dependencies.buildApplication ?? buildApplication;
  const analyzeOutput = dependencies.collectMetrics ?? collectMetrics;
  const presetTransformObserver = options.observePresetTransforms ? observePresetTransformWrites() : undefined;
  const cpuStart = process.cpuUsage();
  const wallStart = performance.now();
  let cpu;
  let resource;
  let wallMs;
  try {
    await runBuild(options);
    wallMs = performance.now() - wallStart;
    cpu = process.cpuUsage(cpuStart);
    resource = process.resourceUsage();
  } finally {
    presetTransformObserver?.restore();
  }
  const output = await analyzeOutput(options.outDir, {
    includeClassSelectors: options.includeSelectors ?? false,
    includeCssSources: options.includeCssSources ?? false,
  });

  return {
    ...(options.index === undefined ? {} : { index: options.index }),
    memory: { maxRssKiB: resource.maxRSS },
    mode: options.mode,
    output,
    ...(presetTransformObserver ? { presetTransformTelemetry: presetTransformObserver.result() } : {}),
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

function optionalIndex(value) {
  if (value === undefined) return undefined;
  const index = Number(value);
  if (!Number.isSafeInteger(index) || index < 0) throw new TypeError(`--index must be a non-negative integer; received ${value}`);
  return index;
}

async function main() {
  const { values } = parseArgs({
    options: {
      index: { type: "string" },
      mode: { type: "string" },
      "include-css-sources": { type: "boolean" },
      "include-selectors": { type: "boolean" },
      "observe-preset-transforms": { type: "boolean" },
      "out-dir": { type: "string" },
      root: { type: "string" },
      side: { type: "string" },
    },
    strict: true,
  });
  const result = await runBuildOnce({
    includeCssSources: values["include-css-sources"] ?? false,
    includeSelectors: values["include-selectors"] ?? false,
    index: optionalIndex(values.index),
    mode: required(values, "mode"),
    observePresetTransforms: values["observe-preset-transforms"] ?? false,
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
