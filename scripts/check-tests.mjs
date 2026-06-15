#!/usr/bin/env node
// Verification gate (v08.1): every package under packages/* must have at least
// one `*.test.ts`. Fails (exit 1) listing any package without tests, so a green
// `bun test` actually proves the whole workspace is exercised.
import { readdirSync } from "node:fs";
import { join } from "node:path";

const PACKAGES = "packages";
const IGNORE = new Set(["node_modules", "dist"]);

function hasTest(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (hasTest(path)) return true;
    } else if (entry.name.endsWith(".test.ts")) {
      return true;
    }
  }
  return false;
}

const packages = readdirSync(PACKAGES, { withFileTypes: true }).filter((e) => e.isDirectory());
const missing = packages.filter((pkg) => !hasTest(join(PACKAGES, pkg.name))).map((pkg) => pkg.name);

if (missing.length) {
  console.error(`✖ packages with no *.test.ts: ${missing.join(", ")}`);
  console.error("  Every package under packages/* must carry at least one test (spec v08.1).");
  process.exit(1);
}

console.log(`✓ all ${packages.length} packages have tests`);
