#!/usr/bin/env node
import { chmodSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPOSITORY_ROOT = resolve(fileURLToPath(import.meta.url), "../..");
const PUBLISH_BINS = [resolve(REPOSITORY_ROOT, "packages-integrations/cli/bin/teacss.mjs"), resolve(REPOSITORY_ROOT, "packages-integrations/language-server/bin/teacss-language-server.js"), resolve(REPOSITORY_ROOT, "packages-integrations/teacss/bin/teacss.mjs")];

export function normalizePublishBins(files = PUBLISH_BINS) {
  for (const file of files) chmodSync(file, 0o755);
}

function main() {
  normalizePublishBins();
  console.log("✓ release executables normalized to mode 0755");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
