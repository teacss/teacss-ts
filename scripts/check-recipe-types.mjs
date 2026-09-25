#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_ROOT = join(ROOT, "packages-engine/classes/type-tests/recipe");
const SOURCE_TSC = join(ROOT, "node_modules/typescript-7/bin/tsc");
const CONSUMER_TSC = join(ROOT, "node_modules/typescript/bin/tsc");
const PUBLISHED_PACKAGES = [
  {
    source: join(ROOT, "packages-engine/classes"),
    target: "@teacss/classes",
  },
  {
    source: join(ROOT, "packages-presets/preset-standard"),
    target: "@teacss/preset-standard",
  },
  {
    source: join(ROOT, "packages-presets/preset-icons"),
    target: "@teacss/preset-icons",
  },
  {
    source: join(ROOT, "packages-integrations/teacss"),
    target: "teacss",
  },
];

function fail(message) {
  throw new Error(`[recipe types] ${message}`);
}

function run(command, args, cwd, options = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      NO_COLOR: "1",
    },
  });
  if (result.status !== 0) {
    const output = [result.stdout, result.stderr].filter(Boolean).join("\n").trim();
    fail(`${options.label ?? command} failed${output.length === 0 ? "" : `:\n${output}`}`);
  }
  return result.stdout.trim();
}

function runTsc(tsc, args, cwd, label) {
  return run(process.execPath, [tsc, ...args], cwd, { label });
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function copyPublishedPackage(source, destination) {
  const manifestFile = join(source, "package.json");
  const dist = join(source, "dist");
  if (!existsSync(dist)) fail(`${source} has no dist directory; run bun run build first`);
  mkdirSync(destination, { recursive: true });
  cpSync(manifestFile, join(destination, "package.json"));
  cpSync(dist, join(destination, "dist"), { recursive: true });
}

function copyFixturePackage(name, temporaryRoot) {
  const source = join(FIXTURE_ROOT, name);
  const destination = join(temporaryRoot, "work", name);
  cpSync(source, destination, { recursive: true });
  materializeTypescriptTemplates(destination);
  return destination;
}

function materializeTypescriptTemplates(root) {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      materializeTypescriptTemplates(path);
    } else if (entry.name.endsWith(".ts.fixture")) {
      renameSync(path, path.slice(0, -".fixture".length));
    }
  }
}

function assertNoSourcePaths(packageRoot) {
  const config = readJson(join(packageRoot, "tsconfig.json"));
  if (config.extends !== undefined) fail(`${packageRoot}/tsconfig.json must not extend a workspace config`);
  if (config.compilerOptions?.paths !== undefined) fail(`${packageRoot}/tsconfig.json must not define source paths`);
  if (config.compilerOptions?.baseUrl !== undefined) fail(`${packageRoot}/tsconfig.json must not define baseUrl`);
  if (config.compilerOptions?.skipLibCheck !== false) fail(`${packageRoot}/tsconfig.json must compile declarations with skipLibCheck false`);
}

function assertPackageAPeers(packageRoot) {
  const manifest = readJson(join(packageRoot, "package.json"));
  const peers = Object.keys(manifest.peerDependencies ?? {}).sort();
  const expected = ["@teacss/classes", "teacss"];
  if (JSON.stringify(peers) !== JSON.stringify(expected)) {
    fail(`package A peer dependencies must equal ${expected.join(", ")}, received ${peers.join(", ")}`);
  }
  if (manifest.dependencies !== undefined) fail("package A must externalize TeaCSS through peerDependencies, not dependencies");
}

function assertBareImports(packageRoot) {
  const javascript = readFileSync(join(packageRoot, "dist/index.js"), "utf8");
  if (!/(?:from\s*|import\s*)["']teacss["']/.test(javascript)) fail("package A output must retain a bare teacss import");
  if (!/(?:from\s*|import\s*)["']@teacss\/classes["']/.test(javascript)) fail("package A output must retain a bare @teacss/classes import");
}

function assertNamedReciper(packageRoot) {
  const declaration = readFileSync(join(packageRoot, "dist/index.d.ts"), "utf8");
  if (!/export declare const sharedRecipe: Reciper;/.test(declaration) || !/import \{.*Reciper.*\} from ["']@teacss\/classes["']/.test(declaration)) {
    fail("package A declaration must retain the named @teacss/classes Reciper return type");
  }
}

function packageInstances(root, packageName, found = []) {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const directory = join(root, entry.name);
    const manifestFile = join(directory, "package.json");
    if (existsSync(manifestFile)) {
      const manifest = readJson(manifestFile);
      if (manifest.name === packageName) found.push(directory);
    }
    packageInstances(directory, packageName, found);
  }
  return found;
}

function assertSingletonPeers(temporaryRoot, packageA, packageB) {
  if (existsSync(join(packageA, "node_modules"))) fail("package A must not contain a nested node_modules");
  if (existsSync(join(packageB, "node_modules"))) fail("package B must not contain a nested node_modules");
  for (const packageName of ["@teacss/classes", "teacss"]) {
    const instances = packageInstances(temporaryRoot, packageName);
    if (instances.length !== 1) {
      fail(`temporary consumer must contain exactly one ${packageName} instance, received ${instances.length}`);
    }
  }
}

function installPackageA(packageA, temporaryRoot) {
  const destination = join(temporaryRoot, "node_modules/@teacss-fixture/recipe-library");
  mkdirSync(destination, { recursive: true });
  cpSync(join(packageA, "package.json"), join(destination, "package.json"));
  cpSync(join(packageA, "dist"), join(destination, "dist"), { recursive: true });
  return destination;
}

function assertDuplicateRuntimeBoundary(temporaryRoot, packageA) {
  const duplicateRoot = join(temporaryRoot, "duplicate-runtime");
  const rootNodeModules = join(duplicateRoot, "node_modules");
  mkdirSync(rootNodeModules, { recursive: true });

  for (const published of PUBLISHED_PACKAGES) {
    copyPublishedPackage(published.source, join(rootNodeModules, published.target));
  }

  const installedPackageA = installPackageA(packageA, duplicateRoot);
  const nestedNodeModules = join(installedPackageA, "node_modules");
  for (const published of PUBLISHED_PACKAGES) {
    copyPublishedPackage(published.source, join(nestedNodeModules, published.target));
  }

  for (const name of ["@teacss/classes", "teacss"]) {
    const instances = packageInstances(duplicateRoot, name);
    if (instances.length !== 2) fail(`duplicate declaration topology must contain two physical ${name} instances, received ${instances.length}`);
  }

  const packageB = copyFixturePackage("package-b", duplicateRoot);
  assertNoSourcePaths(packageB);
  runTsc(CONSUMER_TSC, ["-p", "tsconfig.json"], packageB, "duplicate-runtime package B declaration build");

  const executed = spawnSync(process.execPath, [join(packageB, "dist/index.js")], {
    cwd: duplicateRoot,
    encoding: "utf8",
    env: {
      ...process.env,
      NO_COLOR: "1",
    },
  });
  if (executed.status === 0) fail("duplicate-runtime package B must reject extension at runtime");
  const output = [executed.stdout, executed.stderr].filter(Boolean).join("\n");
  const expected = "TypeError: [TeaCSS recipe] definition.extend: expected a recipe from this exact reciper";
  if (!output.includes(expected)) {
    fail(`duplicate-runtime package B failed for the wrong reason:\n${output.trim()}`);
  }
}

function formatDiagnostics(output) {
  const selected = output.split(/\r?\n/).filter((line) => /^(Files|Types|Instantiations|Memory used|Check time|Total time):/.test(line));
  if (selected.length === 0) fail("TypeScript extended diagnostics did not report the expected counters");
  return selected.join("\n");
}

function main() {
  runTsc(SOURCE_TSC, ["-p", join(FIXTURE_ROOT, "source.tsconfig.json"), "--noEmit"], ROOT, "source recipe inference");

  const temporaryRoot = mkdtempSync(join(tmpdir(), "teacss-recipe-types-"));
  try {
    const nodeModules = join(temporaryRoot, "node_modules");
    mkdirSync(nodeModules, { recursive: true });
    for (const publishedPackage of PUBLISHED_PACKAGES) {
      copyPublishedPackage(publishedPackage.source, join(nodeModules, publishedPackage.target));
    }

    const packageA = copyFixturePackage("package-a", temporaryRoot);
    assertNoSourcePaths(packageA);
    assertPackageAPeers(packageA);
    runTsc(CONSUMER_TSC, ["-p", "tsconfig.json"], packageA, "package A declaration build");
    assertBareImports(packageA);
    assertNamedReciper(packageA);
    installPackageA(packageA, temporaryRoot);

    const packageB = copyFixturePackage("package-b", temporaryRoot);
    assertNoSourcePaths(packageB);
    runTsc(CONSUMER_TSC, ["-p", "tsconfig.json"], packageB, "package B declaration build");

    const diagnostics = runTsc(CONSUMER_TSC, ["-p", "tsconfig.json", "--noEmit", "--extendedDiagnostics"], packageB, "package B extended diagnostics");
    assertSingletonPeers(temporaryRoot, packageA, packageB);

    const runtimeOutput = run(process.execPath, [join(packageB, "dist/index.js")], temporaryRoot, {
      label: "package B runtime",
    });
    if (!runtimeOutput.startsWith("{") || !runtimeOutput.includes('"sharedRoot"')) {
      fail(`package B runtime did not emit its assertion summary: ${JSON.stringify(runtimeOutput)}`);
    }

    assertDuplicateRuntimeBoundary(temporaryRoot, packageA);

    console.log("Recipe type diagnostics:");
    console.log(formatDiagnostics(diagnostics));
    console.log(runtimeOutput);
    console.log("✓ recipe types: source, built declarations, package A/B inference, singleton and duplicate-runtime execution, runtime outputs, negatives, and nested stress passed");
  } finally {
    rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

main();
