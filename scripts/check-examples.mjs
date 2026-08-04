#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const manifests = readdirSync("examples", { withFileTypes: true })
  // Stale directories left behind by renames carry no manifest and are not
  // workspace packages — the same rule the release config applies.
  .filter((entry) => entry.isDirectory() && existsSync(`examples/${entry.name}/package.json`))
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
