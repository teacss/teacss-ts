#!/usr/bin/env node
// Dependency-ordered workspace build.
//
// `bun run --filter '*' build` runs every package's build concurrently with no
// ordering, so a bundler package (language-server, vscode) can inline a
// dependency's `dist` before that dependency has been rebuilt — producing a
// silently stale/broken bundle.
//
// We derive the build order from each package's declared @teacss/* deps
// (dependencies + devDependencies + optionalDependencies — tsdown inlines
// workspace devDeps, and optional native backends must exist before their
// consumers) via a topological sort, then build each level concurrently. The
// internal graph is acyclic, so this is total and self-ordering: adding a
// package or a dep never needs a manual layer edit.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { createBuildLevels } from "./build-plan.mjs";

const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
const STANDALONE_PACKAGE_ROOTS = ["crates/native-node"];

// name -> { name, teacssDeps: Set<string> } for every workspace package.
const pkgs = new Map();
function registerPackage(root) {
  const manifestPath = join(root, "package.json");
  if (!existsSync(manifestPath)) return;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const allDeps = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.optionalDependencies };
  const teacssDeps = new Set(Object.keys(allDeps).filter((dependency) => dependency.startsWith("@teacss/")));
  pkgs.set(manifest.name, { name: manifest.name, teacssDeps });
}

for (const group of GROUPS) {
  if (!existsSync(group)) continue;
  for (const entry of readdirSync(group, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    registerPackage(join(group, entry.name));
  }
}
for (const root of STANDALONE_PACKAGE_ROOTS) registerPackage(root);

const targets = [];
for (let index = 2; index < process.argv.length; index += 1) {
  if (process.argv[index] !== "--to" || !process.argv[index + 1]) {
    console.error("usage: node scripts/build.mjs [--to <workspace-package>]...");
    process.exit(1);
  }
  targets.push(process.argv[index + 1]);
  index += 1;
}

let levels;
try {
  levels = createBuildLevels(pkgs, targets);
} catch (error) {
  console.error(`✖ ${error.message}`);
  process.exit(1);
}

for (const [i, level] of levels.entries()) {
  const filters = level.flatMap((name) => ["--filter", name]);
  console.log(`\n▶ build level ${i + 1}/${levels.length}: ${level.join(", ")}`);
  const result = spawnSync("bun", ["run", ...filters, "build"], { stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`✖ build failed in level ${i + 1} (${level.join(", ")})`);
    process.exit(result.status ?? 1);
  }
}

// Package builds replace their dist directories. A running Storybook can see a
// preset entry disappear during that window and keeps the failed CSS transform
// until the source entry changes. Refresh the entry only after every package is
// available again so the existing dev server rebuilds against complete output.
const now = new Date();
utimesSync("index.css", now, now);

console.log(`\n✓ ${targets.length === 0 ? "all packages" : "target packages and dependencies"} built in dependency order`);
