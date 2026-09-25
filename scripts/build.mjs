#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { utimesSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const policy = spawnSync("bun", ["run", "gen:merge", "--check"], { stdio: "inherit" });
if (policy.status !== 0) process.exit(policy.status ?? 1);

const buildEnvironment = { ...process.env };
if (buildEnvironment.NO_COLOR !== undefined || buildEnvironment.FORCE_COLOR === "0") {
  // Nx rewrites FORCE_COLOR=0 to NO_COLOR, then injects FORCE_COLOR into task processes.
  // The equivalent "false" spelling keeps Node from receiving both variables.
  if (buildEnvironment.FORCE_COLOR === undefined || buildEnvironment.FORCE_COLOR === "0") buildEnvironment.FORCE_COLOR = "false";
  delete buildEnvironment.NO_COLOR;
}

const result = spawnSync("bunx", ["nx", "run-many", "--target", "build", "--exclude", "@example/*", "--outputStyle", "static", ...process.argv.slice(2)], {
  env: buildEnvironment,
  stdio: "inherit",
});
if (result.status !== 0) process.exit(result.status ?? 1);

// Package builds replace their dist directories. A running Storybook can see a
// preset entry disappear during that window and keeps the failed CSS transform
// until the source entry changes. Refresh the entry only after every package is
// available again so the existing dev server rebuilds against complete output.
const now = new Date();
utimesSync(resolve(fileURLToPath(import.meta.url), "../../index.css"), now, now);

console.log("\n✓ workspace packages built in dependency order");
