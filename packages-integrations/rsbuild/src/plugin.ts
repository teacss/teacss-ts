// Rsbuild integration for TeaCSS — the PostCSS-free build path: scan content,
// generate utilities through @teacss/core, optimize with lightningcss (minify +
// vendor prefixing). The core engine has no PostCSS dependency, so nothing here
// touches PostCSS.
//
// Engine / lightningcss / source scanning are imported *dynamically* inside the async
// functions: rsbuild loads its config via jiti (CJS), which can't resolve these
// workspace ESM packages at config-load — but the functions run under the real
// runtime, where they resolve. Type-only imports below are erased, so they never
// hit jiti.

import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, isAbsolute, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import type { Minify, RsbuildPlugin } from "@rsbuild/core";
import type { SourceDeclarationState } from "@teacss/config/internal/source-scan";
import type { TeacssGenerator, UserConfig } from "@teacss/core";
import { enableNodeCompileCache } from "@teacss/runtime/internal/compile-cache";
import { DEFAULT_SOURCE_IGNORE, generateSources } from "@teacss/runtime/source-generation";
import type { Targets } from "lightningcss";
import { BundledFontsPlugin } from "./fonts";

enableNodeCompileCache();

// Matches any file the bundler treats as CSS (incl. `.module.css`, `x.css?inline`)
// — the default scope for the `@apply` pass. Mirrors core's `cssIdRE` (kept local
// so the rsbuild config loader, which runs under jiti, needs no engine import).
const CSS_FILE_RE = /\.(css|postcss|sass|scss|less|stylus|styl)(\?|$)/;

// lightningcss encodes a browser version as major<<16 | minor<<8. Fallback when
// the environment has no browserslist.
const v = (maj: number, min = 0): number => (maj << 16) | (min << 8);
export const DEFAULT_TARGETS: Targets = { safari: v(14), chrome: v(90), firefox: v(88), edge: v(90) };

function matches(pattern: RegExp, value: string): boolean {
  pattern.lastIndex = 0;
  const matched = pattern.test(value);
  pattern.lastIndex = 0;
  return matched;
}

function hasDirectiveSyntax(code: string): boolean {
  return /@(presets?|primary|neutral|success|warning|failure|general|focused|custom|source|shortcut|safelist)\b/.test(code) || code.includes("@apply") || code.includes("--at-apply") || code.includes("@screen") || code.includes("theme(") || code.includes("icon(");
}

function addConfigDependency(source: string, addDependency: (file: string) => void, addMissingDependency: (file: string) => void, addContextDependency: (directory: string) => void) {
  const stats = statSync(source, { throwIfNoEntry: false });
  if (!stats) addMissingDependency(source);
  else if (stats.isDirectory()) addContextDependency(source);
  else addDependency(source);
}

const GLOB_MAGIC_RE = /[*?[\]{}()]/;

function sourceWatchTarget(base: string, pattern: string): string {
  let target = pattern;
  while (GLOB_MAGIC_RE.test(target)) target = dirname(target);
  return resolve(base, target);
}

export interface TeacssGenerateOptions {
  /** Project root to scan + resolve config from. @default process.cwd() */
  cwd?: string;
  /** Path to the CSS entry, or a directory to discover it from. Ignored when `config` is given. */
  configPath?: string;
  /** Inline config — skips file loading (useful for tests / programmatic use). */
  config?: UserConfig;
  /** Inline source contents to extract utilities from — skips the filesystem scan. */
  contents?: string[];
  /** Globs ignored during the filesystem scan. */
  ignore?: string[];
}

export interface TeacssPluginOptions extends TeacssGenerateOptions {
  /**
   * Optimize the output with lightningcss (minify + vendor prefixing).
   * `true`/`false` toggles it; `{ minify }` overrides just minification.
   * @default in production, only when Rspack's own lightningcss loader or CSS
   * minifier is off or `targets` is set (otherwise they optimize this output);
   * skip in development.
   */
  optimize?: boolean | { minify?: boolean };
  /** lightningcss targets override. @default derived from the environment's browserslist. */
  targets?: Targets;
  /** Which CSS entry carries the `@teacss` directive. @default /index\.css$/ */
  test?: RegExp;
  /**
   * Inline `@apply` (plus `@screen` / `theme()` / `icon()`) in `.css` files —
   * `@apply p:4 rd:2x;` inside a rule becomes the resolved declarations,
   * conditioned tokens (`@apply p:4@hover`) become host-scoped rules. A lexical
   * guard skips config and transformer setup for ordinary CSS. `false` disables
   * it; `{ test }` narrows the scope (default: all CSS).
   * @default enabled, scope = all `.css`
   */
  apply?: boolean | { test?: RegExp };
}

async function scanContent(cwd: string, globs: string[], ignore: string[]): Promise<string[]> {
  const { scanSourceFiles } = await import("@teacss/config/internal/source-scan");
  return scanSourceFiles(globs, { cwd, expandDirectories: true, ignore });
}

/**
 * Scan content (or use inline `contents`) and generate the utilities used.
 * Returns the raw layered CSS (preflight vars + utilities, no optimization),
 * the match count, and the absolute paths scanned (for watch registration).
 */
export async function generate(options: TeacssGenerateOptions = {}): Promise<{ css: string; utilities: number; files: string[] }> {
  const [{ defaultFilesystemGlobs }, resolved] = await Promise.all([import("@teacss/runtime"), resolveGeneratorWithSources(options)]);
  return generateWithGenerator(options, resolved.generator, defaultFilesystemGlobs, resolved.sources);
}

async function generateWithGenerator(options: TeacssGenerateOptions, generator: TeacssGenerator, defaultGlobs?: string[], configSources: readonly string[] = []): Promise<{ css: string; utilities: number; files: string[] }> {
  const { cwd = process.cwd(), contents } = options;
  const defaultFilesystemGlobs = defaultGlobs ?? (await import("@teacss/runtime")).defaultFilesystemGlobs;
  const scanRoot = configSources[0] ? dirname(configSources[0]) : cwd;

  const configuredGlobs = generator.config.content?.filesystem;
  const globs = configuredGlobs ?? defaultFilesystemGlobs;
  const ignore = options.ignore ?? (configuredGlobs === undefined ? DEFAULT_SOURCE_IGNORE : []);
  const files = contents ? [] : await scanContent(scanRoot, globs, ignore);

  const result = await generateSources(generator, files, contents);
  return { css: result.getLayers() || "", utilities: result.matched.size, files };
}

/** Build a `readSources` that scans `@source` include/exclude globs relative to the entry dir; the runtime reads the files. */
export function makeReadSources(base: string, ignore: string[] = []) {
  return async (includes: string[], excludes: string[]): Promise<{ files: string[]; sources?: string[] }> => {
    const { scanSourceFiles } = await import("@teacss/config/internal/source-scan");
    const files = await scanSourceFiles(includes, { cwd: base, expandDirectories: true, ignore: [...excludes, ...ignore] });
    return { files };
  };
}

const OFFICIAL_PRESET_PACKAGES: Readonly<Record<string, string>> = {
  icons: "@teacss/preset-icons",
  official: "@teacss/preset-official",
  standard: "@teacss/preset-standard",
};

function resolveOfficialPreset(packageName: string, requireFromBase: ReturnType<typeof createRequire>): string {
  try {
    return requireFromBase.resolve(packageName);
  } catch (directError) {
    let facadeManifest: string;
    try {
      facadeManifest = requireFromBase.resolve("teacss/package.json");
    } catch {
      throw directError;
    }
    return createRequire(facadeManifest).resolve(packageName);
  }
}

function packagePresetSpecifiers(presets: readonly string[]): string[] {
  return presets.filter((specifier) => !specifier.startsWith(".") && !isAbsolute(specifier));
}

function packagePresetDependencies(specifiers: readonly string[], base: string): string[] {
  const requireFromBase = createRequire(resolve(base, "_"));

  return specifiers.map((specifier) => {
    const officialPackage = Object.hasOwn(OFFICIAL_PRESET_PACKAGES, specifier) ? OFFICIAL_PRESET_PACKAGES[specifier] : undefined;
    return officialPackage ? resolveOfficialPreset(officialPackage, requireFromBase) : requireFromBase.resolve(specifier);
  });
}

function sameSpecifiers(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((specifier, index) => specifier === right[index]);
}

export interface GenerateEntryCssOptions {
  /** Entry file directory — base for `@presets` relative specifiers and `@source` globs. */
  base: string;
  /** Entry filename, when known, so local `@import` cycles include the root identity. */
  entryFile?: string;
  /** Scan content for include/exclude globs; `sources` may be omitted so the runtime reads the files. Omit when `contents` is given. */
  readSources?: (includes: string[], excludes: string[]) => Promise<{ files: string[]; sources?: string[] }>;
  /** Inline content (tests / programmatic use) — skips `readSources`. */
  contents?: string[];
}

/**
 * The entry-CSS-driven build: parse the entry's directives, generate, and splice
 * the layers back in (replace `@teacss`, strip consumed directives, hoist
 * `@import`). Returns the final (unoptimized) CSS, the scanned files, and the
 * utility count. Optimization (lightningcss) is the caller's step.
 */
export async function generateEntryCss(entryCss: string, options: GenerateEntryCssOptions): Promise<{ css: string; files: string[]; matched: number; unknown: string[]; hasPreset: boolean }> {
  return generateEntryCssWithState(entryCss, options, await resolveEntryGenerator(entryCss, options.base, options.entryFile));
}

interface GeneratorSnapshot {
  generator: TeacssGenerator;
  sources: string[];
}

interface EntryGeneratorSnapshot extends GeneratorSnapshot {
  hasEntryConfig: boolean;
  safelist: string[];
  scanBase?: string;
  hasPreset: boolean;
  unknown: string[];
  declarations?: SourceDeclarationState;
}

interface EntryRecoverySnapshot {
  id: string;
  code: string;
  /** Config inputs the state was resolved from; undefined when it must not be reused. */
  signature: string | undefined;
  packagePresetDependencies: string[];
  packagePresetSpecifiers: string[];
  state: EntryGeneratorSnapshot;
}

/**
 * Signature of the files and `@source` declarations an entry state was resolved
 * from. With `resolvedAfter`, the stored declarations are used as read and a
 * file changed since then makes the state unreusable (undefined).
 */
async function entryConfigSignature(state: EntryGeneratorSnapshot, resolvedAfter?: number): Promise<string | undefined> {
  const files: string[] = [];
  for (const source of state.sources) {
    let stats: ReturnType<typeof statSync>;
    try {
      stats = statSync(source, { throwIfNoEntry: false });
    } catch {
      return undefined;
    }
    if (stats && resolvedAfter !== undefined && Math.max(stats.mtimeMs, stats.ctimeMs) >= resolvedAfter) return undefined;
    files.push(stats ? `${stats.mtimeMs}:${stats.ctimeMs}:${stats.size}:${stats.ino}` : "missing");
  }
  const { probeSourceDeclarations } = await import("@teacss/config/internal/source-scan");
  const declarations = await probeSourceDeclarations(state.declarations, resolvedAfter !== undefined);
  return JSON.stringify([files, declarations.signature]);
}

async function entrySourcePatterns(generator: TeacssGenerator): Promise<{ includes: string[]; excludes: string[] }> {
  const configured = generator.config.content?.filesystem;
  const globs = configured ?? (await import("@teacss/runtime")).defaultFilesystemGlobs;
  return {
    includes: globs.filter((source) => !source.startsWith("!")),
    excludes: [...globs.filter((source) => source.startsWith("!")).map((source) => source.slice(1)), ...(configured === undefined ? DEFAULT_SOURCE_IGNORE : [])],
  };
}

async function generateEntryCssWithState(entryCss: string, options: GenerateEntryCssOptions, state: EntryGeneratorSnapshot): Promise<{ css: string; files: string[]; matched: number; unknown: string[]; hasPreset: boolean }> {
  const { spliceEntry } = await import("@teacss/directives");
  // Use the resolved graph: imported directives have already been rebased and
  // a recovered generator must keep the source configuration it resolved with.
  const { includes, excludes } = await entrySourcePatterns(state.generator);
  const { files, sources } = options.contents ? { files: [], sources: options.contents } : options.readSources ? await options.readSources(includes, excludes) : { files: [], sources: [] };
  const result = await generateSources(state.generator, files, sources);
  return {
    css: spliceEntry(entryCss, result.getLayers() || ""),
    files,
    matched: result.matched.size,
    unknown: state.unknown,
    hasPreset: state.hasPreset,
  };
}

/**
 * Optimize CSS with lightningcss: minify + vendor prefixing. Targets come from
 * `targets`, else the given `browserslist`, else a sensible default. `errorRecovery`
 * skips any single malformed rule instead of failing the build.
 */
export async function optimize(css: string, { minify = true, targets, browserslist }: { minify?: boolean; targets?: Targets; browserslist?: string[] } = {}): Promise<{ css: string; skipped: number }> {
  const { transform, browserslistToTargets, Features } = await import("lightningcss");
  const { prepareEasingStylesheet } = await import("@teacss/directives/internal/easing");
  const resolvedTargets = targets ?? (browserslist?.length ? browserslistToTargets(browserslist) : DEFAULT_TARGETS);
  const protectedAll = protectVariableAllDeclarations(prepareEasingStylesheet(css));
  const out = transform({
    filename: "teacss.css",
    code: Buffer.from(protectedAll.css),
    minify,
    errorRecovery: true,
    targets: resolvedTargets,
    // Lightning CSS's :lang() approximation loses explicit and nested dir.
    // https://lightningcss.dev/transpilation.html#dir-selector
    exclude: Features.DirSelector,
  });
  return { css: protectedAll.restore(out.code.toString()), skipped: out.warnings?.length ?? 0 };
}

const variableAllDeclarationRE = /(^|[;{])((?:\s|\/\*[\s\S]*?\*\/)*)all((?:\s|\/\*[\s\S]*?\*\/)*):((?:\s|\/\*[\s\S]*?\*\/)*)(?=(?:var|env)\()/gi;

/** Work around Lightning CSS rejecting valid substitution functions on `all`. */
function protectVariableAllDeclarations(css: string): { css: string; restore: (output: string) => string } {
  let placeholder = "--teacss-optimized-all";
  while (css.includes(placeholder)) placeholder += "-x";
  const protectedCss = css.replace(variableAllDeclarationRE, (_match, boundary, before, between, after) => `${boundary}${before}${placeholder}${between}:${after}`);
  return { css: protectedCss, restore: (output) => output.replaceAll(placeholder, "all") };
}

/** Whether to minify, from Rsbuild's `output.minify` config + build mode. */
export function resolveMinify(minify: Minify | undefined, isProd: boolean): boolean {
  if (typeof minify === "boolean" || minify == null) return (minify ?? true) && isProd;
  return minify.css !== false && (minify.css === "always" || isProd);
}

/** Resolve the config (inline `config`, or discovered from `cwd`/`configPath`) and build a generator. */
async function resolveGenerator(options: TeacssGenerateOptions): Promise<TeacssGenerator> {
  return (await resolveGeneratorWithSources(options)).generator;
}

type ConfigLoader = (cwd?: string, configOrPath?: string | UserConfig) => Promise<{ config: UserConfig; sources: string[] }>;

async function resolveGeneratorWithSources(options: TeacssGenerateOptions, loadConfig?: ConfigLoader, additionalSafelist: string[] = []): Promise<GeneratorSnapshot> {
  const { cwd = process.cwd(), configPath, config } = options;
  const { createGenerator } = await import("@teacss/core");
  const loader = loadConfig ?? (await import("@teacss/config")).createRecoveryConfigLoader<UserConfig>();
  const resolved = config ? { config, sources: [] } : await loader(cwd, configPath);
  const mergedConfig = additionalSafelist.length ? { ...resolved.config, safelist: [...(resolved.config.safelist ?? []), ...additionalSafelist] } : resolved.config;
  return { generator: await createGenerator(mergedConfig, { engine: "auto" }), sources: resolved.sources };
}

/** Build the generator for an entry from the current transform input, not a possibly stale file on disk. */
async function resolveEntryGenerator(entryCss: string, base: string, entryFile?: string): Promise<EntryGeneratorSnapshot> {
  const [{ resolveEntryConfig }, { sourceDeclarationStateOf }, { createGenerator }] = await Promise.all([import("@teacss/config"), import("@teacss/config/internal/source-scan"), import("@teacss/core")]);
  const resolved = await resolveEntryConfig(entryCss, base, entryFile);
  const { config, sources, unknown } = resolved;
  return {
    generator: await createGenerator(config, { engine: "auto" }),
    sources,
    unknown,
    declarations: sourceDeclarationStateOf(resolved),
    hasPreset: Boolean(config.presets?.length),
    hasEntryConfig: Boolean(config.presets?.length || config.content || config.shortcuts || Object.keys(config.theme ?? {}).length || unknown.length),
    safelist: (config.safelist ?? []).filter((token): token is string => typeof token === "string"),
  };
}

/**
 * Inline `@apply` / `@screen` / `theme()` / `icon()` in one CSS file via the
 * directives transformer. Fast-bails internally when none are present, so the
 * returned string is byte-identical for ordinary CSS.
 */
async function applyDirectives(code: string, id: string | undefined, generator: TeacssGenerator): Promise<string> {
  const [{ transformDirectives }, { default: MagicString }] = await Promise.all([import("@teacss/directives"), import("magic-string")]);
  const s = new MagicString(code);
  await transformDirectives(s, generator, {}, id);
  return s.toString();
}

/**
 * Inline `@apply` (+ `@screen` / `theme()` / `icon()`) in a CSS string, resolving
 * tokens against the config (inline `config`, or discovered from `cwd`/`configPath`).
 * The programmatic form of the plugin's per-`.css` pass; fast-bails to a
 * byte-identical string when the input has none of those directives.
 */
export async function transformCss(code: string, options: TeacssGenerateOptions = {}, id?: string): Promise<string> {
  if (!hasDirectiveSyntax(code)) return code;
  return applyDirectives(code, id, await resolveGenerator(options));
}

/**
 * Rsbuild plugin: replace the `@teacss` directive in a CSS entry with generated
 * utilities, optimized with lightningcss, and inline `@apply` in any `.css`.
 * PostCSS-free.
 *
 * - Leaves production optimization (minify + prefix) to Rspack's lightningcss
 *   loader and minimizer; runs its own pass only when those are off or
 *   `optimize`/`targets` asks for it. Development emits the raw layers.
 * - Registers scanned files as build dependencies, so editing content re-runs
 *   generation in watch/dev mode.
 * - `@apply` (+ `@screen`/`theme()`/`icon()`) is inlined in every `.css`
 *   (fast-bailed), configurable via `apply`.
 */
export function pluginTeacss(options: TeacssPluginOptions = {}): RsbuildPlugin {
  const { optimize: optimizeOption, targets: targetsOption, test = /index\.css$/, apply: applyOption, ...generateOptions } = options;
  const applyEnabled = applyOption !== false;
  const applyTest = (typeof applyOption === "object" && applyOption.test) || CSS_FILE_RE;

  return {
    name: "teacss",
    setup(api) {
      api.modifyRspackConfig((config) => {
        config.plugins ??= [];
        config.plugins.push(new BundledFontsPlugin());
      });
      // Rsbuild 2 also processes generated CSS with its own Lightning CSS
      // loader; its CSS minimizer inherits these options. Keep both paths exact.
      api.modifyRsbuildConfig((config, { mergeRsbuildConfig }) => mergeRsbuildConfig({ tools: { lightningcssLoader: { exclude: { dirSelector: true } } } }, config));

      // Loaders execute right to left. Protect compiled declarations after
      // preprocessors/PostCSS and before either native Lightning CSS pass.
      // Include the guard in css-loader's imported-file pipeline as well.
      api.modifyBundlerChain({
        order: "post",
        handler(chain, { CHAIN_ID, environment }) {
          const config = environment.config;
          if (config.tools.lightningcssLoader === false && !resolveMinify(config.output.minify, config.mode === "production")) return;
          const loader = fileURLToPath(new URL(import.meta.url.endsWith(".ts") ? "./easing-loader.ts" : "./easing-loader.js", import.meta.url));
          type Rule = ReturnType<typeof chain.module.rule> | ReturnType<ReturnType<typeof chain.module.rule>["rule"]>;
          // Sass/Less plugins clone the CSS rule in their normal hooks. Visit
          // existing branches afterwards, including their nested oneOf rules.
          const rules: Rule[] = [...chain.module.rules.values()];
          for (const rule of rules) {
            rules.push(...rule.rules.values(), ...rule.oneOfs.values());
            if (!rule.uses.has(CHAIN_ID.USE.CSS)) continue;
            const inherited = rule.uses.has("teacss-easing");
            const before = rule.uses.has(CHAIN_ID.USE.LIGHTNINGCSS) ? CHAIN_ID.USE.LIGHTNINGCSS : CHAIN_ID.USE.CSS;
            rule.use("teacss-easing").loader(loader).after(before);
            if (!inherited) {
              rule.use(CHAIN_ID.USE.CSS).tap((options) => {
                const current = options as { importLoaders?: number };
                return { ...current, importLoaders: (current.importLoaders ?? 0) + 1 };
              });
            }
          }
        },
      });

      // Each Rsbuild setup and environment owns its lazy @apply generator.
      let configLoader: Promise<ConfigLoader> | undefined;
      const getConfigLoader = () => (configLoader ??= import("@teacss/config").then(({ createRecoveryConfigLoader }) => createRecoveryConfigLoader<UserConfig>()));
      const applyGenerators = new Map<string, Promise<GeneratorSnapshot>>();
      const entryAttempts = new Map<string, Promise<EntryGeneratorSnapshot>>();
      const lastEntryGenerators = new Map<string, EntryRecoverySnapshot>();
      const getApplyGenerator = (environment: string) => {
        const existing = applyGenerators.get(environment);
        if (existing) return existing;
        const generator = getConfigLoader().then((loadConfig) => resolveGeneratorWithSources(generateOptions, loadConfig));
        applyGenerators.set(environment, generator);
        return generator;
      };

      api.onBeforeEnvironmentCompile(({ environment }) => {
        applyGenerators.delete(environment.name);
        entryAttempts.delete(environment.name);
      });

      // One transform over CSS: all `.css` when @apply is on (a superset that still
      // covers the entry even if `apply.test` narrows the scope), else just the
      // entry. Ordinary non-entry CSS returns before config resolution; directive
      // candidates get the @apply pass, and the entry also gets `@teacss` spliced.
      api.transform({ test: applyEnabled ? [CSS_FILE_RE, test] : test }, async ({ code, environment, addDependency, addMissingDependency, addContextDependency, resourcePath }) => {
        const path = resourcePath || "";
        const entryCandidate = matches(test, path);
        const hasDirectives = applyEnabled && hasDirectiveSyntax(code);
        const applyCandidate = hasDirectives && matches(applyTest, path);
        if (!entryCandidate && !applyCandidate) return code;

        const { parseEntry, scanTopLevelAtRules, diagnoseEntry } = await import("@teacss/config");
        const entry = entryCandidate ? parseEntry(code) : undefined;
        // Entry = the configured entry file carrying an exact, top-level
        // `@teacss;` placeholder outside comments, strings, and nested CSS.
        const isEntry = entry?.hasTeacss === true;
        if (!isEntry && !applyCandidate) return code;
        const hasDirectEntryConfig = Boolean(entry && (diagnoseEntry(code).length || entry.rolePalettes || entry.presets.length > 0 || entry.sources.length > 0 || entry.custom.length > 0 || entry.shortcuts.length > 0));
        const hasImports = isEntry && scanTopLevelAtRules(code).some((rule) => rule.name === "import" && rule.terminator === ";");
        const hasEntryConfig = hasDirectEntryConfig || hasImports;
        const entryBase = dirname(resourcePath || `${generateOptions.cwd ?? process.cwd()}/index.css`);
        const entryId = resourcePath || resolve(entryBase, "index.css");
        for (const source of entry?.sources ?? []) {
          if (!source.exclude) addConfigDependency(sourceWatchTarget(entryBase, source.glob), addDependency, addMissingDependency, addContextDependency);
        }
        const currentPackagePresetSpecifiers = packagePresetSpecifiers(entry?.presets ?? []);
        let entryGenerator: Promise<EntryGeneratorSnapshot> | undefined;
        let resolvedEntryGenerator: EntryGeneratorSnapshot | undefined;
        let resolvedPackagePresetDependencies: string[] | undefined;
        let resolvedSignature: string | undefined;
        // The entry is reprocessed whenever its config or a scanned source changes.
        // Reuse the last generator while the entry text and its config inputs are
        // unchanged; otherwise replace this environment's @apply generator so this
        // and subsequent non-entry files resolve against the fresh config.
        if (isEntry) {
          if (hasEntryConfig) {
            const reusableEntryGenerator = async () => {
              const previous = lastEntryGenerators.get(environment.name);
              if (previous?.id !== entryId || previous.code !== code || previous.signature === undefined) return;
              if ((await entryConfigSignature(previous.state)) !== previous.signature) return;
              resolvedSignature = previous.signature;
              return previous.state;
            };
            entryGenerator = reusableEntryGenerator()
              .then(async (reused) => {
                if (reused) return (resolvedEntryGenerator = reused);
                const resolvedAfter = Date.now();
                let state = await resolveEntryGenerator(code, entryBase, entryId);
                // Ordinary imports do not replace programmatic/discovered
                // configuration. Imported safelists still augment that config.
                const usesFallback = !hasDirectEntryConfig && !state.hasEntryConfig;
                if (usesFallback) {
                  const fallback = await resolveGeneratorWithSources(generateOptions, await getConfigLoader(), state.safelist);
                  state = {
                    ...state,
                    generator: fallback.generator,
                    sources: [...state.sources, ...fallback.sources],
                    hasPreset: Boolean(fallback.generator.config.presets.length),
                    scanBase: fallback.sources[0] ? dirname(fallback.sources[0]) : (generateOptions.cwd ?? process.cwd()),
                  };
                }
                resolvedEntryGenerator = {
                  ...state,
                  sources: Array.from(new Set([entryId, ...state.sources])),
                };
                // The signature does not cover the discovered config's own declarations.
                if (!usesFallback) resolvedSignature = await entryConfigSignature(resolvedEntryGenerator, resolvedAfter);
                return resolvedEntryGenerator;
              })
              .catch(async (error) => {
                const { getConfigSourcesFromError } = await import("@teacss/config");
                const failureSources = getConfigSourcesFromError(error);
                for (const source of failureSources) addConfigDependency(source, addDependency, addMissingDependency, addContextDependency);
                const previous = lastEntryGenerators.get(environment.name);
                if (!previous || previous.id !== entryId) throw error;
                const sources = Array.from(new Set([...previous.state.sources, ...failureSources]));
                api.logger.warn(`@teacss/rsbuild: keeping the last valid config for ${entryId} while its preset graph is invalid`);
                return sources.length === previous.state.sources.length ? previous.state : { ...previous.state, sources };
              });
            entryAttempts.set(environment.name, entryGenerator);
            if (applyEnabled) applyGenerators.set(environment.name, entryGenerator);
            else applyGenerators.delete(environment.name);
          } else if (entry.safelist.length > 0) {
            const { expandClassGroups, splitClassTokens } = await import("@teacss/core");
            const safelist = entry.safelist.flatMap((tokens) => splitClassTokens(expandClassGroups(tokens)));
            const generator = getConfigLoader().then((loadConfig) => resolveGeneratorWithSources(generateOptions, loadConfig, safelist));
            applyGenerators.set(environment.name, generator);
            entryAttempts.delete(environment.name);
            lastEntryGenerators.delete(environment.name);
          } else {
            applyGenerators.delete(environment.name);
            entryAttempts.delete(environment.name);
            lastEntryGenerators.delete(environment.name);
          }
        }

        const commitEntryGenerator = () => {
          if (resolvedEntryGenerator && resolvedPackagePresetDependencies && entryGenerator && entryAttempts.get(environment.name) === entryGenerator) {
            lastEntryGenerators.set(environment.name, {
              id: entryId,
              code,
              signature: resolvedSignature,
              packagePresetDependencies: resolvedPackagePresetDependencies,
              packagePresetSpecifiers: currentPackagePresetSpecifiers,
              state: resolvedEntryGenerator,
            });
          }
        };

        // Inline `@apply` (+ `@screen`/`theme()`/`icon()`) in each lexical
        // candidate, including the entry itself before its splice.
        let working = code;
        let activeGenerator: GeneratorSnapshot | undefined;
        if (hasDirectives && (isEntry || applyCandidate)) {
          try {
            activeGenerator = await getApplyGenerator(environment.name);
          } catch (error) {
            if (!entryGenerator) {
              const { getConfigSourcesFromError } = await import("@teacss/config");
              for (const source of getConfigSourcesFromError(error)) addConfigDependency(source, addDependency, addMissingDependency, addContextDependency);
            }
            throw error;
          }
          for (const source of activeGenerator.sources) addConfigDependency(source, addDependency, addMissingDependency, addContextDependency);
          working = await applyDirectives(code, path, activeGenerator.generator);
        }

        // Non-entry `.css`: done after the @apply pass.
        if (!isEntry) return working === code ? code : { code: working };

        let replaced: string;
        let utilities: number;
        let files: string[];
        let unknown: string[] = [];
        let hasPreset = true;
        let presetDependencies: string[] = [];

        // Entry-owned preset/source/custom/shortcut directives use the inline
        // path; a safelist-only entry augments the programmatic/discovered config.
        if (hasEntryConfig) {
          const state = entryGenerator ? await entryGenerator : await resolveEntryGenerator(working, entryBase, entryId);
          const scanBase = state.scanBase ?? entryBase;
          for (const source of (await entrySourcePatterns(state.generator)).includes) {
            addConfigDependency(sourceWatchTarget(scanBase, source), addDependency, addMissingDependency, addContextDependency);
          }
          ({ css: replaced, files, matched: utilities, unknown, hasPreset } = await generateEntryCssWithState(working, { base: entryBase, contents: generateOptions.contents, readSources: makeReadSources(scanBase, generateOptions.ignore) }, state));
          try {
            resolvedPackagePresetDependencies = packagePresetDependencies(currentPackagePresetSpecifiers, entryBase);
          } catch (error) {
            const previous = lastEntryGenerators.get(environment.name);
            const canRecover = previous?.id === entryId && sameSpecifiers(previous.packagePresetSpecifiers, currentPackagePresetSpecifiers) && previous.packagePresetDependencies.some((source) => !statSync(source, { throwIfNoEntry: false }));
            if (!canRecover) throw error;
            resolvedPackagePresetDependencies = previous.packagePresetDependencies;
            api.logger.warn(`@teacss/rsbuild: keeping the last valid package preset dependencies for ${entryId} while package entries are unavailable`);
          }
          presetDependencies = Array.from(new Set([...resolvedPackagePresetDependencies, ...state.sources]));
        } else {
          activeGenerator ??= await getApplyGenerator(environment.name);
          const out = await generateWithGenerator(generateOptions, activeGenerator.generator, undefined, activeGenerator.sources);
          const { spliceEntry } = await import("@teacss/directives");
          replaced = spliceEntry(working, out.css);
          utilities = out.utilities;
          files = out.files;
          presetDependencies = activeGenerator.sources;
        }

        // No implicit default preset: an entry with no `@presets` generates nothing.
        // Prompt the user to declare one rather than silently emitting empty CSS.
        if (!hasPreset) api.logger.warn(`@teacss/rsbuild: ${resourcePath || "entry"} declares no @presets — no utilities generated. Add one, e.g. \`@presets "standard";\``);

        // Report @custom declarations rejected by namespace / color-step mapping.
        if (unknown.length) api.logger.warn(`@teacss/rsbuild: ${unknown.length} @custom var(s) not registered (unknown namespace / illegal color step): ${unknown.join(", ")}`);

        // Watch the scanned content — editing any of it re-runs this transform.
        for (const file of files) addDependency(file);
        // Presets are loaded outside Rspack's module graph. Register their entry
        // files explicitly so a package rebuild also regenerates the entry CSS.
        for (const file of presetDependencies) addConfigDependency(file, addDependency, addMissingDependency, addContextDependency);

        const isProd = (environment.config.mode ?? process.env.NODE_ENV) === "production";

        // Rspack's lightningcss loader and CSS minimizer run on this output next, with the
        // environment's browserslist targets and errorRecovery.
        const nativeOptimizes = targetsOption === undefined && environment.config.tools?.lightningcssLoader !== false && resolveMinify(environment.config.output.minify, isProd);
        if (!(optimizeOption ?? (isProd && !nativeOptimizes))) {
          api.logger.info(`@teacss/rsbuild: ${utilities} utilities (${isProd ? "optimized by Rspack" : "dev, unoptimized"}) → ${(replaced.length / 1024).toFixed(1)}KB`);
          commitEntryGenerator();
          return { code: replaced };
        }

        const minify = typeof optimizeOption === "object" && optimizeOption.minify !== undefined ? optimizeOption.minify : resolveMinify(environment.config.output.minify, isProd);
        const { css, skipped } = await optimize(replaced, { minify, targets: targetsOption, browserslist: environment.browserslist });
        api.logger.info(`@teacss/rsbuild: ${utilities} utilities${skipped ? `, ${skipped} skipped` : ""} → ${(css.length / 1024).toFixed(1)}KB`);
        commitEntryGenerator();
        return { code: css };
      });
    },
  };
}
