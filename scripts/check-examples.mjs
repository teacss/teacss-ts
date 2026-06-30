#!/usr/bin/env node
// Smoke-build every example workspace so public setup fixtures cannot drift from
// the packages they demonstrate. Run after `bun run build` so examples exercise
// the same dist artifacts users import.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = "examples";
const examples = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const dir = join(root, entry.name);
    const manifestPath = join(dir, "package.json");
    if (!existsSync(manifestPath)) return undefined;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    return { dir, name: manifest.name ?? entry.name, hasBuild: Boolean(manifest.scripts?.build) };
  })
  .filter(Boolean)
  .sort((a, b) => a.name.localeCompare(b.name));

const missing = examples.filter((example) => !example.hasBuild);
if (missing.length) {
  console.error("✖ example package(s) missing a build script:");
  for (const example of missing) console.error(`  - ${example.name} (${example.dir})`);
  process.exit(1);
}

for (const example of examples) {
  console.log(`\n▶ build example: ${example.name}`);
  const result = spawnSync("bun", ["run", "build"], {
    cwd: example.dir,
    env: { ...process.env, CI: "true" },
    stdio: "inherit",
  });
  if (result.status !== 0) {
    console.error(`✖ example build failed: ${example.name}`);
    process.exit(result.status ?? 1);
  }
}

console.log(`\n✓ all ${examples.length} examples build`);
