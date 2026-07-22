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
//   3. All four public merge-runtime entries and every export condition in
//      their reachable first-party graphs stay synchronous, browser-safe,
//      I/O-free, and independent of the native addon, internal Core helpers,
//      Node builtins, and third-party imports.
//   4. Every merge-runtime entry reports direct and deduplicated reachable raw
//      / gzip sizes. The default `teacss` graph and standard direct entry stay
//      within their budgets so lookup data cannot silently bloat consumers.
//   5. Every public npm tarball carries the repository's MIT license.
//
// Uses the workspace TypeScript scanner so import-like text inside bundled
// strings cannot be mistaken for a dependency. Run AFTER `bun run build`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { dirname, join, relative, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";
import ts from "typescript";
import { importSpecifiers } from "./import-specifiers.mjs";
import { isNativeAddonSpecifier, runtimeExportTargets, runtimeJavaScriptTargets } from "./merge-runtime-policy.mjs";

const ROOT = resolve(".");
const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
// Node builtins + host runtime modules that package managers do not install.
const BUILTINS = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`), "bun", "vscode"]);
const STANDARD_MERGE_RAW_BUDGET = 80_000;
const STANDARD_MERGE_GZIP_BUDGET = 23_000;
const DEFAULT_RUNTIME_RAW_BUDGET = 125_713;
const DEFAULT_RUNTIME_GZIP_BUDGET = 37_791;
const RUNTIME_ENTRIES = [
  { label: "@teacss/merge", packageName: "@teacss/merge", subpath: "." },
  { label: "@teacss/preset-standard/merge", packageName: "@teacss/preset-standard", subpath: "./merge" },
  { label: "@teacss/preset-icons/merge", packageName: "@teacss/preset-icons", subpath: "./merge" },
  { label: "teacss", packageName: "teacss", subpath: "." },
];
const ASYNC_IO_CONSTRUCTORS = new Set(["EventSource", "SharedWorker", "WebSocket", "Worker", "XMLHttpRequest"]);
const IO_CALLS = new Set(["Bun.file", "Bun.write", "Deno.readFile", "Deno.readTextFile", "Deno.writeFile", "Deno.writeTextFile", "fetch", "globalThis.fetch", "navigator.sendBeacon", "require", "self.fetch", "window.fetch"]);
const ENVIRONMENT_READS = new Set(["Bun.env", "Deno.env", "import.meta.env", "process.env"]);
const HOST_GLOBALS = new Set(["Buffer", "Bun", "Deno", "__dirname", "__filename", "global", "process"]);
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

function loadWorkspacePackages() {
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

function runtimeExportValue(manifest, subpath) {
  const exports = manifest.exports;
  if (subpath !== ".") return exports?.[subpath];
  if (typeof exports === "string" || Array.isArray(exports)) return exports;
  if (!exports || typeof exports !== "object") return undefined;
  return Object.keys(exports).some((key) => key.startsWith(".")) ? exports["."] : exports;
}

function runtimeExportTarget(value) {
  if (typeof value === "string") return /\.[cm]?js$/.test(value) ? value : undefined;
  if (Array.isArray(value)) {
    for (const item of value) {
      const target = runtimeExportTarget(item);
      if (target !== undefined) return target;
    }
    return undefined;
  }
  if (!value || typeof value !== "object") return undefined;
  for (const condition of ["browser", "import", "default"]) {
    const target = runtimeExportTarget(value[condition]);
    if (target !== undefined) return target;
  }
  for (const item of Object.values(value)) {
    const target = runtimeExportTarget(item);
    if (target !== undefined) return target;
  }
  return undefined;
}

function isInside(root, file) {
  return file === root || file.startsWith(`${root}${sep}`);
}

function resolveWorkspaceExportTarget(workspacePackage, subpath, target, report) {
  if (!target.startsWith("./")) {
    report(`${workspacePackage.manifest.name} runtime export "${subpath}" must use a relative dist target, received "${target}"`);
    return null;
  }

  const file = resolve(workspacePackage.root, target);
  if (!isInside(workspacePackage.distRoot, file)) {
    report(`${workspacePackage.manifest.name} runtime export "${subpath}" escapes dist via "${target}"`);
    return null;
  }
  if (!existsSync(file)) {
    report(`${workspacePackage.manifest.name} runtime export "${subpath}" target "${target}" does not exist`);
    return null;
  }
  return { file, owner: workspacePackage };
}

function resolveWorkspaceExport(workspacePackage, subpath, report) {
  const target = runtimeExportTarget(runtimeExportValue(workspacePackage.manifest, subpath));
  if (target === undefined) {
    report(`cannot resolve public runtime export "${subpath}" from ${workspacePackage.manifest.name}`);
    return null;
  }
  return resolveWorkspaceExportTarget(workspacePackage, subpath, target, report);
}

function resolveWorkspaceExportTargets(workspacePackage, subpath, report) {
  const exportValue = runtimeExportValue(workspacePackage.manifest, subpath);
  for (const target of runtimeExportTargets(exportValue)) {
    if (isNativeAddonSpecifier(target)) report(`${workspacePackage.manifest.name} runtime export "${subpath}" reaches forbidden native target "${target}"`);
  }
  const targets = runtimeJavaScriptTargets(exportValue);
  if (targets.length === 0) {
    report(`cannot resolve public runtime export "${subpath}" from ${workspacePackage.manifest.name}`);
    return [];
  }

  const resolved = [];
  for (const target of targets) {
    const entry = resolveWorkspaceExportTarget(workspacePackage, subpath, target, report);
    if (entry !== null) resolved.push(entry);
  }
  return resolved;
}

function checkMergeRuntimeDependencies(entry, workspacePackages, errors) {
  if (entry.packageName !== "@teacss/merge") return;
  const manifest = workspacePackages.get(entry.packageName)?.manifest;
  if (manifest === undefined) return;

  const runtimeDependencies = [manifest.dependencies, manifest.peerDependencies, manifest.optionalDependencies];
  for (const dependencies of runtimeDependencies) {
    for (const packageName of Object.keys(dependencies ?? {})) {
      if (isNativeAddonSpecifier(packageName)) errors.push(`${entry.label}: declares forbidden runtime dependency "${packageName}"`);
    }
  }
}

function expressionPath(node) {
  if (ts.isIdentifier(node)) return node.text;
  if (ts.isMetaProperty(node)) return node.getText();
  if (ts.isPropertyAccessExpression(node)) {
    const base = expressionPath(node.expression);
    return base === undefined ? undefined : `${base}.${node.name.text}`;
  }
  if (ts.isElementAccessExpression(node) && node.argumentExpression && (ts.isStringLiteral(node.argumentExpression) || ts.isNoSubstitutionTemplateLiteral(node.argumentExpression))) {
    const base = expressionPath(node.expression);
    return base === undefined ? undefined : `${base}.${node.argumentExpression.text}`;
  }
  return undefined;
}

function isIdentifierReference(node) {
  const parent = node.parent;
  if (ts.isPropertyAccessExpression(parent) && parent.name === node) return false;
  if (ts.isPropertyAssignment(parent) && parent.name === node) return false;
  if (ts.isMethodDeclaration(parent) && parent.name === node) return false;
  return true;
}

function runtimePurityIssues(code, file) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const issues = new Set();

  function visit(node) {
    if (ts.isAwaitExpression(node)) issues.add("await expression");
    if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.AsyncKeyword)) issues.add("async function");
    if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) issues.add("dynamic import()");
      const path = expressionPath(node.expression);
      if (path !== undefined && IO_CALLS.has(path)) issues.add(`I/O call ${path}()`);
    }
    if (ts.isNewExpression(node)) {
      const path = expressionPath(node.expression);
      if (path !== undefined && ASYNC_IO_CONSTRUCTORS.has(path)) issues.add(`I/O constructor new ${path}()`);
    }
    const path = expressionPath(node);
    if (path !== undefined) {
      for (const environment of ENVIRONMENT_READS) {
        if (path === environment || path.startsWith(`${environment}.`)) issues.add(`environment read ${environment}`);
      }
    }
    if (ts.isIdentifier(node) && HOST_GLOBALS.has(node.text) && isIdentifierReference(node)) issues.add(`host global ${node.text}`);
    ts.forEachChild(node, visit);
  }

  visit(source);
  return issues;
}

function resolveRelativeRuntimeImport(importer, owner, specifier, report) {
  const request = specifier.split(/[?#]/, 1)[0];
  const candidate = resolve(dirname(importer), request);
  const choices = [candidate, `${candidate}.js`, `${candidate}.mjs`, `${candidate}.cjs`, join(candidate, "index.js")];
  const file = choices.find((choice) => existsSync(choice) && /\.[cm]?js$/.test(choice));
  if (file === undefined) {
    report(`cannot resolve relative runtime import "${specifier}" from ${relative(ROOT, importer)}`);
    return null;
  }
  if (!isInside(owner.distRoot, file)) {
    report(`relative runtime import "${specifier}" escapes ${owner.manifest.name}/dist from ${relative(ROOT, importer)}`);
    return null;
  }
  return { file, owner };
}

function isInternalCoreImport(specifier) {
  return specifier === "@teacss/core" || specifier.startsWith("@teacss/core/") || specifier === "@teacss/rule-helpers" || specifier.startsWith("@teacss/rule-helpers/") || specifier === "teacss/core" || specifier.startsWith("teacss/core/");
}

function resolveRuntimeImports(importer, owner, specifier, workspacePackages, report, allConditions = false) {
  if (isNativeAddonSpecifier(specifier)) {
    report(`reaches forbidden native addon reference "${specifier}" from ${relative(ROOT, importer)}`);
    return [];
  }
  if (specifier.startsWith(".")) {
    const resolved = resolveRelativeRuntimeImport(importer, owner, specifier, report);
    return resolved === null ? [] : [resolved];
  }
  if (isInternalCoreImport(specifier)) {
    report(`reaches internal Core import "${specifier}" from ${relative(ROOT, importer)}; parser/group helpers must be inlined at build time`);
    return [];
  }
  if (BUILTINS.has(specifier) || specifier.startsWith("node:") || specifier.startsWith("bun:")) {
    report(`reaches browser-unsafe host import "${specifier}" from ${relative(ROOT, importer)}`);
    return [];
  }
  if (specifier.startsWith("/") || /^[a-z][a-z+.-]*:/i.test(specifier)) {
    report(`reaches non-local runtime import "${specifier}" from ${relative(ROOT, importer)}`);
    return [];
  }

  const packageName = pkgOf(specifier);
  const workspacePackage = packageName === null ? undefined : workspacePackages.get(packageName);
  if (workspacePackage === undefined || (packageName !== "teacss" && !packageName.startsWith("@teacss/"))) {
    report(`reaches third-party bare runtime import "${specifier}" from ${relative(ROOT, importer)}`);
    return [];
  }
  const subpath = specifier === packageName ? "." : `.${specifier.slice(packageName.length)}`;
  if (allConditions) return resolveWorkspaceExportTargets(workspacePackage, subpath, report);
  const resolved = resolveWorkspaceExport(workspacePackage, subpath, report);
  return resolved === null ? [] : [resolved];
}

function analyzeRuntimeEntry(entry, workspacePackages, errors) {
  const reported = new Set();
  const report = (detail) => {
    if (reported.has(detail)) return;
    reported.add(detail);
    errors.push(`${entry.label}: ${detail}`);
  };
  const workspacePackage = workspacePackages.get(entry.packageName);
  if (workspacePackage === undefined) {
    report(`workspace package ${entry.packageName} does not exist`);
    return null;
  }
  const resolvedEntry = resolveWorkspaceExport(workspacePackage, entry.subpath, report);
  if (resolvedEntry === null) return null;

  const queue = [{ ...resolvedEntry, trace: [entry.label] }];
  const buffers = new Map();
  while (queue.length > 0) {
    const current = queue.shift();
    if (current == null || buffers.has(current.file)) continue;
    if (!existsSync(current.file)) {
      report(`reachable file ${relative(ROOT, current.file)} does not exist via ${current.trace.join(" -> ")}`);
      continue;
    }

    const buffer = readFileSync(current.file);
    const code = buffer.toString("utf8");
    buffers.set(current.file, buffer);
    for (const issue of runtimePurityIssues(code, current.file)) report(`${relative(ROOT, current.file)} contains ${issue}`);
    for (const specifier of importSpecifiers(code)) {
      for (const resolved of resolveRuntimeImports(current.file, current.owner, specifier, workspacePackages, report)) {
        if (!buffers.has(resolved.file)) queue.push({ ...resolved, trace: [...current.trace, specifier] });
      }
    }
  }

  const files = [...buffers.keys()].sort();
  const orderedBuffers = files.map((file) => buffers.get(file));
  const direct = buffers.get(resolvedEntry.file);
  if (direct === undefined) return null;
  const joined = Buffer.concat(orderedBuffers.flatMap((buffer) => [buffer, Buffer.from("\n")]));
  return {
    ...entry,
    directRawBytes: direct.byteLength,
    directGzipBytes: gzipSync(direct, { level: 9 }).byteLength,
    reachableRawBytes: orderedBuffers.reduce((total, buffer) => total + buffer.byteLength, 0),
    reachableGzipBytes: gzipSync(joined, { level: 9 }).byteLength,
    files,
  };
}

function checkAllRuntimeConditions(entry, workspacePackages, errors) {
  const reported = new Set();
  const report = (detail) => {
    if (reported.has(detail)) return;
    reported.add(detail);
    errors.push(`${entry.label}: ${detail}`);
  };
  const workspacePackage = workspacePackages.get(entry.packageName);
  if (workspacePackage === undefined) return;

  const queue = resolveWorkspaceExportTargets(workspacePackage, entry.subpath, report).map((resolved) => ({ ...resolved, trace: [entry.label] }));
  const visited = new Set();
  while (queue.length > 0) {
    const current = queue.shift();
    if (current == null || visited.has(current.file)) continue;
    visited.add(current.file);

    const code = readFileSync(current.file, "utf8");
    for (const issue of runtimePurityIssues(code, current.file)) report(`${relative(ROOT, current.file)} contains ${issue}`);
    for (const specifier of importSpecifiers(code)) {
      for (const resolved of resolveRuntimeImports(current.file, current.owner, specifier, workspacePackages, report, true)) {
        if (!visited.has(resolved.file)) queue.push({ ...resolved, trace: [...current.trace, specifier] });
      }
    }
  }
}

function checkRuntimeGraphs(workspacePackages, errors) {
  const results = [];
  for (const entry of RUNTIME_ENTRIES) {
    checkMergeRuntimeDependencies(entry, workspacePackages, errors);
    checkAllRuntimeConditions(entry, workspacePackages, errors);
    const result = analyzeRuntimeEntry(entry, workspacePackages, errors);
    if (result !== null) results.push(result);
  }

  console.log("minified merge runtime sizes (bytes):");
  for (const result of results) {
    console.log(`  ${result.label}: direct ${result.directRawBytes} raw / ${result.directGzipBytes} gzip; reachable ${result.reachableRawBytes} raw / ${result.reachableGzipBytes} gzip; ${result.files.length} deduplicated file(s)`);
  }

  const aggregate = results.find((result) => result.label === "teacss");
  if (aggregate === undefined) return;
  if (aggregate.reachableRawBytes > DEFAULT_RUNTIME_RAW_BUDGET) {
    errors.push(`teacss: deduplicated default runtime graph is ${aggregate.reachableRawBytes} raw bytes (baseline budget: ${DEFAULT_RUNTIME_RAW_BUDGET})`);
  }
  if (aggregate.reachableGzipBytes > DEFAULT_RUNTIME_GZIP_BUDGET) {
    errors.push(`teacss: deduplicated default runtime graph is ${aggregate.reachableGzipBytes} gzip bytes (baseline budget: ${DEFAULT_RUNTIME_GZIP_BUDGET})`);
  }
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
const workspacePackageList = loadWorkspacePackages();
const workspacePackages = indexWorkspacePackages(workspacePackageList, errors);
for (const { manifest, root, distRoot: dist } of workspacePackageList) {
  if (manifest.private || !existsSync(dist)) continue; // not a built node package (e.g. client-only)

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

checkRuntimeGraphs(workspacePackages, errors);

if (errors.length) {
  console.error(`✖ packaging check failed (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("✓ packaging: dist imports/exports and licenses are valid; every merge export condition is native-free, synchronous, browser-safe, I/O-free, deduplicated, and within size budgets");
