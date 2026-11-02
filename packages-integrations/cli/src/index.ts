import { existsSync, promises as fs, watch as watchFileSystem } from "node:fs";
import process from "node:process";
import { createSourceDeclarationCheck, planSourceWatches, probeSourceDeclarations, SourceWatchRegistry, scanSourceFiles, sourceDeclarationMemberPaths, sourceDeclarationStateOf, sourceDeclarationWatchTargets } from "@teacss/config/internal/source-scan";
import type { ResolvedConfig, UserConfig } from "@teacss/core";
import { hash, toArray } from "@teacss/core";
import transformerDirectives from "@teacss/directives";
import { createContext } from "@teacss/runtime";
import { writeBundledAssets } from "@teacss/runtime/internal/bundled-assets";
import { cyan, dim, green } from "colorette";
import { consola, createConsola } from "consola";
import { basename, dirname, normalize, relative, resolve } from "pathe";
import { version } from "../package.json";
import { debugDetailsTable } from "./debug";
import { PrettyError, reportError } from "./errors";
import { canRewriteFileEntry, createFileEntryCacheState, invalidateFileEntry, markFileEntryRewritten, type PreparedFileEntry, prepareFileEntries, releaseRemovedFileEntries } from "./file-entry-cache";
import type { CliOptions, CliWatchSession, FileEntryItem, ResolvedCliOptions } from "./types";
import { createBuildScheduler, createSerialTaskScheduler, getWatcher, isOutputFile, isWatchPathRelevant, planWatchRootReconciliation, resolveConfigWatchFiles, resolveExistingWatchRoots, resolveWatchFiles, waitForWatcherReady } from "./watcher";

export type { CliOptions, CliWatchSession } from "./types";

const FILE_READ_BATCH_SIZE = 32;
const declarationSnapshots = new WeakMap<object, ReturnType<typeof sourceDeclarationStateOf>>();

async function readFilesInOrder(files: readonly string[], consume: (file: string, code: string) => void) {
  for (let offset = 0; offset < files.length; offset += FILE_READ_BATCH_SIZE) {
    const batch = files.slice(offset, offset + FILE_READ_BATCH_SIZE);
    const results = await Promise.allSettled(batch.map((file) => fs.readFile(file, "utf-8")));
    for (let index = 0; index < results.length; index++) {
      const result = results[index]!;
      if (result.status === "rejected") {
        // Tolerate a file deleted between globbing and reading.
        if ((result.reason as NodeJS.ErrnoException | undefined)?.code === "ENOENT") continue;
        throw result.reason;
      }
      consume(batch[index]!, result.value);
    }
  }
}

async function applyStandalonePreset(ctx: ReturnType<typeof createContext>, preset: CliOptions["preset"]) {
  if (ctx.getConfigFileList().length) return;
  if (!preset) throw new PrettyError(`No TeaCSS CSS entry was found. Create an entry with an explicit @presets, or pass ${cyan("--preset standard")} for a standalone CLI build.`);

  const defaultPresets = {
    standard: async () => (await import("@teacss/preset-standard")).presetStandard(),
  };

  if (!Object.hasOwn(defaultPresets, preset)) throw new PrettyError(`Unknown preset "${preset}". Available preset: standard.`);
  await ctx.generator.setConfig({
    presets: [await defaultPresets[preset]()],
    transformers: [transformerDirectives()],
  });
}

// Keep option errors on the same promise boundary for initial builds and watched reloads.
async function resolveOptions(options: CliOptions, userConfig: ResolvedConfig, ctx: ResolvedCliOptions["ctx"]): Promise<ResolvedCliOptions> {
  const entries: ResolvedCliOptions["entries"] = [];

  if (options.patterns?.length) {
    entries.push({
      patterns: options.patterns,
      outFile: options.outFile ?? resolve(options.cwd!, "tea.css"),
      rewrite: options.rewrite ?? false,
      splitCss: options.splitCss ?? true,
    });
  }

  // Add entries from the resolved config's `cli.entry` (programmatic config only —
  // the CSS entry doesn't express CLI entries).
  const configEntries = toArray(userConfig.cli?.entry || []).map((entry) => ({
    ...entry,
    rewrite: entry.rewrite ?? options.rewrite ?? false,
    splitCss: entry.splitCss !== undefined ? entry.splitCss : (options.splitCss ?? true),
  }));
  entries.push(...configEntries);

  if (!entries.length) {
    throw new PrettyError(`No glob patterns provided. Pass them directly, e.g. ${cyan("teacss-cli <path/to/**/*>")}.`);
  }

  return {
    ...options,
    cwd: options.cwd!,
    entries,
    ctx,
    debug: options.debug || false,
  };
}

export async function initializeConfig(options: CliOptions) {
  const { cwd = process.cwd(), config: configPath, preset } = options;
  // Always register the directives transformer so `@apply` (+ `@screen`/`theme()`/
  // `icon()`) is inlined in `.css` — not only the no-config fallback path.
  // Diagnostics are opt-in: `--unmatched warn|error` flows into the context
  // defaults (an explicit config-file `unmatched` still wins).
  const ctx = createContext<UserConfig>(configPath, { transformers: [transformerDirectives()], ...(options.unmatched !== undefined ? { unmatched: options.unmatched } : {}) }, (result) => {
    declarationSnapshots.set(ctx, sourceDeclarationStateOf(result));
  });
  await ctx.updateRoot(cwd);
  await applyStandalonePreset(ctx, preset);

  return { ctx, config: ctx.generator.config };
}

/** Explain the resolved project without scanning sources or writing CSS. */
export async function checkProject(options: CliOptions) {
  const { cwd = process.cwd(), config: configPath, preset } = options;
  const ctx = createContext<UserConfig>(configPath, { transformers: [transformerDirectives()] });
  await ctx.updateRoot(cwd);
  if (!ctx.getConfigFileList().length && preset) await applyStandalonePreset(ctx, preset);

  const config = ctx.generator.config;
  const configFiles = ctx.getConfigFileList();
  const presets = config.presets.map((item) => item.name || "(anonymous)");
  const sources = config.content?.filesystem ?? [];
  const lines = ["TeaCSS project check", `Root: ${cwd}`, `Entry: ${configFiles[0] ?? "not found"}`, `Presets: ${presets.length ? presets.join(", ") : "none"}`, `Sources: ${sources.length ? sources.join(", ") : "implicit build-tool discovery"}`, `Rules: ${config.rulesSize}`, `Shortcuts: ${config.shortcuts.length}`];

  process.stdout.write(`${lines.join("\n")}\n`);
  if (!configFiles.length && !preset) throw new PrettyError(`No TeaCSS CSS entry was found. Create an entry with an explicit @presets, or pass ${cyan("--preset standard")} to inspect standalone CLI configuration.`);
  return { configFiles, presets, root: cwd, rules: config.rulesSize, shortcuts: config.shortcuts.length, sources };
}

const multiOutputRE = /^(.*)-([\da-z]{6})\.css$/;

/**
 * Whether this path is one of multi mode's own outputs.
 *
 * Deriving the output set from the sources present right now only recognises an
 * output while its origin still exists. Delete `one.css` and `one-6gigsf.css`
 * stops counting as an output, gets globbed back in as a *source*, and the build
 * emits `one-6gigsf-fqvaey.css` under a doubled `/* Source: *\/` header — a new
 * file in the source tree, re-emitted on every later build.
 *
 * The name carries its own proof: the suffix is a hash of the origin path, so
 * recompute it rather than asking whether the origin is still there.
 */
function isMultiOutputPath(file: string): boolean {
  const match = multiOutputRE.exec(file);
  return match !== null && hash(`${match[1]}.css`) === match[2];
}

async function parseEntries(options: ResolvedCliOptions, cache: Map<string, FileEntryItem[]>) {
  const newCache = new Map<string, FileEntryItem[]>();
  const reusableEntries = new Map<string, FileEntryItem[]>();
  const previousIds = new Set<string>();
  for (const item of cache.values()) {
    for (const entry of item) {
      previousIds.add(entry.id);
      let existing = reusableEntries.get(entry.id);
      if (!existing) {
        existing = [];
        reusableEntries.set(entry.id, existing);
      }
      existing.push(entry);
    }
  }

  for (const entry of options.entries) {
    const { outFile, rewrite } = entry;
    const unreadable = new Set<string>();
    const files = await scanSourceFiles(entry.patterns, { cwd: options.cwd, expandDirectories: false, onUnreadableDirectory: (directory) => unreadable.add(directory) });
    for (const directory of [...unreadable].sort()) consola.warn(`Could not list ${directory}; its files were not scanned.`);
    const singleKey = outFile.replace(/(\.css)?$/, "-merged.css");
    const resolvedOutFile = resolve(options.cwd, outFile);
    const resolvedSingleFile = resolve(options.cwd, singleKey);
    const isMultiOutput = entry.splitCss === "multi" ? isMultiOutputPath : () => false;
    const sourceFiles = files.filter((file) => file !== resolvedOutFile && file !== resolvedSingleFile && !isMultiOutput(file));
    const cssFiles = sourceFiles.filter((file) => file.endsWith(".css"));
    const otherFiles = sourceFiles.filter((file) => !file.endsWith(".css"));

    const addToCache = (file: string, code: string, key: string) => {
      let existing = newCache.get(key);
      if (!existing) {
        existing = [];
        newCache.set(key, existing);
      }
      const reusable = reusableEntries.get(file);
      const reusableIndex = reusable?.findIndex((item) => (item.code === code || item.rewrittenCode === code || item.pendingRewrittenCode === code) && item.rewrite === rewrite) ?? -1;
      const item = reusableIndex >= 0 ? reusable!.splice(reusableIndex, 1)[0]! : { id: file, code, rewrite };
      if (reusable?.length === 0) reusableEntries.delete(file);
      existing.push(item);
    };

    await readFilesInOrder(otherFiles, (file, code) => addToCache(file, code, outFile));
    await readFilesInOrder(cssFiles, (file, code) => {
      if (entry.splitCss === true) {
        addToCache(file, code, outFile);
      } else if (entry.splitCss === "single") {
        addToCache(file, code, singleKey);
      } else if (entry.splitCss === "multi") {
        const fileHash = hash(file);
        const currentOutFile = file.replace(/(\.css)?$/, `-${fileHash}.css`);
        addToCache(file, code, sourceFiles.length > 1 ? currentOutFile : outFile);
      }
      // false: discard CSS files
    });
  }

  for (const entries of reusableEntries.values()) {
    for (const entry of entries) invalidateFileEntry(entry);
  }
  const nextIds = new Set<string>();
  for (const entries of newCache.values()) {
    for (const entry of entries) nextIds.add(entry.id);
  }
  await releaseRemovedFileEntries(options.ctx, previousIds, nextIds);
  cache.clear();
  for (const [key, value] of newCache) {
    cache.set(key, value);
  }
}

export function build(options: CliOptions & { watch: true }): Promise<CliWatchSession>;
export function build(options: CliOptions & { watch?: false }): Promise<void[] | undefined>;
export function build(options: CliOptions): Promise<void[] | CliWatchSession | undefined>;
export async function build(_options: CliOptions): Promise<void[] | CliWatchSession | undefined> {
  _options.cwd ??= process.cwd();

  /**
   * Cache of files to process
   *
   * key: output file path
   *
   * value: array of source files with their code
   */
  const fileCache = new Map<string, FileEntryItem[]>();
  const fileEntryCacheState = createFileEntryCacheState();
  const configResult = await initializeConfig(_options);
  const options = await resolveOptions(_options, configResult.config, configResult.ctx);
  const logger = options.stdout ? createConsola({ stderr: process.stderr, stdout: process.stderr }) : consola;

  if (options.stdout && options.outFile) {
    throw new PrettyError(`Cannot use --stdout and --out-file at the same time`);
  }

  logger.log(green(`TeaCSS v${version}`));

  if (options.watch) logger.start(`TeaCSS in watch mode...`);
  else logger.start(`TeaCSS for production...`);

  await parseEntries(options, fileCache);

  if (fileCache.size === 0) {
    logger.warn("No files matched the provided patterns.");
    if (!options.watch) return;
  }

  if (!options.watch) {
    return await generate(options);
  }

  let disposed = false;
  let disposal: Promise<void> | undefined;
  let rescanBeforeBuild = false;
  let activeBuild: Promise<unknown> | undefined;
  const debouncedBuild = createBuildScheduler(async () => {
    if (disposed) return;
    const currentBuild = (async () => {
      if (rescanBeforeBuild) {
        // Clear the flag only after the rescan succeeds — a throw here is only
        // logged, and nothing else re-arms the flag for the next build.
        await parseEntries(options, fileCache);
        rescanBeforeBuild = false;
      }
      if (disposed) return;
      return generate(options);
    })();
    activeBuild = currentBuild;
    try {
      return await currentBuild;
    } finally {
      if (activeBuild === currentBuild) activeBuild = undefined;
    }
  }, reportError);

  return await startWatcher();

  async function generate(options: ResolvedCliOptions) {
    const outputs = Array.from(fileCache.entries());
    const prepared = await prepareFileEntries(
      options.ctx,
      outputs.flatMap(([, entries]) => entries),
      fileEntryCacheState,
    );
    return Promise.all(outputs.map(([outFile, entries]) => generateSingle(options, outFile, entries, prepared)));
  }

  async function startWatcher(): Promise<CliWatchSession> {
    const { ctx } = options;
    const queuedEvents: Array<[string, string]> = [];
    let canHandleEvents = false;
    const scheduleWatchEvent = createSerialTaskScheduler(handleWatchEvent, reportError);
    const declarationWatchers = new SourceWatchRegistry(
      (directory, emit, recursive) => watchFileSystem(directory, { recursive }, emit),
      () => queueWatchEvent("declarations", options.cwd),
      reportError,
    );
    let observedDeclarations = await probeSourceDeclarations(declarationSnapshots.get(ctx), true);
    function queueWatchEvent(type: string, file: string) {
      if (disposed) return;
      if (!canHandleEvents) queuedEvents.push([type, file]);
      else void scheduleWatchEvent(type, file);
    }
    function reconcileDeclarationWatchers() {
      declarationWatchers.reconcile(planSourceWatches(sourceDeclarationWatchTargets(declarationSnapshots.get(ctx))));
    }
    const sourceFiles = Array.from(fileCache.values()).flatMap((files: FileEntryItem[]) => files.map((f) => f.id));
    const configSources = new Set(resolveConfigWatchFiles(options.cwd, _options.config, ctx.getConfigFileList()));
    const hostConfigSources = (sources: string[]) => {
      const declarations = new Set(sourceDeclarationMemberPaths(declarationSnapshots.get(ctx)).map(normalize));
      return sources.filter((source) => !declarations.has(normalize(source)));
    };
    const watchedFiles = resolveWatchFiles(options, sourceFiles, hostConfigSources(Array.from(configSources)));
    let watchTargets = new Set(watchedFiles.map(normalize));
    let watchedRoots = new Set(resolveExistingWatchRoots(watchedFiles));
    const watcher = await getWatcher(
      options,
      (type, file) => {
        if (disposed) return;
        if (!isWatchPathRelevant(resolve(options.cwd, file), watchTargets)) return;
        queueWatchEvent(type, file);
      },
      [...watchedRoots],
    ).catch((error) => {
      declarationWatchers.retire();
      throw error;
    });

    try {
      await waitForWatcherReady(watcher);
      reconcileDeclarationWatchers();
    } catch (error) {
      disposed = true;
      queuedEvents.length = 0;
      declarationWatchers.retire();
      await watcher.close();
      throw error;
    }
    watcher.on("error", reportError);

    const startupEvents = queuedEvents.splice(0);
    canHandleEvents = true;
    const latestEvents = new Map<string, string>();
    let needsRescan = false;
    let configEvent: [string, string] | undefined;
    for (const [type, file] of startupEvents) {
      const absolutePath = resolve(options.cwd, file);
      if (configSources.has(absolutePath)) {
        configEvent = [type, file];
      } else if (type === "add" || type === "addDir" || type === "unlinkDir") {
        needsRescan = true;
      } else {
        latestEvents.set(absolutePath, type);
      }
    }
    if (configEvent) {
      void scheduleWatchEvent(...configEvent);
    } else if (needsRescan) {
      void scheduleWatchEvent("addDir", options.cwd);
    } else {
      for (const [file, type] of latestEvents) void scheduleWatchEvent(type, file);
    }
    queuedEvents.length = 0;
    void scheduleWatchEvent("declarations", options.cwd);

    const integrity = createSourceDeclarationCheck(
      () => declarationSnapshots.get(ctx),
      async (current) => {
        await scheduleWatchEvent.drain();
        if (disposed || current.signature === observedDeclarations.signature) return;
        void scheduleWatchEvent("declarations", options.cwd);
        await scheduleWatchEvent.drain();
      },
      reportError,
    );

    async function reconcileWatchFiles() {
      if (disposed) return;
      reconcileDeclarationWatchers();
      const nextConfigSources = resolveConfigWatchFiles(options.cwd, _options.config, ctx.getConfigFileList()).map(normalize);
      configSources.clear();
      for (const source of nextConfigSources) configSources.add(source);

      const sourceFiles = Array.from(fileCache.values()).flatMap((files: FileEntryItem[]) => files.map((file) => file.id));
      const nextWatchFiles = resolveWatchFiles(options, sourceFiles, hostConfigSources(nextConfigSources));
      const nextRoots = new Set(resolveExistingWatchRoots(nextWatchFiles));
      const reconciliation = planWatchRootReconciliation(watchedRoots, nextRoots);
      if (reconciliation.added.length) watcher.add(reconciliation.added);
      if (disposed) return;
      watchTargets = new Set(nextWatchFiles.map(normalize));
      watchedRoots = new Set(reconciliation.watched);
      if (reconciliation.removed.length) await watcher.unwatch(reconciliation.removed);
    }

    async function handleConfigSourceEvent(type: string, file: string) {
      const beforeLoad = await probeSourceDeclarations(declarationSnapshots.get(ctx));
      for (const files of fileCache.values()) {
        for (const entry of files) invalidateFileEntry(entry);
      }
      let operationError: { cause: unknown } | undefined;
      try {
        await ctx.reloadConfig();
        if (_options.preset) await applyStandalonePreset(ctx, _options.preset);
        const newOptions = await resolveOptions(_options, ctx.generator.config, ctx);
        Object.assign(options, newOptions);
        await parseEntries(options, fileCache);
      } catch (error) {
        operationError = { cause: error };
      }

      try {
        await reconcileWatchFiles();
        const state = declarationSnapshots.get(ctx);
        const baseline = await probeSourceDeclarations(state, true, beforeLoad);
        if (!operationError) observedDeclarations = baseline;
        const changedDuringFailure = operationError && (await probeSourceDeclarations(state)).signature !== baseline.signature;
        if (!disposed && (!operationError || changedDuringFailure)) void scheduleWatchEvent("declarations", options.cwd);
      } catch (error) {
        if (operationError) throw new AggregateError([operationError.cause, error], "Failed to reload the TeaCSS configuration and reconcile its watch sources");
        throw error;
      }
      if (operationError) throw operationError.cause;
      if (disposed) return;
      const currentConfigSources = ctx.getConfigFileList().map(normalize);

      if (type === "change") logger.info(`${cyan(basename(file))} changed, setting new config`);
      logger.info(`Watching for changes in ${[...options.entries.flatMap((i) => i.patterns), ...currentConfigSources].map(cyan).join(", ")}`);
    }

    async function handleSourceEvent(type: string, file: string, absolutePath: string) {
      if (type === "change") {
        logger.log(`${green(type)} ${dim(file)}`);
        const content = await fs.readFile(absolutePath, "utf8");

        const changedEntries = Array.from(fileCache.values()).flatMap((files) => files.filter((fileEntry) => fileEntry.id === absolutePath));
        const isSelfWrite = changedEntries.some((fileEntry) => fileEntry.rewrittenCode === content || fileEntry.pendingRewrittenCode === content);
        if (!isSelfWrite) {
          for (const fileEntry of changedEntries) {
            if (fileEntry.code !== content || fileEntry.rewrittenCode !== undefined) {
              invalidateFileEntry(fileEntry);
              fileEntry.rewrittenCode = undefined;
              fileEntry.code = content;
            }
          }
        }
      } else if (type === "unlink") {
        logger.log(`${green(type)} ${dim(file)}`);
        for (const [, files] of fileCache.entries()) {
          for (let index = files.length - 1; index >= 0; index--) {
            const entry = files[index]!;
            if (entry.id === absolutePath) {
              invalidateFileEntry(entry);
              files.splice(index, 1);
            }
          }
        }
        await ctx.extract("", absolutePath);
      } else if (type === "add") {
        logger.log(`${green(type)} ${dim(file)}`);
        await parseEntries(options, fileCache);
      }
    }

    async function handleWatchEvent(type: string, file: string) {
      if (disposed) return;
      const absolutePath = resolve(options.cwd, file);
      if (type === "declarations") {
        reconcileDeclarationWatchers();
        const signature = await probeSourceDeclarations(declarationSnapshots.get(ctx));
        if (signature.signature === observedDeclarations.signature) return;
        await handleConfigSourceEvent(type, file);
        if (!disposed) void debouncedBuild();
        return;
      }
      if (type === "addDir" || type === "unlinkDir") {
        rescanBeforeBuild = true;
        void debouncedBuild();
        return;
      }
      if (isOutputFile(options.cwd, fileCache.keys(), absolutePath)) return;

      if (configSources.has(absolutePath)) {
        await handleConfigSourceEvent(type, file);
      } else {
        await handleSourceEvent(type, file, absolutePath);
      }

      if (!disposed) void debouncedBuild();
    }

    return {
      dispose() {
        disposal ??= (async () => {
          disposed = true;
          integrity.retire();
          canHandleEvents = false;
          queuedEvents.length = 0;
          debouncedBuild.cancel();
          await watcher.close();
          declarationWatchers.retire();
          await integrity.close();
          await scheduleWatchEvent.drain();
          debouncedBuild.cancel();
          await activeBuild?.catch(() => undefined);
          await watcher.close();
        })();
        return disposal;
      },
    };
  }
}

async function generateSingle(options: ResolvedCliOptions, outFile: string, files: FileEntryItem[], preparedFiles: Map<FileEntryItem, PreparedFileEntry>) {
  const start = performance.now();
  const { ctx } = options;
  const tokens = new Set<string>();
  const rewriter = [];
  const css = [];
  const annotateCssSources = !process.env.CI && process.env.NODE_ENV !== "test" && !options.minify;

  for (const file of files) {
    const prepared = preparedFiles.get(file)!;
    const { input } = prepared;
    if (input && file.id.endsWith(".css")) {
      css.push(annotateCssSources ? `/* Source: ${relative(options.cwd, file.id)} */\n${input}`.trim() : input);
    } else {
      prepared.tokens.forEach((token) => tokens.add(token));
    }

    if (prepared.shouldRewrite) {
      rewriter.push(
        (async () => {
          if (!canRewriteFileEntry(file, prepared)) return;
          let currentCode: string;
          try {
            currentCode = await fs.readFile(file.id, "utf8");
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
            throw error;
          }
          if ((currentCode !== prepared.sourceCode && currentCode !== file.rewrittenCode) || !canRewriteFileEntry(file, prepared)) return;
          const transformedCode = prepared.transformedCode!;
          file.pendingRewrittenCode = transformedCode;
          try {
            await fs.writeFile(file.id, transformedCode, "utf-8");
            markFileEntryRewritten(file, prepared);
          } finally {
            if (file.pendingRewrittenCode === transformedCode) file.pendingRewrittenCode = undefined;
          }
        })(),
      );
    }
  }

  await Promise.all(rewriter);

  // Generate even when extraction found no source token: transformed CSS may
  // contain `@apply` declarations that reference preflight variables, and an
  // empty input can still produce configured preflights/safelist utilities.
  const result = await ctx.generator.generate(tokens, {
    preflights: options.preflights,
    minify: options.minify,
  });

  if (result.css) css.push(result.css);
  const matchedLen = result.matched.size;

  const finalCss = css.join("\n");

  if (options.stdout) {
    process.stdout.write(finalCss);
    return;
  }

  if (options.debug) {
    debugDetailsTable(options, outFile, files);
  }

  const outFileResolved = resolve(options.cwd, outFile);
  const dir = dirname(outFileResolved);
  if (!existsSync(dir)) await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(outFileResolved, await writeBundledAssets(finalCss, outFileResolved), "utf-8");

  if (!options.watch) {
    const duration = (performance.now() - start).toFixed(2);

    if (rewriter.length > 0) {
      consola.success(`${rewriter.length} file${rewriter.length > 1 ? "s" : ""} rewritten in ${green(duration)}ms`);
    }
    if (matchedLen > 0) {
      consola.success(`${matchedLen} utilities generated to ${cyan(relative(process.cwd(), outFileResolved))} in ${green(duration)}ms\n`);
    }
  }
}
