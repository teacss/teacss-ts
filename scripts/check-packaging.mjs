#!/usr/bin/env bun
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
//   3. Every public npm tarball carries the repository's MIT license.
//
// Uses the workspace TypeScript scanner so import-like text inside bundled
// strings cannot be mistaken for a dependency. Run AFTER `bun run build`.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { builtinModules } from "node:module";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { importSpecifiers } from "./import-specifiers.mjs";

const _ROOT = resolve(".");
const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
// Node builtins + host runtime modules that package managers do not install.
const BUILTINS = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`), "bun", "vscode"]);
const ROOT_LICENSE = readFileSync("LICENSE", "utf8");
const REQUIRED_PACKED_PATHS = new Map([["@teacss/cli", ["bin/teacss-cli.mjs", "dist/cli.mjs", "dist/index.mjs", "dist/index.d.mts"]]]);
const EXACT_PACKED_PATHS = new Map([["@teacss/preset-official", ["LICENSE", "README.md", "dist/index.d.ts", "dist/index.js", "package.json"]]]);
const REQUIRED_PACKED_BIN_MODES = new Map([["@teacss/cli", ["bin/teacss-cli.mjs"]]]);
const DEPENDENCY_FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];

export function publicPackageDistError(manifest, distExists) {
  if (manifest.private || distExists) return;
  return `${manifest.name}: dist directory does not exist`;
}

export function packedDependencyErrors(sourceManifest, packedManifest, workspaceVersions, catalog) {
  const errors = [];
  for (const field of DEPENDENCY_FIELDS) {
    for (const [name, sourceRange] of Object.entries(sourceManifest[field] ?? {})) {
      let expected;
      if (sourceRange === "workspace:*") expected = workspaceVersions.get(name);
      else if (sourceRange === "catalog:") expected = catalog[name];
      else if (sourceRange.startsWith("workspace:") || sourceRange.startsWith("catalog:")) {
        // Fail closed: an unrecognized protocol form would otherwise skip
        // verification entirely and could ship unresolved in the tarball.
        errors.push(`${sourceManifest.name}: source ${field}[${JSON.stringify(name)}] uses unsupported range ${JSON.stringify(sourceRange)}; use "workspace:*" or "catalog:"`);
        continue;
      } else continue;

      const packedRange = packedManifest[field]?.[name];
      if (packedRange !== expected) errors.push(`${sourceManifest.name}: packed ${field}[${JSON.stringify(name)}] must equal ${JSON.stringify(expected)}, received ${JSON.stringify(packedRange)}`);
    }
  }
  return errors;
}

function extractTarFile(archive, path) {
  const extracted = spawnSync("tar", ["-xOf", archive, `package/${path}`], { encoding: "utf8" });
  return extracted.status === 0 ? extracted.stdout : undefined;
}

function checkPackedPackage({ manifest, root }, workspaceVersions, catalog, errors) {
  const licensePath = join(root, "LICENSE");
  if (!existsSync(licensePath) || readFileSync(licensePath, "utf8") !== ROOT_LICENSE) {
    errors.push(`${manifest.name}: package LICENSE must match the repository LICENSE`);
    return;
  }

  const packRoot = mkdtempSync(join(tmpdir(), "teacss-bun-pack-"));
  try {
    const packed = spawnSync("bun", ["pm", "pack", "--destination", packRoot, "--ignore-scripts", "--quiet"], { cwd: root, encoding: "utf8" });
    if (packed.status !== 0) {
      errors.push(`${manifest.name}: bun pm pack failed: ${packed.stderr.trim() || packed.stdout.trim()}`);
      return;
    }

    const archives = readdirSync(packRoot).filter((file) => file.endsWith(".tgz"));
    if (archives.length !== 1) {
      errors.push(`${manifest.name}: bun pm pack must produce exactly one tarball, received ${archives.length}`);
      return;
    }
    const archive = join(packRoot, archives[0]);
    const listed = spawnSync("tar", ["-tf", archive], { encoding: "utf8" });
    if (listed.status !== 0) {
      errors.push(`${manifest.name}: could not list Bun tarball: ${listed.stderr.trim() || listed.stdout.trim()}`);
      return;
    }

    const paths = new Set(
      listed.stdout
        .split(/\r?\n/)
        .filter(Boolean)
        .map((path) => path.replace(/^package\//, "")),
    );
    if (![...paths].some((path) => /^licen[cs]e(?:\.|$)/i.test(path))) errors.push(`${manifest.name}: published tarball does not contain a LICENSE file`);
    for (const requiredPath of REQUIRED_PACKED_PATHS.get(manifest.name) ?? []) {
      if (!paths.has(requiredPath)) errors.push(`${manifest.name}: published tarball does not contain ${requiredPath}`);
    }
    const exactPaths = EXACT_PACKED_PATHS.get(manifest.name);
    if (exactPaths && JSON.stringify([...paths].sort()) !== JSON.stringify(exactPaths)) {
      errors.push(`${manifest.name}: published tarball paths must equal ${exactPaths.join(", ")}`);
    }

    const packedLicense = extractTarFile(archive, "LICENSE");
    if (packedLicense !== ROOT_LICENSE) errors.push(`${manifest.name}: packed LICENSE must match the repository LICENSE`);

    const packedManifestSource = extractTarFile(archive, "package.json");
    if (packedManifestSource === undefined) {
      errors.push(`${manifest.name}: could not read package.json from Bun tarball`);
    } else {
      try {
        errors.push(...packedDependencyErrors(manifest, JSON.parse(packedManifestSource), workspaceVersions, catalog));
      } catch (error) {
        errors.push(`${manifest.name}: packed package.json is invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    const requiredBins = REQUIRED_PACKED_BIN_MODES.get(manifest.name) ?? [];
    if (requiredBins.length > 0) {
      const verbose = spawnSync("tar", ["-tvf", archive], { encoding: "utf8" });
      if (verbose.status !== 0) {
        errors.push(`${manifest.name}: could not inspect Bun tarball modes: ${verbose.stderr.trim() || verbose.stdout.trim()}`);
      } else {
        for (const bin of requiredBins) {
          const line = verbose.stdout.split(/\r?\n/).find((candidate) => candidate.trimEnd().endsWith(`package/${bin}`));
          const mode = line?.trimStart().slice(0, 10);
          if (mode !== "-rwxr-xr-x") errors.push(`${manifest.name}: packed ${bin} must use mode 0755, received ${mode ?? "missing"}`);
        }
      }
    }
  } catch (error) {
    errors.push(`${manifest.name}: could not inspect Bun tarball: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    rmSync(packRoot, { recursive: true, force: true });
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
    else if (/\.(?:[cm]?js|d\.[cm]?ts)$/.test(e.name)) out.push(p);
  }
  return out;
}

function exportTargets(exports, out = []) {
  if (typeof exports === "string") out.push(exports);
  else if (exports && typeof exports === "object") for (const v of Object.values(exports)) exportTargets(v, out);
  return out;
}

export function loadWorkspacePackages() {
  const packages = [];
  for (const group of GROUPS) {
    if (!existsSync(group)) continue;
    for (const entry of readdirSync(group, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const root = join(group, entry.name);
      const manifestPath = join(root, "package.json");
      if (!existsSync(manifestPath)) continue;
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      packages.push({ manifest, root, distRoot: resolve(root, "dist") });
    }
  }
  return packages;
}

function indexWorkspacePackages(packages, errors) {
  const indexed = new Map();
  for (const workspacePackage of packages) {
    const name = workspacePackage.manifest.name;
    const previous = indexed.get(name);
    if (previous) {
      errors.push(`duplicate workspace package name "${name}" in ${previous.root}/package.json and ${workspacePackage.root}/package.json`);
      continue;
    }
    indexed.set(name, workspacePackage);
  }
  return indexed;
}

export function cliToolBoundaryErrors(manifest) {
  if (manifest.name !== "@teacss/cli") return [];
  const errors = [];
  if (manifest.bin?.["teacss-cli"] !== "./bin/teacss-cli.mjs") errors.push("@teacss/cli: bin.teacss-cli must point to ./bin/teacss-cli.mjs");
  return errors;
}

function main() {
  const errors = [];
  const rootManifest = JSON.parse(readFileSync("package.json", "utf8"));
  const workspacePackageList = loadWorkspacePackages();
  indexWorkspacePackages(workspacePackageList, errors);
  const workspaceVersions = new Map(workspacePackageList.map(({ manifest }) => [manifest.name, manifest.version]));
  for (const { manifest, root, distRoot: dist } of workspacePackageList) {
    const distError = publicPackageDistError(manifest, existsSync(dist));
    if (distError) {
      errors.push(distError);
      continue;
    }
    if (manifest.private) continue;

    checkPackedPackage({ manifest, root }, workspaceVersions, rootManifest.catalog ?? {}, errors);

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

    errors.push(...cliToolBoundaryErrors(manifest));
  }

  if (errors.length) {
    console.error(`✖ packaging check failed (${errors.length}):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exitCode = 1;
    return;
  }
  console.log("✓ packaging: Bun tarballs, rewritten dependencies, executable modes, imports, exports and licenses are valid");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
