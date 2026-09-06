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
//   3. All four public merge-runtime entries and their reachable first-party
//      graphs stay synchronous, browser-safe, I/O-free, and independent of
//      internal Core helpers, Node builtins, and third-party runtime imports.
//   4. Every merge-runtime entry reports direct and deduplicated reachable raw
//      / gzip sizes. The `@teacss/classes` graph, default `teacss` graph, and
//      standard direct entry stay within their budgets so lookup data cannot
//      silently bloat consumers.
//   5. Every public npm tarball carries the repository's MIT license.
//   6. Consumers that import only merger APIs can tree-shake the recipe runtime
//      from the actual minified package output.
//
// Uses the workspace TypeScript scanner so import-like text inside bundled
// strings cannot be mistaken for a dependency. Run AFTER `bun run build`.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import ts from "typescript";
import { importSpecifiers } from "./import-specifiers.mjs";

const ROOT = resolve(".");
const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
// Node builtins + host runtime modules that package managers do not install.
const BUILTINS = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`), "bun", "vscode"]);
const STANDARD_MERGE_RAW_BUDGET = 80_000;
const STANDARD_MERGE_GZIP_BUDGET = 23_000;
const CLASSES_RUNTIME_RAW_BUDGET = 32_000;
const CLASSES_RUNTIME_GZIP_BUDGET = 10_500;
const DEFAULT_RUNTIME_RAW_BUDGET = 125_713;
const DEFAULT_RUNTIME_GZIP_BUDGET = 37_791;
const CLASSES_MERGER_CONSUMER_BUDGET = 22_000;
const DEFAULT_MERGER_CONSUMER_BUDGET = 48_000;
const RUNTIME_GRAPH_BUDGETS = new Map([
  ["@teacss/classes", { raw: CLASSES_RUNTIME_RAW_BUDGET, gzip: CLASSES_RUNTIME_GZIP_BUDGET }],
  ["teacss", { raw: DEFAULT_RUNTIME_RAW_BUDGET, gzip: DEFAULT_RUNTIME_GZIP_BUDGET }],
]);
const RUNTIME_ENTRIES = [
  { label: "@teacss/classes", packageName: "@teacss/classes", subpath: "." },
  { label: "@teacss/preset-standard/merge", packageName: "@teacss/preset-standard", subpath: "./merge" },
  { label: "@teacss/preset-icons/merge", packageName: "@teacss/preset-icons", subpath: "./merge" },
  { label: "teacss", packageName: "teacss", subpath: "." },
];
const ASYNC_IO_CONSTRUCTORS = new Set(["EventSource", "SharedWorker", "WebSocket", "Worker", "XMLHttpRequest"]);
const IO_CALLS = new Set(["Bun.file", "Bun.write", "Deno.readFile", "Deno.readTextFile", "Deno.writeFile", "Deno.writeTextFile", "fetch", "globalThis.fetch", "navigator.sendBeacon", "require", "self.fetch", "window.fetch"]);
const ENVIRONMENT_READS = new Set(["Bun.env", "Deno.env", "import.meta.env", "process.env"]);
const HOST_GLOBALS = new Set(["Buffer", "Bun", "Deno", "__dirname", "__filename", "global", "process"]);
const ROOT_LICENSE = readFileSync("LICENSE", "utf8");
const REQUIRED_PACKED_PATHS = new Map([["teacss", ["dist/preset-shortcuts.js", "dist/preset-shortcuts.d.ts"]]]);
const EXACT_PACKED_PATHS = new Map([["@teacss/preset-shortcuts", ["LICENSE", "README.md", "dist/index.d.ts", "dist/index.js", "package.json"]]]);
const REQUIRED_PACKED_BIN_MODES = new Map([
  ["@teacss/cli", ["bin/teacss.mjs"]],
  ["@teacss/language-server", ["bin/teacss-language-server.js"]],
]);
const DEPENDENCY_FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];

export function publicPackageDistError(manifest, distExists) {
  if (manifest.private || distExists) return;
  return `${manifest.name}: dist directory does not exist`;
}

export function deprecatedAliasDeclarationError(manifest, declaration) {
  if (manifest.name !== "@teacss/preset-standard") return;
  const alias = "declare const multiplerKeywords:";
  const aliasIndex = declaration.indexOf(alias);
  const commentStart = declaration.lastIndexOf("/**", aliasIndex);
  const commentEnd = declaration.indexOf("*/", commentStart);
  const attached = commentEnd >= commentStart && declaration.slice(commentEnd + 2, aliasIndex).trim() === "";
  const deprecated = /@deprecated(?:\s|$)/.test(declaration.slice(commentStart, commentEnd));
  if (aliasIndex < 0 || commentStart < 0 || commentEnd < commentStart || commentEnd > aliasIndex || !attached || !deprecated) {
    return `${manifest.name}: dist/constants.d.ts must mark multiplerKeywords as deprecated`;
  }
}

function recipeIdentityResultError(label, result) {
  if (result?.threw === true && result.isTypeError === true && typeof result.message === "string" && result.message.startsWith("[TeaCSS recipe] definition.extend:")) return;
  const received = result?.threw === true ? `, received ${result.name}: ${JSON.stringify(result.message)}` : "";
  return `${label}: expected extension to throw a contextual [TeaCSS recipe] TypeError${received}`;
}

export function recipeIdentityFailureError(label, operation) {
  try {
    operation();
    return recipeIdentityResultError(label, { threw: false });
  } catch (error) {
    return recipeIdentityResultError(label, {
      threw: true,
      isTypeError: error instanceof TypeError,
      name: error instanceof Error ? error.name : typeof error,
      message: error instanceof Error ? error.message : String(error),
    });
  }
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

function resolveWorkspaceExport(workspacePackage, subpath, report) {
  const target = runtimeExportTarget(runtimeExportValue(workspacePackage.manifest, subpath));
  if (target === undefined) {
    report(`cannot resolve public runtime export "${subpath}" from ${workspacePackage.manifest.name}`);
    return null;
  }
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

function resolveRuntimeImport(importer, owner, specifier, workspacePackages, report) {
  if (specifier.startsWith(".")) return resolveRelativeRuntimeImport(importer, owner, specifier, report);
  if (isInternalCoreImport(specifier)) {
    report(`reaches internal Core import "${specifier}" from ${relative(ROOT, importer)}; parser/group helpers must be inlined at build time`);
    return null;
  }
  if (BUILTINS.has(specifier) || specifier.startsWith("node:") || specifier.startsWith("bun:")) {
    report(`reaches browser-unsafe host import "${specifier}" from ${relative(ROOT, importer)}`);
    return null;
  }
  if (specifier.startsWith("/") || /^[a-z][a-z+.-]*:/i.test(specifier)) {
    report(`reaches non-local runtime import "${specifier}" from ${relative(ROOT, importer)}`);
    return null;
  }

  const packageName = pkgOf(specifier);
  const workspacePackage = packageName === null ? undefined : workspacePackages.get(packageName);
  if (workspacePackage === undefined || (packageName !== "teacss" && !packageName.startsWith("@teacss/"))) {
    report(`reaches third-party bare runtime import "${specifier}" from ${relative(ROOT, importer)}`);
    return null;
  }
  const subpath = specifier === packageName ? "." : `.${specifier.slice(packageName.length)}`;
  return resolveWorkspaceExport(workspacePackage, subpath, report);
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
      const resolved = resolveRuntimeImport(current.file, current.owner, specifier, workspacePackages, report);
      if (resolved !== null && !buffers.has(resolved.file)) queue.push({ ...resolved, trace: [...current.trace, specifier] });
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

export function runtimeGraphBudgetErrors(results, budgets = RUNTIME_GRAPH_BUDGETS) {
  const errors = [];
  for (const result of results) {
    const budget = budgets.get(result.label);
    if (budget === undefined) continue;
    if (result.reachableRawBytes > budget.raw) {
      errors.push(`${result.label}: deduplicated runtime graph is ${result.reachableRawBytes} raw bytes (baseline budget: ${budget.raw})`);
    }
    if (result.reachableGzipBytes > budget.gzip) {
      errors.push(`${result.label}: deduplicated runtime graph is ${result.reachableGzipBytes} gzip bytes (baseline budget: ${budget.gzip})`);
    }
  }
  return errors;
}

function checkRuntimeGraphs(workspacePackages, errors) {
  const results = [];
  for (const entry of RUNTIME_ENTRIES) {
    const result = analyzeRuntimeEntry(entry, workspacePackages, errors);
    if (result !== null) results.push(result);
  }

  console.log("minified merge runtime sizes (bytes):");
  for (const result of results) {
    console.log(`  ${result.label}: direct ${result.directRawBytes} raw / ${result.directGzipBytes} gzip; reachable ${result.reachableRawBytes} raw / ${result.reachableGzipBytes} gzip; ${result.files.length} deduplicated file(s)`);
  }

  errors.push(...runtimeGraphBudgetErrors(results));
}

function checkTreeShakenConsumerBundles(workspacePackages, errors) {
  const probes = [
    {
      budget: CLASSES_MERGER_CONSUMER_BUDGET,
      exportName: "createMerger",
      label: "@teacss/classes createMerger consumer",
      packageName: "@teacss/classes",
    },
    {
      budget: DEFAULT_MERGER_CONSUMER_BUDGET,
      exportName: "cn",
      label: "teacss cn consumer",
      packageName: "teacss",
    },
  ];
  const fixtureRoot = mkdtempSync(join(tmpdir(), "teacss-tree-shaking-"));
  try {
    for (const probe of probes) {
      const workspacePackage = workspacePackages.get(probe.packageName);
      if (workspacePackage === undefined) {
        errors.push(`${probe.label}: workspace package does not exist`);
        continue;
      }
      const resolved = resolveWorkspaceExport(workspacePackage, ".", (detail) => errors.push(`${probe.label}: ${detail}`));
      if (resolved === null) continue;

      const entry = join(fixtureRoot, `${probe.packageName.replaceAll("/", "-").replaceAll("@", "")}.mjs`);
      const output = `${entry}.bundle.js`;
      writeFileSync(entry, `import { ${probe.exportName} as selected } from ${JSON.stringify(resolved.file)};\nglobalThis.__teacssTreeShakeProbe = selected;\n`);
      const bundled = spawnSync("bun", ["build", entry, "--outfile", output, "--target=browser", "--minify"], {
        cwd: ROOT,
        encoding: "utf8",
      });
      if (bundled.status !== 0 || !existsSync(output)) {
        errors.push(`${probe.label}: consumer bundle failed: ${(bundled.stderr || bundled.stdout).trim() || `exit ${String(bundled.status)}`}`);
        continue;
      }

      const code = readFileSync(output, "utf8");
      const bytes = Buffer.byteLength(code);
      console.log(`  ${probe.label}: ${bytes} raw bytes`);
      if (code.includes("TeaCSS recipe")) errors.push(`${probe.label}: recipe runtime remains in the tree-shaken consumer bundle`);
      if (bytes > probe.budget) errors.push(`${probe.label}: tree-shaken bundle is ${bytes} raw bytes (baseline budget: ${probe.budget})`);
    }
  } catch (error) {
    errors.push(`tree-shaken consumer fixture failed: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
}

function copyBuiltPackage(workspacePackage, target) {
  mkdirSync(target, { recursive: true });
  cpSync(join(workspacePackage.root, "package.json"), join(target, "package.json"));
  cpSync(workspacePackage.distRoot, join(target, "dist"), { recursive: true });
}

function checkRecipeRuntimeIdentity(workspacePackages, errors) {
  const requiredNames = ["@teacss/classes", "@teacss/preset-icons", "@teacss/preset-standard", "teacss"];
  const requiredPackages = new Map();
  for (const name of requiredNames) {
    const workspacePackage = workspacePackages.get(name);
    if (workspacePackage === undefined || !existsSync(workspacePackage.distRoot)) {
      errors.push(`recipe runtime identity fixture requires built package ${name}`);
      return;
    }
    requiredPackages.set(name, workspacePackage);
  }

  const fixtureRoot = mkdtempSync(join(tmpdir(), "teacss-recipe-identity-"));
  try {
    const classesPackage = requiredPackages.get("@teacss/classes");
    const iconsPackage = requiredPackages.get("@teacss/preset-icons");
    const standardPackage = requiredPackages.get("@teacss/preset-standard");
    const teacssPackage = requiredPackages.get("teacss");

    copyBuiltPackage(classesPackage, join(fixtureRoot, "classes-a/node_modules/@teacss/classes"));
    copyBuiltPackage(classesPackage, join(fixtureRoot, "classes-b/node_modules/@teacss/classes"));

    copyBuiltPackage(classesPackage, join(fixtureRoot, "node_modules/@teacss/classes"));
    copyBuiltPackage(iconsPackage, join(fixtureRoot, "node_modules/@teacss/preset-icons"));
    copyBuiltPackage(standardPackage, join(fixtureRoot, "node_modules/@teacss/preset-standard"));
    copyBuiltPackage(teacssPackage, join(fixtureRoot, "normal-a/node_modules/teacss"));
    copyBuiltPackage(teacssPackage, join(fixtureRoot, "normal-b/node_modules/teacss"));

    const providerSource = `import { createReciper } from "@teacss/classes";

const merge = (...values) => values.filter(Boolean).join("|");

export const defineProviderRecipe = createReciper({ merge });
export const providerRecipe = defineProviderRecipe({
  className: {
    root: "provider:base",
  },
});
`;
    for (const provider of ["provider-a", "provider-b"]) {
      const providerRoot = join(fixtureRoot, provider);
      mkdirSync(providerRoot, { recursive: true });
      writeFileSync(join(providerRoot, "package.json"), `${JSON.stringify({ name: "@fixture/custom-provider", private: true, type: "module" }, null, 2)}\n`);
      writeFileSync(join(providerRoot, "index.js"), providerSource);
    }

    const fixtureSource = `import * as classesA from "./classes-a/node_modules/@teacss/classes/dist/index.js";
import * as classesB from "./classes-b/node_modules/@teacss/classes/dist/index.js";
import { createReciper } from "@teacss/classes";
import * as normalA from "./normal-a/node_modules/teacss/dist/index.js";
import * as normalB from "./normal-b/node_modules/teacss/dist/index.js";
import * as providerA from "./provider-a/index.js";
import * as providerB from "./provider-b/index.js";

function capture(label, operation) {
  try {
    operation();
    return { label, threw: false };
  } catch (error) {
    return {
      label,
      threw: true,
      isTypeError: error instanceof TypeError,
      name: error instanceof Error ? error.name : typeof error,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

const sharedMerge = (...values) => values.filter(Boolean).join("|");
const defineClassesRecipeA = classesA.createReciper({ merge: sharedMerge });
const defineClassesRecipeB = classesB.createReciper({ merge: sharedMerge });
const classesParent = defineClassesRecipeA({
  className: {
    root: "classes:parent",
  },
});
const normalParent = normalA.recipe({
  className: {
    root: "normal:parent",
  },
});
const customA = createReciper({ merge: sharedMerge });
const customB = createReciper({ merge: sharedMerge });
const customParent = customA({
  className: {
    root: "custom:parent",
  },
});

const results = [
  capture("createReciper across @teacss/classes runtime copies", () =>
    defineClassesRecipeB({
      extend: classesParent,
      className: {
        root: "classes:child",
      },
    }),
  ),
  capture("normal teacss runtime copies", () =>
    normalB.recipe({
      extend: normalParent,
      className: {
        root: "normal:child",
      },
    }),
  ),
  capture("custom recipers sharing one merger", () =>
    customB({
      extend: customParent,
      className: {
        root: "custom:child",
      },
    }),
  ),
  capture("physical custom-provider copies sharing @teacss/classes", () =>
    providerB.defineProviderRecipe({
      extend: providerA.providerRecipe,
      className: {
        root: "provider:child",
      },
    }),
  ),
];

process.stdout.write(JSON.stringify(results));
`;
    const fixtureFile = join(fixtureRoot, "fixture.mjs");
    writeFileSync(fixtureFile, fixtureSource);

    const executed = spawnSync(process.execPath, [fixtureFile], { cwd: fixtureRoot, encoding: "utf8" });
    if (executed.status !== 0) {
      errors.push(`recipe runtime identity fixture failed to execute: ${executed.stderr.trim() || executed.stdout.trim() || `exit ${String(executed.status)}`}`);
      return;
    }

    let results;
    try {
      results = JSON.parse(executed.stdout);
    } catch (error) {
      errors.push(`recipe runtime identity fixture returned invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (!Array.isArray(results) || results.length !== 4) {
      errors.push("recipe runtime identity fixture must report exactly four cases");
      return;
    }
    for (const result of results) {
      const error = recipeIdentityResultError(result?.label ?? "recipe runtime identity fixture", result);
      if (error) errors.push(error);
    }
  } catch (error) {
    errors.push(`recipe runtime identity fixture setup failed: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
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

function main() {
  const errors = [];
  const rootManifest = JSON.parse(readFileSync("package.json", "utf8"));
  const workspacePackageList = loadWorkspacePackages();
  const workspacePackages = indexWorkspacePackages(workspacePackageList, errors);
  const workspaceVersions = new Map(workspacePackageList.map(({ manifest }) => [manifest.name, manifest.version]));
  for (const { manifest, root, distRoot: dist } of workspacePackageList) {
    const distError = publicPackageDistError(manifest, existsSync(dist));
    if (distError) {
      errors.push(distError);
      continue;
    }
    if (manifest.private) continue;

    checkPackedPackage({ manifest, root }, workspaceVersions, rootManifest.catalog ?? {}, errors);
    if (manifest.name === "@teacss/preset-standard") {
      const declarationFile = join(dist, "constants.d.ts");
      const metadataError = deprecatedAliasDeclarationError(manifest, existsSync(declarationFile) ? readFileSync(declarationFile, "utf8") : "");
      if (metadataError) errors.push(metadataError);
    }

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
  checkTreeShakenConsumerBundles(workspacePackages, errors);
  checkRecipeRuntimeIdentity(workspacePackages, errors);

  if (errors.length) {
    console.error(`✖ packaging check failed (${errors.length}):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exitCode = 1;
    return;
  }
  console.log("✓ packaging: Bun tarballs, rewritten dependencies, executable modes, imports, exports, licenses, merge graphs, size budgets, and recipe runtime identities are valid");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
