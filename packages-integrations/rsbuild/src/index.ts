// Rsbuild integration for TeaCSS — the PostCSS-free build path: scan content,
// generate utilities through @teacss/core, optimize with lightningcss (minify +
// vendor prefixing). The core engine has no PostCSS dependency, so nothing here
// touches PostCSS.
//
// Engine / lightningcss / tinyglobby are imported *dynamically* inside the async
// functions: rsbuild loads its config via jiti (CJS), which can't resolve these
// workspace ESM packages at config-load — but the functions run under the real
// runtime, where they resolve. Type-only imports below are erased, so they never
// hit jiti.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, isAbsolute, resolve } from "node:path";
import process from "node:process";
import type { Minify, RsbuildPlugin } from "@rsbuild/core";
import type { TeacssGenerator, UserConfig } from "@teacss/core";
import type { Targets } from "lightningcss";

// Matches any file the bundler treats as CSS (incl. `.module.css`, `x.css?inline`)
// — the default scope for the `@apply` pass. Mirrors core's `cssIdRE` (kept local
// so the rsbuild config loader, which runs under jiti, needs no engine import).
const CSS_FILE_RE = /\.(css|postcss|sass|scss|less|stylus|styl)(\?|$)/;

// lightningcss encodes a browser version as major<<16 | minor<<8. Fallback when
// the environment has no browserslist.
const v = (maj: number, min = 0): number => (maj << 16) | (min << 8);
export const DEFAULT_TARGETS: Targets = { safari: v(14), chrome: v(90), firefox: v(88), edge: v(90) };

const DEFAULT_IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/storybook-static/**"];

async function readSourceFile(file: string): Promise<string> {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
    throw error;
  }
}

function matches(pattern: RegExp, value: string): boolean {
  pattern.lastIndex = 0;
  const matched = pattern.test(value);
  pattern.lastIndex = 0;
  return matched;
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
   * @default optimize in production, skip in development.
   */
  optimize?: boolean | { minify?: boolean };
  /** lightningcss targets override. @default derived from the environment's browserslist. */
  targets?: Targets;
  /** Which CSS entry carries the `@teacss` directive. @default /index\.css$/ */
  test?: RegExp;
  /**
   * Inline `@apply` (plus `@screen` / `theme()` / `icon()`) in `.css` files —
   * `@apply p:4 radius:2x;` inside a rule becomes the resolved declarations,
   * conditioned tokens (`@apply p:4@hover`) become host-scoped rules. The
   * transformer fast-bails on files with none of these, so scanning every `.css`
   * is cheap. `false` disables it; `{ test }` narrows the scope (default: all CSS).
   * @default enabled, scope = all `.css`
   */
  apply?: boolean | { test?: RegExp };
}

/** Read every matched file; tolerate a file deleted between globbing and reading. */
async function readContent(cwd: string, globs: string[], ignore: string[]): Promise<{ files: string[]; sources: string[] }> {
  const { glob } = await import("tinyglobby");
  const files = await glob(globs, { cwd, absolute: true, ignore });
  const sources = await Promise.all(files.map(readSourceFile));
  return { files, sources };
}

async function generateSources(generator: TeacssGenerator, files: string[], sources: string[]) {
  if (!files.length) return generator.generate(sources.join("\n"));

  const extracted = await Promise.all(sources.map((source, index) => generator.applyExtractors(source, files[index], new Set<string>())));
  const tokens = new Set<string>();
  for (const fileTokens of extracted) {
    for (const token of fileTokens) tokens.add(token);
  }
  return generator.generate(tokens);
}

/**
 * Scan content (or use inline `contents`) and generate the utilities used.
 * Returns the raw layered CSS (preflight vars + utilities, no optimization),
 * the match count, and the absolute paths scanned (for watch registration).
 */
export async function generate(options: TeacssGenerateOptions = {}): Promise<{ css: string; utilities: number; files: string[] }> {
  const { cwd = process.cwd(), contents, ignore = DEFAULT_IGNORE } = options;
  const [{ defaultFilesystemGlobs }, generator] = await Promise.all([import("@teacss/runtime"), resolveGenerator(options)]);

  const globs = generator.config.content?.filesystem ?? defaultFilesystemGlobs;
  const { files, sources } = contents ? { files: [], sources: contents } : await readContent(cwd, globs, ignore);

  const result = await generateSources(generator, files, sources);
  return { css: result.getLayers() || "", utilities: result.matched.size, files };
}

/** Build a `readSources` that scans `@source` include/exclude globs relative to the entry dir. */
export function makeReadSources(base: string, ignore: string[] = DEFAULT_IGNORE) {
  return async (includes: string[], excludes: string[]): Promise<{ files: string[]; sources: string[] }> => {
    const { glob } = await import("tinyglobby");
    const files = await glob(includes, { cwd: base, absolute: true, ignore: [...excludes, ...ignore] });
    const sources = await Promise.all(files.map(readSourceFile));
    return { files, sources };
  };
}

async function presetDependenciesFromEntry(entryCss: string, base: string): Promise<string[]> {
  const { parseEntry } = await import("@teacss/config");
  const require = createRequire(resolve(base, "_"));

  return parseEntry(entryCss).presets.map((specifier) => {
    if (specifier.startsWith(".") || isAbsolute(specifier)) return resolve(base, specifier);
    return require.resolve(specifier);
  });
}

export interface GenerateEntryCssOptions {
  /** Entry file directory — base for `@preset` relative specifiers and `@source` globs. */
  base: string;
  /** Read scanned content for include/exclude globs. Omit when `contents` is given. */
  readSources?: (includes: string[], excludes: string[]) => Promise<{ files: string[]; sources: string[] }>;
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
  const { generateEntry, spliceEntry } = await import("@teacss/directives");
  const { layers, files, matched, unknown, hasPreset } = await generateEntry(entryCss, options);
  return { css: spliceEntry(entryCss, layers), files, matched, unknown, hasPreset };
}

/**
 * Optimize CSS with lightningcss: minify + vendor prefixing. Targets come from
 * `targets`, else the given `browserslist`, else a sensible default. `errorRecovery`
 * skips any single malformed rule instead of failing the build.
 */
export async function optimize(css: string, { minify = true, targets, browserslist }: { minify?: boolean; targets?: Targets; browserslist?: string[] } = {}): Promise<{ css: string; skipped: number }> {
  const { transform, browserslistToTargets } = await import("lightningcss");
  const resolvedTargets = targets ?? (browserslist?.length ? browserslistToTargets(browserslist) : DEFAULT_TARGETS);
  const out = transform({ filename: "teacss.css", code: Buffer.from(css), minify, errorRecovery: true, targets: resolvedTargets });
  return { css: out.code.toString(), skipped: out.warnings?.length ?? 0 };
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

async function resolveGeneratorWithSources(options: TeacssGenerateOptions): Promise<{ generator: TeacssGenerator; sources: string[] }> {
  const { cwd = process.cwd(), configPath, config } = options;
  const [{ createRecoveryConfigLoader }, { createGenerator }] = await Promise.all([import("@teacss/config"), import("@teacss/core")]);
  const resolved = config ? { config, sources: [] } : await createRecoveryConfigLoader()(cwd, configPath);
  return { generator: await createGenerator(resolved.config), sources: resolved.sources };
}

/** Build the generator for an entry from the current transform input, not a possibly stale file on disk. */
async function resolveEntryGenerator(entryCss: string, base: string): Promise<TeacssGenerator> {
  const [{ resolveEntryConfig }, { createGenerator }] = await Promise.all([import("@teacss/config"), import("@teacss/core")]);
  const { config } = await resolveEntryConfig(entryCss, base);
  return createGenerator(config);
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
  return applyDirectives(code, id, await resolveGenerator(options));
}

/**
 * Rsbuild plugin: replace the `@teacss` directive in a CSS entry with generated
 * utilities, optimized with lightningcss, and inline `@apply` in any `.css`.
 * PostCSS-free.
 *
 * - Optimizes (minify + prefix) in production, skips it in development for fast
 *   rebuilds — overridable via `optimize`.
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
      // Each Rsbuild setup and environment owns its lazy @apply generator.
      const applyGenerators = new Map<string, Promise<{ generator: TeacssGenerator; sources: string[] }>>();
      const getApplyGenerator = (environment: string) => {
        const existing = applyGenerators.get(environment);
        if (existing) return existing;
        const generator = resolveGeneratorWithSources(generateOptions);
        applyGenerators.set(environment, generator);
        return generator;
      };

      api.onBeforeEnvironmentCompile(({ environment }) => {
        applyGenerators.delete(environment.name);
      });

      // One transform over CSS: all `.css` when @apply is on (a superset that still
      // covers the entry even if `apply.test` narrows the scope), else just the
      // entry. Every matched file gets the @apply pass (fast-bailed); the entry
      // additionally gets its `@teacss` spliced with generated utilities.
      api.transform({ test: applyEnabled ? CSS_FILE_RE : test }, async ({ code, environment, addDependency, resourcePath }) => {
        const path = resourcePath || "";
        const { parseEntry } = await import("@teacss/config");
        const entry = matches(test, path) ? parseEntry(code) : undefined;
        // Entry = the configured entry file carrying an exact, top-level
        // `@teacss;` placeholder outside comments, strings, and nested CSS.
        const isEntry = entry?.hasTeacss === true;
        const hasEntryConfig = Boolean(entry && (entry.presets.length > 0 || entry.sources.length > 0 || entry.custom.length > 0));
        const entryBase = dirname(resourcePath || `${generateOptions.cwd ?? process.cwd()}/index.css`);
        // The entry is (re)processed whenever its config (the entry CSS) changes —
        // replace this environment's @apply generator so this and subsequent
        // non-entry files resolve against the fresh config in watch/dev.
        if (isEntry) {
          if (applyEnabled && hasEntryConfig) {
            applyGenerators.set(
              environment.name,
              resolveEntryGenerator(code, entryBase).then((generator) => ({ generator, sources: resourcePath ? [resourcePath] : [] })),
            );
          } else applyGenerators.delete(environment.name);
        }

        // Inline `@apply` (+ `@screen`/`theme()`/`icon()`) — every in-scope file,
        // plus the entry itself before its splice. Fast-bail keeps it cheap.
        let working = code;
        if (applyEnabled && (isEntry || matches(applyTest, path))) {
          const { generator, sources } = await getApplyGenerator(environment.name);
          for (const source of sources) addDependency(source);
          working = await applyDirectives(code, path, generator);
        }

        // Non-entry `.css`: done after the @apply pass.
        if (!isEntry) return working === code ? code : { code: working };

        let replaced: string;
        let utilities: number;
        let files: string[];
        let unknown: string[] = [];
        let hasPreset = true;
        let presetDependencies: string[] = [];

        // Inline path when the entry carries config directives (@preset/@source/
        // @custom); otherwise resolve config via @teacss/config entry discovery.
        if (hasEntryConfig) {
          ({ css: replaced, files, matched: utilities, unknown, hasPreset } = await generateEntryCss(working, { base: entryBase, readSources: makeReadSources(entryBase, generateOptions.ignore) }));
          presetDependencies = await presetDependenciesFromEntry(working, entryBase);
        } else {
          const out = await generate(generateOptions);
          const { spliceEntry } = await import("@teacss/directives");
          replaced = spliceEntry(working, out.css);
          utilities = out.utilities;
          files = out.files;
        }

        // No implicit default preset: an entry with no `@preset` generates nothing.
        // Prompt the user to declare one rather than silently emitting empty CSS.
        if (!hasPreset) api.logger.warn(`@teacss/rsbuild: ${resourcePath || "entry"} declares no @preset — no utilities generated. Add one, e.g. \`@preset "@teacss/preset-standard";\``);

        // @custom vars whose prefix matched no namespace (or an illegal color step)
        // were emitted to :root but not registered — surface them at build time.
        if (unknown.length) api.logger.warn(`@teacss/rsbuild: ${unknown.length} @custom var(s) not registered (unknown namespace / illegal color step): ${unknown.join(", ")}`);

        // Watch the scanned content — editing any of it re-runs this transform.
        for (const file of files) addDependency(file);
        // Presets are loaded outside Rspack's module graph. Register their entry
        // files explicitly so a package rebuild also regenerates the entry CSS.
        for (const file of presetDependencies) addDependency(file);

        const isProd = (environment.config.mode ?? process.env.NODE_ENV) === "production";

        // Default: optimize in prod, skip in dev. Skipping emits the raw layers (fast,
        // and tolerant of demo CSS lightningcss would reject — the browser ignores it).
        if (!(optimizeOption ?? isProd)) {
          api.logger.info(`@teacss/rsbuild: ${utilities} utilities (dev, unoptimized) → ${(replaced.length / 1024).toFixed(1)}KB`);
          return { code: replaced };
        }

        const minify = typeof optimizeOption === "object" && optimizeOption.minify !== undefined ? optimizeOption.minify : resolveMinify(environment.config.output.minify, isProd);
        const { css, skipped } = await optimize(replaced, { minify, targets: targetsOption, browserslist: environment.browserslist });
        api.logger.info(`@teacss/rsbuild: ${utilities} utilities${skipped ? `, ${skipped} skipped` : ""} → ${(css.length / 1024).toFixed(1)}KB`);
        return { code: css };
      });
    },
  };
}
