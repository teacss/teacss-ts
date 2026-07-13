#!/usr/bin/env node
// Dependency-ordered workspace build.
//
// `bun run --filter '*' build` runs every package's build concurrently with no
// ordering, so a bundler package (language-server, vscode) can inline a
// dependency's `dist` before that dependency has been rebuilt — producing a
// silently stale/broken bundle.
//
// We derive the build order from each package's declared @teacss/* deps
// (dependencies + devDependencies — tsdown inlines workspace devDeps, so they
// must be built first too) via a topological sort, then build each level
// concurrently. The internal graph is acyclic, so this is total and
// self-ordering: adding a package or a dep never needs a manual layer edit.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, utimesSync } from "node:fs";
import { join } from "node:path";

const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];

// name -> { name, teacssDeps: Set<string> } for every workspace package.
const pkgs = new Map();
for (const group of GROUPS) {
  if (!existsSync(group)) continue;
  for (const entry of readdirSync(group, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const manifestPath = join(group, entry.name, "package.json");
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    const allDeps = { ...manifest.dependencies, ...manifest.devDependencies };
    const teacssDeps = new Set(Object.keys(allDeps).filter((d) => d.startsWith("@teacss/")));
    pkgs.set(manifest.name, { name: manifest.name, teacssDeps });
  }
}

// Kahn's algorithm: only consider edges to packages that exist in the workspace.
const remaining = new Map([...pkgs].map(([name, p]) => [name, new Set([...p.teacssDeps].filter((d) => pkgs.has(d)))]));
const levels = [];
while (remaining.size) {
  const ready = [...remaining].filter(([, deps]) => deps.size === 0).map(([name]) => name);
  if (!ready.length) {
    console.error(`✖ dependency cycle among: ${[...remaining.keys()].join(", ")}`);
    process.exit(1);
  }
  ready.sort();
  levels.push(ready);
  for (const name of ready) remaining.delete(name);
  for (const deps of remaining.values()) for (const name of ready) deps.delete(name);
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

console.log("\n✓ all packages built in dependency order");
