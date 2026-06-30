#!/usr/bin/env node
// Packaging-correctness gate. Catches "passes locally via workspace hoisting,
// breaks on publish" bugs that lint/typecheck/test can't see:
//
//   1. Every bare import in published JS or `.d.ts` files must be a declared
//      RUNTIME dependency (dependencies / peerDependencies /
//      optionalDependencies), a node builtin, or the package itself. A leaked
//      dependency (e.g. `tinyglobby` in runtime JS, or `MagicString` in types)
//      fails here — the consumer never installs devDeps, so their runtime or
//      typecheck breaks.
//   2. The package's `types` / `main` / `exports` targets must exist in `dist`.
//
// Dependency-free; mirrors scripts/check-tests.mjs. Run AFTER `bun run build`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { join, relative } from "node:path";

const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
// Node builtins + host runtime modules that package managers do not install.
const BUILTINS = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`), "bun", "vscode"]);

// Published files are generated ESM; cover static imports/exports, side-effect
// imports, and literal dynamic imports used for lazy optional paths.
const SPEC_RE_LIST = [/\b(?:import|export)\s+[^;]*?\s+from\s*["']([^"']+)["']/g, /\bimport\s*["']([^"']+)["']/g, /\bimport\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g];

/** Bare specifier → package name (handles `@scope/name` and `pkg/subpath`). */
function pkgOf(spec) {
  // Relative, node builtins, and non-package schemes (`virtual:…`, `data:…`).
  if (spec.startsWith(".") || /[:\s]/.test(spec)) return null;
  const parts = spec.split("/");
  return spec.startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0];
}

function distPublishedCodeFiles(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) distPublishedCodeFiles(p, out);
    else if (/\.(?:[cm]?js|d\.m?ts)$/.test(e.name)) out.push(p);
  }
  return out;
}

function exportTargets(exports, out = []) {
  if (typeof exports === "string") out.push(exports);
  else if (exports && typeof exports === "object") for (const v of Object.values(exports)) exportTargets(v, out);
  return out;
}

function importSpecifiers(code) {
  code = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n\r]*/g, "$1");
  const specs = [];
  for (const re of SPEC_RE_LIST) {
    re.lastIndex = 0;
    for (const match of code.matchAll(re)) specs.push(match[1]);
  }
  return specs;
}

const errors = [];
for (const group of GROUPS) {
  if (!existsSync(group)) continue;
  for (const entry of readdirSync(group, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const root = join(group, entry.name);
    const manifestPath = join(root, "package.json");
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    const dist = join(root, "dist");
    if (!existsSync(dist)) continue; // not a built node package (e.g. client-only)

    const declared = new Set([manifest.name, ...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.peerDependencies ?? {}), ...Object.keys(manifest.optionalDependencies ?? {})]);

    for (const file of distPublishedCodeFiles(dist)) {
      const code = readFileSync(file, "utf8");
      for (const spec of importSpecifiers(code)) {
        const pkg = pkgOf(spec);
        if (!pkg || BUILTINS.has(pkg)) continue;
        if (!declared.has(pkg)) errors.push(`${manifest.name}: ${relative(root, file)} references "${spec}" — not in dependencies/peerDependencies`);
      }
    }

    for (const t of [manifest.types, manifest.main, ...exportTargets(manifest.exports)]) {
      if (typeof t !== "string" || !t.startsWith("./")) continue;
      if (t.endsWith("package.json")) continue;
      if (!existsSync(join(root, t))) errors.push(`${manifest.name}: exports/types target "${t}" does not exist`);
    }
  }
}

if (errors.length) {
  console.error(`✖ packaging check failed (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("✓ packaging: every dist import is a declared dependency; exports/types targets exist");
