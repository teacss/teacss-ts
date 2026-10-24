#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// consola prefixes the level ("[warn] ") outside a TTY.
export const FALLBACK_LINE = /^(?:\[\w+\] )?\[teacss\] engine: falling back to the TypeScript engine \(.*$/m;
export const EXAMPLES = Object.freeze({
  "react-vite": "dist",
  "react-rsbuild": "dist",
  "astro-basic": "dist",
  "bun-build": "dist",
  "cli-standalone": "dist",
  // Next 16 writes hashed CSS under .next/static/chunks/.
  "react-next": ".next/static",
  "react-tailwind": "dist",
  "astro-tailwind": "dist",
});

// `[teacss] engine stats: rust=N ts=N fallbacks: reason=N ...`, printed by each process at exit.
const STATS_LINE = /\[teacss\] engine stats: rust=(\d+) ts=(\d+) fallbacks: ?(.*)$/gm;

/** Sums the engine stats lines of every process a build ran. */
export function parseEngineStats(output) {
  const stats = { rust: 0, ts: 0, fallbacks: {} };
  for (const [, rust, ts, fallbacks] of output.matchAll(STATS_LINE)) {
    stats.rust += Number(rust);
    stats.ts += Number(ts);
    for (const pair of fallbacks.split(/[,\s]+/).filter(Boolean)) {
      const [reason, count] = pair.split("=");
      stats.fallbacks[reason] = (stats.fallbacks[reason] ?? 0) + Number(count);
    }
  }
  return stats;
}

// Runs inside the example directory: `bun run --filter` prefixes child output, which would hide fallback lines.
// The "default" lane leaves TEACSS_ENGINE unset, so the installed engine's defaultMode decides.
export function defaultBuild(name, engine, root) {
  const env = { ...process.env, CI: "true", TEACSS_ENGINE_STATS: "1" };
  if (engine === "default") delete env.TEACSS_ENGINE;
  else env.TEACSS_ENGINE = engine;
  const result = spawnSync("bun", ["run", "build"], { cwd: join(root, "examples", name), encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env });
  return { status: result.status ?? 1, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

export function listCss(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".css")) files.push(relative(dir, path));
    }
  };
  walk(dir);
  return files.sort();
}

export function compareCss(tsDir, rustDir) {
  const ts = listCss(tsDir);
  const rust = listCss(rustDir);
  const differences = [];
  if (ts.join("\n") !== rust.join("\n")) differences.push(`file sets differ: ts=[${ts}] rust=[${rust}]`);
  else for (const file of ts) if (Buffer.compare(readFileSync(join(tsDir, file)), readFileSync(join(rustDir, file))) !== 0) differences.push(file);
  return { cssFiles: ts.length, identical: differences.length === 0, differences };
}

/** Builds each example once per engine lane and compares every non-ts lane's CSS with the ts lane's. */
export function runEquivalence({ root, examples, engines = ["ts", "rust"], cacheDir = join(root, ".cache/engine-equivalence"), build = defaultBuild, outputs = EXAMPLES }) {
  if (engines[0] !== "ts" || engines.length < 2) throw new Error("engine lanes must start with ts, the reference, and include another lane to compare");
  const report = { examples: [] };
  for (const name of examples) {
    if (!(name in outputs)) throw new Error(`unknown example ${name}`);
    const outputDir = join(root, "examples", name, outputs[name]);
    const entry = { name, cssFiles: 0, identical: true, fallback: false, stats: {} };
    const copies = {};
    for (const engine of engines) {
      rmSync(outputDir, { recursive: true, force: true });
      const started = performance.now();
      const result = build(name, engine, root);
      entry[`${engine}Ms`] = Math.round(performance.now() - started);
      if (result.status !== 0) throw new Error(`${name} failed to build with TEACSS_ENGINE=${engine}\n${result.stderr}`);
      // consola writes info-level notices to stdout, so both streams are checked.
      const output = `${result.stderr}\n${result.stdout}`;
      entry.stats[engine] = parseEngineStats(output);
      const fallback = output.match(FALLBACK_LINE);
      if (engine !== "ts" && fallback) {
        entry.fallback = true;
        console.error(`✖ ${name} (${engine}): ${fallback[0]}`);
      }
      const copy = join(cacheDir, name, engine);
      rmSync(copy, { recursive: true, force: true });
      mkdirSync(copy, { recursive: true });
      if (existsSync(outputDir)) cpSync(outputDir, copy, { recursive: true });
      copies[engine] = copy;
    }
    for (const engine of engines.slice(1)) {
      const compared = compareCss(copies.ts, copies[engine]);
      entry.cssFiles = compared.cssFiles;
      if (compared.identical) continue;
      entry.identical = false;
      console.error(`✖ ${name}: ${engine} css differs from ts\n  ${compared.differences.join("\n  ")}`);
    }
    report.examples.push(entry);
  }
  return report;
}

const LANES = new Set(["ts", "rust", "auto", "default"]);

export function parseArgs(argv) {
  const options = { examples: Object.keys(EXAMPLES), engines: ["ts", "rust"], requireRust: [], report: undefined };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--examples") options.examples = (argv[++i] ?? "").split(",").filter(Boolean);
    else if (argv[i] === "--engines") options.engines = (argv[++i] ?? "").split(",").filter(Boolean);
    // Lanes that must run Rust in every example that runs TeaCSS, e.g. "default" once defaultMode is auto.
    else if (argv[i] === "--require-rust") options.requireRust = (argv[++i] ?? "").split(",").filter(Boolean);
    else if (argv[i] === "--report") options.report = argv[++i];
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  for (const lane of [...options.engines, ...options.requireRust]) if (!LANES.has(lane)) throw new Error(`unknown engine lane ${lane} (expected ts, rust, auto or default)`);
  return options;
}

/** Examples where a required lane ran TeaCSS without ever creating a Rust generator. */
export function missingRust(report, lanes) {
  return report.examples.flatMap((e) => lanes.filter((lane) => e.stats[lane] && e.stats.ts.ts > 0 && e.stats[lane].rust === 0).map((lane) => `${e.name} (${lane})`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.cwd();
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`✖ ${error.message}`);
    process.exit(1);
  }
  const reportPath = options.report ?? join(root, ".cache/engine-equivalence/report.json");
  const report = runEquivalence({ root, examples: options.examples, engines: options.engines });
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  for (const e of report.examples) {
    const lanes = options.engines.map((engine) => {
      const { rust, ts, fallbacks } = e.stats[engine];
      const reasons = Object.entries(fallbacks)
        .map(([reason, count]) => `${reason}=${count}`)
        .join(" ");
      return `${engine} ${e[`${engine}Ms`]}ms (rust=${rust} ts=${ts}${reasons ? ` ${reasons}` : ""})`;
    });
    console.log(`${e.identical && !e.fallback ? "✓" : "✖"} ${e.name}: ${e.cssFiles} css file(s), ${lanes.join(", ")}${e.fallback ? ", fallback" : ""}`);
  }
  const withoutRust = missingRust(report, options.requireRust);
  for (const entry of withoutRust) console.error(`✖ ${entry}: no Rust generator was created`);
  process.exit(report.examples.some((e) => !e.identical || e.fallback) || withoutRust.length ? 1 : 0);
}
