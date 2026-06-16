#!/usr/bin/env node
// Dependency-ordered workspace build.
//
// `bun run --filter '*' build` runs every package's build concurrently with no
// ordering, so a bundler package (language-server, vscode) can inline a
// dependency's `dist` before that dependency has been rebuilt — producing a
// silently stale/broken bundle. We can't lean on nx's `^build` here because the
// project graph has a test-only cycle (shared's tests import preset-standard,
// which imports shared).
//
// Instead, build in explicit dependency layers: packages within a layer have no
// dependencies on each other (built concurrently), and each layer only depends
// on earlier layers.
import { spawnSync } from "node:child_process";

const LAYERS = [
  ["@teacss/core"],
  ["@teacss/config", "@teacss/preset-icons", "@teacss/autocomplete", "@teacss/shared"],
  ["@teacss/rule-helpers", "@teacss/runtime"],
  ["@teacss/preset-standard", "@teacss/directives", "@teacss/cli", "@teacss/postcss", "@teacss/vite"],
  ["@teacss/language-service"],
  ["@teacss/language-server", "@teacss/astro"],
  ["teacss"],
];

for (const [i, layer] of LAYERS.entries()) {
  const filters = layer.flatMap((name) => ["--filter", name]);
  console.log(`\n▶ build layer ${i + 1}/${LAYERS.length}: ${layer.join(", ")}`);
  const result = spawnSync("bun", ["run", ...filters, "build"], { stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`✖ build failed in layer ${i + 1} (${layer.join(", ")})`);
    process.exit(result.status ?? 1);
  }
}

console.log("\n✓ all packages built in dependency order");
