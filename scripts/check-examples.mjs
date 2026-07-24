#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

const manifests = readdirSync("examples", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => JSON.parse(readFileSync(`examples/${entry.name}/package.json`, "utf8")));
const missing = manifests.filter((manifest) => !manifest.scripts?.build).map((manifest) => manifest.name);

if (missing.length > 0) {
  console.error(`✖ example package(s) missing a build script: ${missing.join(", ")}`);
  process.exit(1);
}

const result = spawnSync("bun", ["run", "--filter", "./examples/*", "--sequential", "build"], {
  env: { ...process.env, CI: "true" },
  stdio: "inherit",
});
process.exit(result.status ?? 1);
