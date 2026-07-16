import { existsSync, realpathSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Preset } from "@teacss/core";
import { createJiti, type ModuleCache } from "jiti";

const transformer = createJiti(import.meta.url, { fsCache: false, moduleCache: false });
const boundaryStartQueues = new Map<string, Promise<void>>();
const errorSources = new WeakMap<object, string[]>();

interface SourceBoundary {
  /** Nearest package root, when one exists. */
  packageRoot?: string;
  /** Conservative boundary for standalone presets without a package.json. */
  fallbackRoot: string;
}

interface BabelPath {
  node: {
    arguments?: Array<{ type?: string; value?: unknown }>;
    await?: boolean;
    callee?: { name?: string; type?: string };
    start?: number;
  };
  getFunctionParent(): unknown;
}

interface ModuleLike {
  children: ModuleLike[];
  filename: string;
}

interface PresetSyntaxFacts {
  dependencies: Set<string>;
  hasDynamicImport: boolean;
  hasNestedRequire: boolean;
  hasNonLiteralRequire: boolean;
  hasTopLevelAwait: boolean;
  hasTopLevelRequire: boolean;
}

/** Resolve a `@preset` specifier to an absolute entry file, relative to `base`. */
function resolveSpecifier(spec: string, base: string): string {
  if (spec.startsWith(".") || isAbsolute(spec)) return resolve(base, spec);
  return createRequire(resolve(base, "_")).resolve(spec);
}

function isLocalSpecifier(spec: string): boolean {
  return spec.startsWith(".") || isAbsolute(spec);
}

function normalizeFile(file: string): string {
  try {
    return realpathSync(file);
  } catch {
    return resolve(file);
  }
}

function findPackageRoot(file: string, cache: Map<string, string | undefined>): string | undefined {
  let directory = dirname(normalizeFile(file));
  const traversed: string[] = [];

  while (true) {
    if (cache.has(directory)) {
      const root = cache.get(directory);
      for (const item of traversed) cache.set(item, root);
      return root;
    }
    traversed.push(directory);
    if (existsSync(resolve(directory, "package.json"))) {
      for (const item of traversed) cache.set(item, directory);
      return directory;
    }
    const parent = dirname(directory);
    if (parent === directory) {
      for (const item of traversed) cache.set(item, undefined);
      return;
    }
    directory = parent;
  }
}

function isInsideFallbackRoot(file: string, root: string): boolean {
  const path = relative(root, file);
  return path === "" || (!isAbsolute(path) && path !== ".." && !path.startsWith(`..${sep}`));
}

function isInsideBoundary(file: string, boundary: SourceBoundary, packageRoots: Map<string, string | undefined>): boolean {
  const filename = normalizeFile(file);
  const packageRoot = findPackageRoot(filename, packageRoots);
  if (boundary.packageRoot !== undefined) return packageRoot === boundary.packageRoot;
  return packageRoot === undefined && isInsideFallbackRoot(filename, boundary.fallbackRoot);
}

function addModuleSources(module: ModuleLike | undefined, sources: Set<string>, seen: Set<ModuleLike>, boundary: SourceBoundary, packageRoots: Map<string, string | undefined>) {
  if (!module || seen.has(module)) return;
  seen.add(module);
  if (!isAbsolute(module.filename)) return;
  const filename = normalizeFile(module.filename);
  // A local preset may import large runtime packages. They are stable package
  // dependencies, not editable config sources, so stop at the package boundary.
  if (!isInsideBoundary(filename, boundary, packageRoots)) return;
  sources.add(filename);
  for (const child of module.children) addModuleSources(child, sources, seen, boundary, packageRoots);
}

function sourceFromError(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return;
  let path: unknown;
  let url: unknown;
  let message: unknown;
  try {
    path = Reflect.get(error, "path");
    url = Reflect.get(error, "url");
    message = Reflect.get(error, "message");
  } catch {
    return;
  }
  if (typeof path === "string" && isAbsolute(path)) return normalizeFile(path);
  if (typeof url === "string" && url.startsWith("file:")) return normalizeFile(fileURLToPath(url));
  if (typeof message !== "string") return;

  const fromMatch = /Cannot find module ['"]([^'"]+)['"] from ['"]([^'"]+)['"]/.exec(message);
  const requireStackMatch = /Cannot find module ['"]([^'"]+)['"][\s\S]*?Require stack:\s*\n- ([^\n]+)/.exec(message);
  const match = fromMatch ?? requireStackMatch;
  if (!match) return;
  const specifier = match[1];
  const importer = match[2];
  if (!specifier || !importer || (!specifier.startsWith(".") && !isAbsolute(specifier))) return;
  return normalizeFile(isAbsolute(specifier) ? specifier : resolve(dirname(importer), specifier));
}

async function startInsideBoundary<T>(key: string, start: () => T): Promise<{ evaluation: T }> {
  const previous = boundaryStartQueues.get(key) ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => current);
  boundaryStartQueues.set(key, tail);
  await previous;

  try {
    // Wrap the result so an async module promise is not awaited while holding
    // the lock. Static imports run synchronously before evalModule returns it.
    return { evaluation: start() };
  } finally {
    release();
    if (boundaryStartQueues.get(key) === tail) boundaryStartQueues.delete(key);
  }
}

function createPresetPolicyPlugin(facts: PresetSyntaxFacts) {
  return () => ({
    visitor: {
      AwaitExpression(path: BabelPath) {
        if (!path.getFunctionParent()) facts.hasTopLevelAwait = true;
      },
      CallExpression(path: BabelPath) {
        if (path.node.callee?.type === "Identifier" && path.node.callee.name === "jitiImport") facts.hasDynamicImport = true;
        const argument = path.node.arguments?.[0];
        if (path.node.callee?.type !== "Identifier" || path.node.callee.name !== "require") return;
        const isLiteral = argument?.type === "StringLiteral" && typeof argument.value === "string";
        if (isLiteral) facts.dependencies.add(argument.value as string);
        // Babel's generated require() calls for static ESM declarations have no
        // source offset. Only enforce the CommonJS policy on calls authored by
        // the preset itself.
        if (typeof path.node.start !== "number") return;
        if (!isLiteral) facts.hasNonLiteralRequire = true;
        else if (path.getFunctionParent()) facts.hasNestedRequire = true;
        else facts.hasTopLevelRequire = true;
      },
      ForOfStatement(path: BabelPath) {
        if (path.node.await && !path.getFunctionParent()) facts.hasTopLevelAwait = true;
      },
    },
  });
}

function validatePresetPolicy(facts: PresetSyntaxFacts, filename: string, entry: string) {
  if (facts.hasDynamicImport) throw new Error(`Dynamic imports are not supported in local preset modules: "${filename}". Use static imports so TeaCSS can track and reload the complete graph.`);
  if (facts.hasNonLiteralRequire) throw new Error(`CommonJS require() specifiers must be string literals in local preset modules: "${filename}".`);
  if (facts.hasNestedRequire) throw new Error(`CommonJS require() is only supported at module top level in local preset modules: "${filename}".`);
  if (facts.hasTopLevelRequire && facts.hasTopLevelAwait) throw new Error(`CommonJS require() cannot be combined with top-level await in a local preset module: "${filename}". Use a static import instead.`);
  if (filename !== entry && facts.hasTopLevelAwait) throw new Error(`Top-level await is only supported in the local preset entry module: "${filename}".`);
}

function transformPresetModule(options: Parameters<typeof transformer.transform>[0], entry: string, boundary: SourceBoundary, packageRoots: Map<string, string | undefined>) {
  const facts: PresetSyntaxFacts = {
    dependencies: new Set(),
    hasDynamicImport: false,
    hasNestedRequire: false,
    hasNonLiteralRequire: false,
    hasTopLevelAwait: false,
    hasTopLevelRequire: false,
  };
  const filename = options.filename ? normalizeFile(options.filename) : entry;
  const policyPlugin = createPresetPolicyPlugin(facts);
  const prepareStackTrace = Error.prepareStackTrace;
  const stackTraceLimit = Error.stackTraceLimit;

  try {
    const code = transformer.transform({
      ...options,
      async: false,
      babel: {
        ...options.babel,
        plugins: [...(Array.isArray(options.babel?.plugins) ? options.babel.plugins : []), policyPlugin],
      },
    });
    if (isInsideBoundary(filename, boundary, packageRoots)) validatePresetPolicy(facts, filename, entry);
    return { code, dependencies: Array.from(facts.dependencies) };
  } finally {
    // Jiti's bundled Babel transformer temporarily installs this global hook.
    // Always restore the caller's hook, including transform failures.
    Error.prepareStackTrace = prepareStackTrace;
    Error.stackTraceLimit = stackTraceLimit;
  }
}

const SCRIPT_EXTENSION_RE = /\.[cm]?[jt]sx?$/;

function unresolvedLocalCandidates(jiti: ReturnType<typeof createJiti>, importer: string, specifier: string): string[] {
  const target = normalizeFile(isAbsolute(specifier) ? specifier : resolve(dirname(importer), specifier));
  if (extname(target)) return [target];

  const extensions = Array.from(new Set(["", ...(jiti.options.extensions ?? []), ".json"]));
  const stems = [target, resolve(target, "index")];
  const candidates = stems.flatMap((stem) => extensions.map((extension) => `${stem}${extension}`));
  candidates.push(resolve(target, "package.json"));
  return candidates;
}

function resolveAnalyzedDependencies(jiti: ReturnType<typeof createJiti>, importer: string, specifier: string): string[] {
  if (specifier.startsWith("node:")) return [];
  try {
    const resolvedSource = isLocalSpecifier(specifier) ? jiti.esmResolve(specifier, { parentURL: pathToFileURL(importer).href, try: true }) : createRequire(importer).resolve(specifier);
    if (!resolvedSource) return isLocalSpecifier(specifier) ? unresolvedLocalCandidates(jiti, importer, specifier) : [];
    const file = resolvedSource.startsWith("file:") ? fileURLToPath(resolvedSource) : resolvedSource;
    return isAbsolute(file) ? [normalizeFile(file)] : [];
  } catch {
    return isLocalSpecifier(specifier) ? unresolvedLocalCandidates(jiti, importer, specifier) : [];
  }
}

async function analyzePresetGraph(entry: string, jiti: ReturnType<typeof createJiti>, boundary: SourceBoundary, packageRoots: Map<string, string | undefined>, sources: Set<string>) {
  const queue = [entry];
  let entrySource: string | undefined;
  for (let index = 0; index < queue.length; index++) {
    const filename = queue[index];
    if (!filename || !SCRIPT_EXTENSION_RE.test(extname(filename))) continue;
    let source: string;
    try {
      source = await readFile(filename, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
      throw error;
    }
    if (filename === entry) entrySource = source;
    const { dependencies } = transformPresetModule(
      {
        source,
        filename,
        async: filename === entry,
        ts: /\.[cm]?tsx?$/.test(filename),
      },
      entry,
      boundary,
      packageRoots,
    );
    for (const specifier of dependencies) {
      for (const dependency of resolveAnalyzedDependencies(jiti, filename, specifier)) {
        if (!isInsideBoundary(dependency, boundary, packageRoots) || sources.has(dependency)) continue;
        sources.add(dependency);
        queue.push(dependency);
      }
    }
  }
  return entrySource;
}

export function addPresetSourcesToError(error: unknown, sources: Iterable<string>) {
  if (!error || typeof error !== "object") return;
  const existing = errorSources.get(error) ?? [];
  errorSources.set(error, Array.from(new Set([...existing, ...sources])));
}

export function getPresetSourcesFromError(error: unknown): string[] {
  return error && typeof error === "object" ? [...(errorSources.get(error) ?? [])] : [];
}

async function loadPresetModule(file: string, specifier: string): Promise<{ preset: unknown; sources: string[] }> {
  const entry = normalizeFile(file);
  const require = createRequire(entry);

  const cache: ModuleCache = Object.create(null);
  const sources = new Set<string>([entry]);
  const packageRoots = new Map<string, string | undefined>();
  const boundary: SourceBoundary = {
    packageRoot: findPackageRoot(entry, packageRoots),
    fallbackRoot: dirname(entry),
  };
  const jiti = createJiti(entry, {
    fsCache: false,
    interopDefault: true,
    moduleCache: false,
    tryNative: false,
    // Keep the root async for top-level await, but compile static imports to
    // Jiti's isolated require path so every local dependency is re-evaluated.
    transform: (options) => {
      const { code } = transformPresetModule(options, entry, boundary, packageRoots);
      return { code };
    },
  });

  const collectSources = () => {
    const seen = new Set<ModuleLike>();
    for (const dependency of Object.values(cache)) addModuleSources(dependency, sources, seen, boundary, packageRoots);
    for (const source of sources) addModuleSources(require.cache[source], sources, seen, boundary, packageRoots);
  };

  try {
    const source = (await analyzePresetGraph(entry, jiti, boundary, packageRoots, sources)) ?? (await readFile(entry, "utf8"));
    const boundaryKey = boundary.packageRoot ?? boundary.fallbackRoot;
    const { evaluation } = await startInsideBoundary(boundaryKey, () => {
      // Native CommonJS and JSON imports use the process-wide require cache even
      // when Jiti's module cache is disabled. The analyzed graph forbids require
      // after an async/function boundary, so serializing this purge plus the
      // synchronous static-import start is sufficient for snapshot isolation.
      for (const dependency of sources) delete require.cache[dependency];
      return jiti.evalModule(source, {
        async: true,
        cache,
        filename: entry,
        forceTranspile: true,
      });
    });
    const module = await evaluation;
    const moduleRecord = module as { __esModule?: boolean; default?: unknown } | undefined;
    const exp = moduleRecord?.__esModule ? moduleRecord.default : moduleRecord;
    if (exp == null) throw new Error(`@preset "${specifier}" has no default export (expected a Preset or preset factory)`);
    const preset = typeof exp === "function" ? await exp() : exp;
    collectSources();
    const resolvedSources = Array.from(sources);
    return { preset, sources: resolvedSources };
  } catch (error) {
    collectSources();
    const missing = sourceFromError(error);
    const boundedSources = missing && isInsideBoundary(missing, boundary, packageRoots) ? [...sources, missing] : Array.from(sources);
    addPresetSourcesToError(error, boundedSources);
    throw error;
  }
}

async function loadPackagePreset(file: string): Promise<unknown> {
  const metadata = await stat(file);
  const url = pathToFileURL(file);
  url.searchParams.set("version", `${metadata.mtimeMs}:${metadata.ctimeMs}:${metadata.size}:${metadata.ino}`);
  const module = (await import(url.href)) as { default?: unknown };
  return module.default;
}

interface ResolvePresetGraphResult<Theme extends object = object> {
  presets: Preset<Theme>[];
  /** Absolute, real paths for same-package modules behind local specifiers. */
  sources: string[];
}

/** Resolve preset objects together with the module graph behind local specifiers. */
export async function resolvePresetGraph<Theme extends object = object>(specifiers: string[], base: string): Promise<ResolvePresetGraphResult<Theme>> {
  const presets: Preset<Theme>[] = [];
  const sources = new Set<string>();

  for (const spec of specifiers) {
    const file = resolveSpecifier(spec, base);
    try {
      let exp: unknown;
      if (isLocalSpecifier(spec)) {
        const loaded = await loadPresetModule(file, spec);
        for (const source of loaded.sources) sources.add(source);
        presets.push(loaded.preset as Preset<Theme>);
        continue;
      } else {
        exp = await loadPackagePreset(file);
      }
      if (exp == null) throw new Error(`@preset "${spec}" has no default export (expected a Preset or preset factory)`);
      presets.push((typeof exp === "function" ? await exp() : exp) as Preset<Theme>);
    } catch (error) {
      addPresetSourcesToError(error, isLocalSpecifier(spec) ? [...sources, normalizeFile(file)] : sources);
      throw error;
    }
  }

  return { presets, sources: Array.from(sources) };
}

/**
 * Resolve `@preset` specifiers into preset objects for `createGenerator`.
 * Relative paths resolve against the CSS entry directory; bare names use Node
 * resolution. Local preset modules are evaluated without a persistent runtime
 * module cache so edits to either the entry or its bounded local dependency
 * graph take effect on the next resolution. There is no implicit default preset.
 */
export async function resolvePresets<Theme extends object = object>(specifiers: string[], base: string): Promise<Preset<Theme>[]> {
  return (await resolvePresetGraph<Theme>(specifiers, base)).presets;
}
