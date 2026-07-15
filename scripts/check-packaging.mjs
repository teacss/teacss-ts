#!/usr/bin/env node
import { spawnSync } from "node:child_process";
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
//   3. The standard preset's `/merge` export and its emitted relative chunks
//      must stay browser-safe and must not pull in Core or Node builtins.
//   4. The standard preset's built `/merge` entry stays within its raw and gzip
//      budgets so generated exact lookup data cannot silently bloat consumers.
//   5. Every public npm tarball carries the repository's MIT license.
//
// Uses the workspace TypeScript scanner so import-like text inside bundled
// strings cannot be mistaken for a dependency. Run AFTER `bun run build`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { dirname, join, relative, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { importSpecifiers } from "./import-specifiers.mjs";

const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
// Node builtins + host runtime modules that package managers do not install.
const BUILTINS = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`), "bun", "vscode"]);
const STANDARD_MERGE_RAW_BUDGET = 80_000;
const STANDARD_MERGE_GZIP_BUDGET = 23_000;
const ROOT_LICENSE = readFileSync("LICENSE", "utf8");

function checkPackedLicense({ manifest, root }, errors) {
  const licensePath = join(root, "LICENSE");
  if (!existsSync(licensePath) || readFileSync(licensePath, "utf8") !== ROOT_LICENSE) {
    errors.push(`${manifest.name}: package LICENSE must match the repository LICENSE`);
    return;
  }

  const packed = spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: root, encoding: "utf8" });
  if (packed.status !== 0) {
    errors.push(`${manifest.name}: npm pack --dry-run failed: ${packed.stderr.trim() || packed.stdout.trim()}`);
    return;
  }

  try {
    const files = JSON.parse(packed.stdout)[0]?.files ?? [];
    if (!files.some((file) => /^licen[cs]e(?:\.|$)/i.test(file.path))) errors.push(`${manifest.name}: published tarball does not contain a LICENSE file`);
  } catch (error) {
    errors.push(`${manifest.name}: could not inspect npm pack output: ${error instanceof Error ? error.message : String(error)}`);
  }
}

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

function checkBrowserSafeMergeExport({ dist, manifest, root }, errors) {
  if (manifest.name !== "@teacss/preset-standard") return;

  const distRoot = resolve(dist);
  const entries = exportTargets(manifest.exports?.["./merge"]).filter((target) => /\.[cm]?js$/.test(target));
  const queue = entries.map((target) => ({ file: resolve(root, target), trace: [target] }));
  const reported = new Set();
  const visited = new Set();

  while (queue.length > 0) {
    const current = queue.shift();
    if (current == null || visited.has(current.file) || !existsSync(current.file)) continue;
    visited.add(current.file);

    for (const spec of importSpecifiers(readFileSync(current.file, "utf8"))) {
      const forbidden = spec === "@teacss/core" || spec.startsWith("@teacss/core/") || spec === "@teacss/rule-helpers" || spec.startsWith("node:");
      if (forbidden) {
        const key = `${current.file}\0${spec}`;
        if (!reported.has(key)) {
          reported.add(key);
          errors.push(`${manifest.name}: ./merge reaches browser-unsafe import "${spec}" via ${current.trace.join(" -> ")}`);
        }
        continue;
      }
      if (!spec.startsWith(".")) continue;

      const target = resolve(dirname(current.file), spec.split(/[?#]/, 1)[0]);
      if (target !== distRoot && !target.startsWith(`${distRoot}${sep}`)) continue;
      if (/\.[cm]?js$/.test(target)) queue.push({ file: target, trace: [...current.trace, `./${relative(root, target)}`] });
    }
  }
}

function checkStandardMergeSize({ manifest, root }, errors) {
  if (manifest.name !== "@teacss/preset-standard") return;

  const entries = [...new Set(exportTargets(manifest.exports?.["./merge"]).filter((target) => /\.[cm]?js$/.test(target)))];
  for (const target of entries) {
    const file = resolve(root, target);
    if (!existsSync(file)) continue;
    const built = readFileSync(file);
    const gzipSize = gzipSync(built, { level: 9 }).byteLength;
    if (built.byteLength > STANDARD_MERGE_RAW_BUDGET) errors.push(`${manifest.name}: ${target} is ${built.byteLength} bytes (raw budget: ${STANDARD_MERGE_RAW_BUDGET})`);
    if (gzipSize > STANDARD_MERGE_GZIP_BUDGET) errors.push(`${manifest.name}: ${target} is ${gzipSize} bytes gzipped (gzip budget: ${STANDARD_MERGE_GZIP_BUDGET})`);
  }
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
    if (manifest.private) continue;
    const dist = join(root, "dist");
    if (!existsSync(dist)) continue; // not a built node package (e.g. client-only)

    checkPackedLicense({ manifest, root }, errors);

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

    checkBrowserSafeMergeExport({ dist, manifest, root }, errors);
    checkStandardMergeSize({ manifest, root }, errors);
  }
}

if (errors.length) {
  console.error(`✖ packaging check failed (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("✓ packaging: dist imports/exports and licenses are valid, browser runtime entries are safe, and merge size budgets pass");
