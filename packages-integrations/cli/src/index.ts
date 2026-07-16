import { existsSync, promises as fs } from "node:fs";
import process from "node:process";
import type { ResolvedConfig, UserConfig } from "@teacss/core";
import { hash, SKIP_COMMENT_RE, SKIP_END_COMMENT, SKIP_START_COMMENT, toArray } from "@teacss/core";
import transformerDirectives from "@teacss/directives";
import { applyTransformerPipeline, createContext } from "@teacss/runtime";
import { cyan, dim, green, yellow } from "colorette";
import { consola, createConsola } from "consola";
import { basename, dirname, normalize, relative, resolve } from "pathe";
import { glob } from "tinyglobby";
import { version } from "../package.json";
import { debugDetailsTable } from "./debug";
import { handleError, PrettyError } from "./errors";
import type { CliOptions, FileEntryItem, ResolvedCliOptions } from "./types";
import { createBuildScheduler, getWatcher, isOutputFile, resolveConfigWatchFiles, resolveWatchFiles, waitForWatcherReady } from "./watcher";

function stripSkippedCode(code: string) {
  if (!code.includes(SKIP_START_COMMENT) || !code.includes(SKIP_END_COMMENT)) return code;
  return code.replace(SKIP_COMMENT_RE, "");
}

async function applyFallbackPreset(ctx: ReturnType<typeof createContext>, preset: CliOptions["preset"]) {
  if (ctx.getConfigFileList().length || !preset) return;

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
      rewrite: (options.rewrite || options.writeTransformed) ?? false,
      splitCss: options.splitCss ?? true,
    });
  }

  // Add entries from the resolved config's `cli.entry` (programmatic config only —
  // the CSS entry doesn't express CLI entries).
  const configEntries = toArray(userConfig.cli?.entry || []).map((entry) => ({
    ...entry,
    rewrite: entry.rewrite !== undefined ? entry.rewrite : ((options.rewrite || options.writeTransformed) ?? false),
    splitCss: entry.splitCss !== undefined ? entry.splitCss : (options.splitCss ?? true),
  }));
  entries.push(...configEntries);

  if (!entries.length) {
    throw new PrettyError(`No glob patterns provided. Pass them directly, e.g. ${cyan("teacss <path/to/**/*>")}.`);
  }

  if (options.writeTransformed) {
    consola.warn(`--write-transformed is deprecated, please use ${yellow("--rewrite")} instead.`);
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
  const ctx = createContext<UserConfig>(configPath, { transformers: [transformerDirectives()] });
  await ctx.updateRoot(cwd);
  await applyFallbackPreset(ctx, preset);

  return { ctx, config: ctx.generator.config };
}

async function parseEntries(options: ResolvedCliOptions, cache: Map<string, FileEntryItem[]>) {
  const newCache = new Map<string, FileEntryItem[]>();

  for (const entry of options.entries) {
    const { outFile, rewrite } = entry;
    const files = await glob(entry.patterns, { cwd: options.cwd, absolute: true, expandDirectories: false });
    const singleKey = outFile.replace(/(\.css)?$/, "-merged.css");
    const resolvedOutFile = resolve(options.cwd, outFile);
    const resolvedSingleFile = resolve(options.cwd, singleKey);
    const multiOutputFiles = new Set(files.filter((file) => file.endsWith(".css")).map((file) => file.replace(/(\.css)?$/, `-${hash(file)}.css`)));
    const sourceFiles = files.filter((file) => file !== resolvedOutFile && file !== resolvedSingleFile && (entry.splitCss !== "multi" || !multiOutputFiles.has(file)));
    const cssFiles = sourceFiles.filter((file) => file.endsWith(".css"));
    const otherFiles = sourceFiles.filter((file) => !file.endsWith(".css"));

    const addToCache = (file: string, code: string, key: string) => {
      const existing = newCache.get(key) || [];
      existing.push({ id: file, code, rewrite });
      newCache.set(key, existing);
    };

    for (const file of otherFiles) {
      const code = await fs.readFile(file, "utf-8");
      addToCache(file, code, outFile);
    }

    for (const file of cssFiles) {
      const code = await fs.readFile(file, "utf-8");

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
    }
  }

  cache.clear();
  for (const [key, value] of newCache) {
    cache.set(key, value);
  }
}

export async function build(_options: CliOptions) {
  _options.cwd ??= process.cwd();

  /**
   * Cache of files to process
   *
   * key: output file path
   *
   * value: array of source files with their code
   */
  const fileCache = new Map<string, FileEntryItem[]>();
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

  let rescanBeforeBuild = false;
  const debouncedBuild = createBuildScheduler(async () => {
    if (rescanBeforeBuild) {
      rescanBeforeBuild = false;
      await parseEntries(options, fileCache);
    }
    return generate(options);
  }, handleError);

  await startWatcher().catch(handleError);

  async function generate(options: ResolvedCliOptions) {
    return Promise.all(Array.from(fileCache.entries()).map(([outFile, entries]) => generateSingle(options, outFile, entries)));
  }

  async function startWatcher() {
    if (!options.watch) return;
    const { ctx } = options;
    const queuedEvents: Array<[string, string]> = [];
    let canHandleEvents = false;
    const sourceFiles = Array.from(fileCache.values()).flatMap((files: FileEntryItem[]) => files.map((f) => f.id));
    // Retain previously seen config sources so a deleted entry is still
    // recognized when the watcher reports its recreation.
    const configSources = new Set(resolveConfigWatchFiles(options.cwd, _options.config, ctx.getConfigFileList()));
    const watchedFiles = resolveWatchFiles(options, sourceFiles, Array.from(configSources));
    const watcher = await getWatcher(
      options,
      (type, file) => {
        if (!canHandleEvents) {
          queuedEvents.push([type, file]);
          return;
        }
        void handleWatchEvent(type, file).catch(handleError);
      },
      watchedFiles,
    );

    canHandleEvents = true;
    for (const [type, file] of queuedEvents) {
      void handleWatchEvent(type, file).catch(handleError);
    }
    queuedEvents.length = 0;
    await waitForWatcherReady(watcher);

    async function handleWatchEvent(type: string, file: string) {
      const absolutePath = resolve(options.cwd, file);
      if (type === "addDir" || type === "unlinkDir") {
        rescanBeforeBuild = true;
        debouncedBuild();
        return;
      }
      if (isOutputFile(options.cwd, fileCache.keys(), absolutePath)) return;

      if (configSources.has(absolutePath)) {
        await ctx.reloadConfig();
        await applyFallbackPreset(ctx, _options.preset);
        const newOptions = await resolveOptions(_options, ctx.generator.config, ctx);
        Object.assign(options, newOptions);
        await parseEntries(options, fileCache);

        const currentConfigSources = ctx.getConfigFileList().map(normalize);
        for (const source of currentConfigSources) configSources.add(source);
        const sourceFiles = Array.from(fileCache.values()).flatMap((files: FileEntryItem[]) => files.map((f) => f.id));
        watcher.add(resolveWatchFiles(options, sourceFiles, Array.from(configSources)));

        if (type === "change") logger.info(`${cyan(basename(file))} changed, setting new config`);
        logger.info(`Watching for changes in ${[...options.entries.flatMap((i) => i.patterns), ...currentConfigSources].map(cyan).join(", ")}`);
      } else {
        if (type === "change") {
          logger.log(`${green(type)} ${dim(file)}`);
          const content = await fs.readFile(absolutePath, "utf8");

          for (const [, files] of fileCache.entries()) {
            const fileEntry = files.find((f) => f.id === absolutePath);
            if (fileEntry) {
              fileEntry.code = content;
            }
          }
        } else if (type === "unlink") {
          logger.log(`${green(type)} ${dim(file)}`);
          for (const [, files] of fileCache.entries()) {
            const index = files.findIndex((f) => f.id === absolutePath);
            if (index !== -1) {
              files.splice(index, 1);
            }
          }
          await ctx.extract("", absolutePath);
        } else if (type === "add") {
          logger.log(`${green(type)} ${dim(file)}`);
          await parseEntries(options, fileCache);
        }
      }

      debouncedBuild();
    }
  }
}

async function transformFiles(ctx: ReturnType<typeof createContext>, sources: FileEntryItem[]) {
  return Promise.all(
    sources.map(async (source) => {
      const transformsRes = await applyTransformerPipeline(ctx, source.transformedCode ?? source.code, source.id);
      return {
        ...source,
        transformedCode: transformsRes?.code ?? source.transformedCode,
      };
    }),
  );
}

async function generateSingle(options: ResolvedCliOptions, outFile: string, files: FileEntryItem[]) {
  const start = performance.now();
  const { ctx } = options;
  const transformedFiles = await transformFiles(ctx, files);
  const tokens = new Set<string>();
  const rewriter = [];
  const css = [];
  let matchedLen = 0;

  for (const file of transformedFiles) {
    const input = stripSkippedCode(file.transformedCode || file.code);
    if (!input) continue;

    if (file.id.endsWith(".css")) {
      const sourcePath = relative(options.cwd, file.id);
      css.push(process.env.CI || process.env.NODE_ENV === "test" || options.minify ? input : `/* Source: ${sourcePath} */\n${input}`.trim());
    } else {
      (
        await ctx.generator.generate(input, {
          preflights: false,
          safelist: false,
          minify: true,
          id: file.id,
        })
      ).matched.forEach((i) => tokens.add(i));
    }

    if (file.rewrite && file.transformedCode) {
      rewriter.push(fs.writeFile(file.id, file.transformedCode!, "utf-8"));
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
  matchedLen = result.matched.size;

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
  await fs.writeFile(outFileResolved, finalCss, "utf-8");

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
