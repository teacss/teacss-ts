#!/usr/bin/env node
// Verification gate: every workspace package must carry tests that actually assert
// something — not just an empty or all-skipped `*.test.ts(x)`. Fails (exit 1) listing
// each offending package, so a green `bun test` proves the whole workspace is
// genuinely exercised.
//
// Per package, across all its `*.test.ts(x)` files, it flags:
//   • no `*.test.ts` / `*.test.tsx` file at all
//   • no assertions (no `expect(` and no `assert<Name>(` helper call) — hollow tests
//   • all tests skipped (`.skip` / `.todo` / `xit` / `xdescribe`, with no live test)
//   • a committed `.only` (silently disables every sibling test in the run)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
const IGNORE = new Set(["node_modules", "dist"]);

// An assertion is a raw `expect(` or any `assert<Name>(` helper (assertRule,
// assertShortcut, assertProperties, … — the preset tests' real assertions).
const ASSERTION = /\bexpect\(|\bassert[A-Z]\w*\(/;
// A live test declaration: `it(` / `test(` (the `.skip`/`.only` forms don't match
// because a `.` sits between the name and the paren), or an assert helper call.
const LIVE_TEST = /\b(?:it|test)\(|\bassert[A-Z]\w*\(/g;
const SKIPPED = /\b(?:it|test|describe)\.(?:skip|todo)\(|\bxit\(|\bxdescribe\(/g;
const ONLY = /\b(?:it|test|describe)\.only(?:\.each)?\(/g;

function testFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) testFiles(path, out);
    else if (entry.name.endsWith(".test.ts") || entry.name.endsWith(".test.tsx")) out.push(path);
  }
  return out;
}

const count = (src, re) => (src.match(re) ?? []).length;

const packages = GROUPS.filter((group) => existsSync(group)).flatMap((group) =>
  readdirSync(group, { withFileTypes: true })
    // Stale directories left behind by renames carry no manifest and are not
    // workspace packages — the same rule the release config applies.
    .filter((e) => e.isDirectory() && existsSync(join(group, e.name, "package.json")))
    .map((e) => ({ name: e.name, dir: join(group, e.name) })),
);

const failures = [];
for (const pkg of packages) {
  const files = testFiles(pkg.dir);
  if (files.length === 0) {
    failures.push(`${pkg.name}: no *.test.ts(x)`);
    continue;
  }
  const src = files.map((f) => readFileSync(f, "utf8")).join("\n");
  const live = count(src, LIVE_TEST);
  const skipped = count(src, SKIPPED);
  const only = count(src, ONLY);
  if (only > 0) failures.push(`${pkg.name}: committed .only (disables sibling tests)`);
  if (!ASSERTION.test(src)) failures.push(`${pkg.name}: no assertions (expect/assert*) — hollow tests`);
  else if (live === 0 && skipped > 0) failures.push(`${pkg.name}: all tests skipped`);
}

if (failures.length) {
  console.error("✖ test-gate failures:");
  for (const f of failures) console.error(`  - ${f}`);
  console.error("  Every workspace package must carry tests that actually assert (not empty / skipped).");
  process.exit(1);
}

console.log(`✓ all ${packages.length} packages have real, asserting tests`);
