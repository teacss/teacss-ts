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

// Runs inside the example directory: `bun run --filter` prefixes child output, which would hide fallback lines.
export function defaultBuild(name, engine, root) {
  const result = spawnSync("bun", ["run", "build"], {
    cwd: join(root, "examples", name),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, CI: "true", TEACSS_ENGINE: engine },
  });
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

export function runEquivalence({ root, examples, cacheDir = join(root, ".cache/engine-equivalence"), build = defaultBuild, outputs = EXAMPLES }) {
  const report = { examples: [] };
  for (const name of examples) {
    if (!(name in outputs)) throw new Error(`unknown example ${name}`);
    const outputDir = join(root, "examples", name, outputs[name]);
    const entry = { name, cssFiles: 0, identical: false, fallback: false, tsMs: 0, rustMs: 0 };
    const copies = {};
    for (const engine of ["ts", "rust"]) {
      rmSync(outputDir, { recursive: true, force: true });
      const started = performance.now();
      const result = build(name, engine, root);
      entry[`${engine}Ms`] = Math.round(performance.now() - started);
      if (result.status !== 0) throw new Error(`${name} failed to build with TEACSS_ENGINE=${engine}\n${result.stderr}`);
      // consola writes info-level notices to stdout, so both streams are checked.
      const fallback = `${result.stderr}\n${result.stdout}`.match(FALLBACK_LINE);
      if (engine === "rust" && fallback) {
        entry.fallback = true;
        console.error(`✖ ${name}: ${fallback[0]}`);
      }
      const copy = join(cacheDir, name, engine);
      rmSync(copy, { recursive: true, force: true });
      mkdirSync(copy, { recursive: true });
      if (existsSync(outputDir)) cpSync(outputDir, copy, { recursive: true });
      copies[engine] = copy;
    }
    const compared = compareCss(copies.ts, copies.rust);
    entry.cssFiles = compared.cssFiles;
    entry.identical = compared.identical;
    if (!compared.identical) console.error(`✖ ${name}: css differs\n  ${compared.differences.join("\n  ")}`);
    report.examples.push(entry);
  }
  return report;
}

export function parseArgs(argv) {
  const options = { examples: Object.keys(EXAMPLES), report: undefined };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--examples") options.examples = (argv[++i] ?? "").split(",").filter(Boolean);
    else if (argv[i] === "--report") options.report = argv[++i];
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  return options;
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
  const report = runEquivalence({ root, examples: options.examples });
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  for (const e of report.examples) console.log(`${e.identical && !e.fallback ? "✓" : "✖"} ${e.name}: ${e.cssFiles} css file(s), ts ${e.tsMs}ms, rust ${e.rustMs}ms${e.fallback ? ", fallback" : ""}`);
  process.exit(report.examples.some((e) => !e.identical || e.fallback) ? 1 : 0);
}
