import { existsSync, promises as fs, statSync, watch as watchFileSystem } from "node:fs";
import type { FileHandle } from "node:fs/promises";
import { posix } from "node:path";
import process from "node:process";
import { ROLE_DIRECTIVES, scanTopLevelAtRules } from "@teacss/config";
import { createSourceDeclarationCheck, expandDirectorySources, planSourceWatches, probeSourceDeclarations, SourceWatchRegistry, scanSourceFiles, sourceDeclarationMemberPaths, sourceDeclarationStateOf, sourceDeclarationWatchTargets } from "@teacss/config/internal/source-scan";
import type { ResolvedConfig, UserConfig } from "@teacss/core";
import { hash, toArray } from "@teacss/core";
import transformerDirectives from "@teacss/directives";
import { createContext } from "@teacss/runtime";
import { isBundledAssetFile, writeBundledAssets } from "@teacss/runtime/internal/bundled-assets";
import { cyan, dim, green } from "colorette";
import { consola, createConsola } from "consola";
import { basename, dirname, normalize, relative, resolve } from "pathe";
import { version } from "../package.json";
import { debugDetailsTable } from "./debug";
import { PrettyError, reportError } from "./errors";
import { canRewriteFileEntry, createFileEntryCacheState, invalidateFileEntry, markFileEntryRewritten, type PreparedFileEntry, prepareFileEntries, releaseRemovedFileEntries } from "./file-entry-cache";
import type { CliOptions, CliWatchSession, FileEntryItem, ResolvedCliOptions } from "./types";
import {
  createBuildScheduler,
  createSerialTaskScheduler,
  getWatcher,
  isIgnoredDirectory,
  isOutputAncestor,
  isOutputFile,
  isScannedPath,
  isWatchPathRelevant,
  outputTempPath,
  planWatchPaths,
  resolveConfigWatchFiles,
  resolveExistingWatchRoots,
  resolveRemovedPathWatch,
  resolveWatchFiles,
  resolveWatchPatterns,
  resolveWatchTargets,
  waitForWatcherReady,
} from "./watcher";

export type { CliOptions, CliWatchSession } from "./types";

const FILE_READ_BATCH_SIZE = 32;
/** teacss-rs refuses a source file over 16 MiB from its length, before reading it. */
const SOURCE_BYTES = 16 * 1024 * 1024;
/** teacss-rs extracts nothing from a source with a NUL byte in its first 8 KiB, such as an image. */
const BINARY_PREFIX_BYTES = 8 * 1024;
const declarationSnapshots = new WeakMap<object, ReturnType<typeof sourceDeclarationStateOf>>();
const loadedConfigSourceStates = new WeakMap<object, Map<string, string>>();
const configLoadStarts = new WeakMap<object, number>();

function configSourceState(file: string, loadStartedAt = Number.POSITIVE_INFINITY) {
  try {
    const stats = statSync(file);
    // A file written in a later millisecond than the load began may hold an edit the load did not read. One dated
    // past now was not written during the load.
    const written = Math.floor(stats.mtimeMs);
    if (written > loadStartedAt && written <= Date.now()) return "written while loading";
    return `${stats.mtimeMs}:${stats.ctimeMs}:${stats.size}:${stats.ino}`;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code ?? String(error);
  }
}

const oversizedSource = (file: string) => `Could not read ${file} (over 16 MiB); it was not scanned.`;

/** At most 16 MiB + 1 bytes, as teacss-rs reads a source; undefined when the file is over 16 MiB. */
async function readCapped(handle: FileHandle): Promise<Buffer | undefined> {
  const { size } = await handle.stat();
  if (size > SOURCE_BYTES) return undefined;
  let bytes = Buffer.allocUnsafe(size + 1);
  let length = 0;
  for (let read: number; (read = (await handle.read(bytes, length, bytes.length - length, length)).bytesRead) > 0; ) {
    length += read;
    if (length > SOURCE_BYTES) return undefined;
    if (length === bytes.length) bytes = Buffer.concat([bytes], Math.min(2 * length, SOURCE_BYTES + 1));
  }
  return bytes.subarray(0, length);
}

/** A binary source reads as empty text, so it yields no tokens and is never rewritten; undefined when it is over 16 MiB. */
async function readSource(file: string): Promise<string | undefined> {
  const handle = await fs.open(file);
  try {
    const bytes = await readCapped(handle);
    return bytes && (bytes.subarray(0, BINARY_PREFIX_BYTES).includes(0) ? "" : bytes.toString("utf8"));
  } finally {
    await handle.close();
  }
}

async function readFilesInOrder(files: readonly string[], consume: (file: string, code: string) => void) {
  for (let offset = 0; offset < files.length; offset += FILE_READ_BATCH_SIZE) {
    const batch = files.slice(offset, offset + FILE_READ_BATCH_SIZE);
    const results = await Promise.allSettled(batch.map((file) => readSource(file)));
    for (let index = 0; index < results.length; index++) {
      const result = results[index]!;
      if (result.status === "rejected") {
        // A file deleted between globbing and reading is simply gone.
        if ((result.reason as NodeJS.ErrnoException | undefined)?.code !== "ENOENT") consola.warn(`Could not read ${batch[index]}; it was not scanned.`);
      } else if (result.value === undefined) {
        consola.warn(oversizedSource(batch[index]!));
      } else {
        consume(batch[index]!, result.value);
      }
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
  // Creating the context starts the first load.
  const loadStartedAt = Date.now();
  // Always register the directives transformer so `@apply` (+ `@screen`/`theme()`/
  // `icon()`) is inlined in `.css` — not only the no-config fallback path.
  // Diagnostics are opt-in: `--unmatched warn|error` flows into the context
  // defaults (an explicit config-file `unmatched` still wins).
  const ctx = createContext<UserConfig>(configPath, { transformers: [transformerDirectives()], ...(options.unmatched !== undefined ? { unmatched: options.unmatched } : {}) }, (result) => {
    declarationSnapshots.set(ctx, sourceDeclarationStateOf(result));
    loadedConfigSourceStates.set(ctx, new Map(resolveConfigWatchFiles(cwd, configPath, result.sources).map((file) => [file, configSourceState(file, configLoadStarts.get(ctx))])));
  });
  configLoadStarts.set(ctx, loadStartedAt);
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
 * recompute it rather than asking whether the origin is still there. The path is
 * relative to `cwd`, so the proof survives a moved project or another CI checkout.
 */
function multiOutputSuffix(cwd: string, file: string) {
  return hash(relative(cwd, file));
}

function isMultiOutputPath(cwd: string, file: string): boolean {
  const match = multiOutputRE.exec(file);
  return match !== null && multiOutputSuffix(cwd, `${match[1]}.css`) === match[2];
}

const OUTPUT_DIRECTIVES = new Set<string>(["teacss", "import", "presets", "source", "shortcut", "safelist", "radius", "custom", ...ROLE_DIRECTIVES]);

const carriesDirectives = (css: string) => scanTopLevelAtRules(css).some((rule) => OUTPUT_DIRECTIVES.has(rule.name));

const OUTPUT_SEAL = /\n\/\* teacss-cli output ([\da-z]{6}) \*\/\n$/;

/**
 * Merged CSS sources can carry a directive into the output, where it looks authored. Such an
 * output ends with a hash of what precedes it, so the next build can tell the file is still what
 * a build wrote: the name and content of an output cannot, and `Source:` headers are not always
 * written. It stands last because `@charset` and `@import` must lead. An output with no directive
 * needs no seal and keeps its bytes.
 */
function sealOutput(css: string) {
  return carriesDirectives(css) ? `${css}\n/* teacss-cli output ${hash(css)} */\n` : css;
}

function isSealedOutput(css: string) {
  const seal = OUTPUT_SEAL.exec(css);
  return seal !== null && hash(css.slice(0, seal.index)) === seal[1];
}

/** A file with a directive is authored, unless a build sealed it and nobody has edited it since. */
async function declaresDirectives(file: string) {
  try {
    const css = await fs.readFile(file, "utf8");
    return carriesDirectives(css) && !isSealedOutput(css);
  } catch {
    return true;
  }
}

/** The output's real path while it resolves; a link is written through, not replaced. */
async function outputPath(file: string) {
  return await fs.realpath(file).catch(() => file);
}

/** What `file` reaches, comparable across links in the path or the working directory. */
async function realPath(file: string) {
  return normalize(await outputPath(file));
}

/** The first of `files` that reaches `target`. */
async function findReaching(files: readonly string[], target: string) {
  for (const file of files) {
    if ((await realPath(file)) === target) return file;
  }
}

/**
 * Refuse an output that would destroy an authored file: anything the project is configured from,
 * a matched source that is not CSS, or matched CSS with an unsealed directive. Other matched CSS
 * may be the output of the last build, which is left out of the scan and replaced.
 */
async function assertOutputReplaceable(options: ResolvedCliOptions, outFile: string, matched: ReadonlyMap<string, string>) {
  const out = await realPath(resolve(options.cwd, outFile));
  const refuse = (file: string, reason: string) => new PrettyError(`--out-file cannot be ${file}, ${reason}`);
  const declarations = sourceDeclarationMemberPaths(declarationSnapshots.get(options.ctx)).map(normalize);
  const manifest = resolve(options.cwd, "package.json");
  const configured = [...options.ctx.getConfigFileList(), ...(existsSync(manifest) ? [manifest] : [])].map(normalize);
  const config = await findReaching(configured, out);
  if (config && !(await findReaching(declarations, out))) throw refuse(config, "which configures the project");
  const source = [...matched].find(([, real]) => real === out)?.[0] ?? (await findReaching(declarations, out));
  if (!source) return;
  if (!source.toLowerCase().endsWith(".css")) throw refuse(source, "a source file that is not CSS");
  if (await declaresDirectives(source)) throw refuse(source, "which declares TeaCSS directives");
}

/**
 * Replace a regular output by renaming a sibling over it, so a reader never sees it partly
 * written. An output with the same content keeps its file, so watchers and dev servers see no
 * change. A directory that refuses the rename, a bind mount or a file held open is written in place.
 */
async function writeOutput(file: string, css: string) {
  const target = await outputPath(file);
  const existing = await fs.stat(target).catch(() => undefined);
  if (existing && !existing.isFile()) return fs.writeFile(target, css, "utf-8");
  if (existing) {
    // A rename needs only the directory writable; a file the user cannot write stays.
    await (await fs.open(target, "r+")).close();
    if ((await fs.readFile(target, "utf8")) === css) return;
  }
  const temp = outputTempPath(target);
  try {
    await fs.writeFile(temp, css, "utf-8");
    if (existing) await fs.chmod(temp, existing.mode);
    await fs.rename(temp, target);
  } catch (error) {
    await fs.rm(temp, { force: true }).catch(() => undefined);
    const { code } = error as NodeJS.ErrnoException;
    if (process.platform !== "win32" && code !== "EACCES" && code !== "EPERM" && code !== "EBUSY" && code !== "EXDEV") throw error;
    await fs.writeFile(target, css, "utf-8");
  }
}

const CSS_COMMENT = String.raw`/\*[\s\S]*?(?:\*/|$)`;
const CSS_ESCAPE = String.raw`\\[\s\S]`;
const CSS_STRING_WITH_URL_LEAD = String.raw`(?<lead>@import(?:\s|/\*[\s\S]*?\*/)*|(?<![\w-])(?<urlOpen>url\()\s*)?(?<quote>["'])(?<quoted>(?:\\[\s\S]|(?!\k<quote>)[^\\\n])*)\k<quote>`;
const CSS_UNQUOTED_URL = String.raw`(?<![\w-])(?<urlLead>url\(\s*)(?<unquoted>(?:\\[\da-f]{1,6}[ \t\n\f]?|\\[\s\S]|[^\s"'()\\])+)(?=\s*\))`;
const CSS_FUNCTION_OPEN = String.raw`(?<open>(?<name>(?<![\w-])[\w-]+)?\()`;
const CSS_FUNCTION_CLOSE = String.raw`(?<close>\))`;
const CSS_URL_RE = new RegExp([CSS_COMMENT, CSS_ESCAPE, CSS_STRING_WITH_URL_LEAD, CSS_UNQUOTED_URL, CSS_FUNCTION_OPEN, CSS_FUNCTION_CLOSE].join("|"), "gi");

const ANCHORED_URL_RE = /^(?:[a-z][\w+.-]*:|[#/\\])/i;
const RELATIVE_URL_RE = /^\.\.?\//;
const IMAGE_SET_FUNCTIONS = new Set(["image-set", "-webkit-image-set"]);

const encodeUrlPath = (path: string) => path.replace(/[\t\n\f\r "#%'()?\\]/g, (char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0").toUpperCase()}`);
const dotRelative = (path: string) => (path.startsWith(".") ? path : `./${path}`);

const unescapeCss = (text: string) => text.replace(/\\(?:([\da-f]{1,6})[ \t\n\f]?|([^\n\r\f]))/gi, (_, hex: string | undefined, char: string | undefined) => (hex ? String.fromCodePoint(Math.min(Number.parseInt(hex, 16), 0x10ffff) || 0xfffd) : char!));

/** The file name a URL path names, with its CSS escapes and percent escapes read. */
function decodeUrlPath(path: string) {
  const unescaped = unescapeCss(path);
  try {
    return decodeURIComponent(unescaped);
  } catch {
    return unescaped;
  }
}

function rebaseCssUrls(css: string, file: string, toDir: string) {
  const prefix = encodeUrlPath(relative(toDir, dirname(file)));
  const source = encodeUrlPath(relative(toDir, file));
  const isBundlerSpecifier = (path: string) => !RELATIVE_URL_RE.test(path) && !existsSync(resolve(dirname(file), decodeUrlPath(path)));
  const rebase = (url: string) => {
    const value = unescapeCss(url);
    // A query-only URL resolves to the stylesheet itself.
    if (value.startsWith("?")) return `${dotRelative(source)}${url}`;
    if (!value || !prefix || ANCHORED_URL_RE.test(value)) return url;
    const pathEnd = url.search(/[#?]|$/);
    const path = url.slice(0, pathEnd);
    if (isBundlerSpecifier(path)) return url;
    return `${dotRelative(posix.join(prefix, path))}${url.slice(pathEnd)}`;
  };
  const functions: (string | undefined)[] = [];
  return css.replace(CSS_URL_RE, (...match) => {
    const { lead, urlOpen, quote, quoted, urlLead, unquoted, open, name, close }: Partial<Record<string, string>> = match.at(-1);
    if (unquoted !== undefined) {
      functions.push("url");
      return `${urlLead}${rebase(unquoted)}`;
    }
    if (quoted !== undefined) {
      if (urlOpen !== undefined) functions.push("url");
      // A bare string directly inside `image-set()` is a URL.
      if (lead === undefined && !IMAGE_SET_FUNCTIONS.has(functions.at(-1) ?? "")) return match[0];
      return `${lead ?? ""}${quote}${rebase(quoted)}${quote}`;
    }
    if (open !== undefined) functions.push(name?.toLowerCase());
    else if (close !== undefined) functions.pop();
    return match[0];
  });
}

const CSS_COMMENT_RE = new RegExp(CSS_COMMENT, "g");
const LINE_END_RE = /[ \t]*\r?\n/y;

interface LeadingRule {
  start: number;
  end: number;
  text: string;
  kind: "charset" | "layer" | "import";
}

/** The rules of one merged CSS source that must lead a stylesheet, found as `spliceEntry` finds them in an entry. */
function leadingRules(css: string) {
  const rules: LeadingRule[] = [];
  let leading = true;
  let cursor = 0;
  for (const rule of scanTopLevelAtRules(css)) {
    leading &&= !css.slice(cursor, rule.start).replace(CSS_COMMENT_RE, "").trim();
    cursor = rule.end;
    const name = rule.name.toLowerCase();
    const text = css.slice(rule.start, rule.end);
    const ended = `${text.trimEnd()};`;
    if (name === "charset" && rule.terminator === ";") rules.push({ start: rule.start, end: rule.end, text, kind: "charset" });
    else if (name === "import" && rule.terminator === ";") rules.push({ start: rule.start, end: rule.end, text, kind: "import" });
    else if (name === "import" && rule.terminator === "eof" && scanTopLevelAtRules(ended)[0]?.terminator === ";") rules.push({ start: rule.start, end: rule.end, text: ended, kind: "import" });
    else if (name === "layer" && leading && rule.terminator === ";") rules.push({ start: rule.start, end: rule.end, text, kind: "layer" });
    else leading = false;
  }
  return rules;
}

const UTF8_CHARSET_RE = /^@charset\s*(["'])utf-8\1\s*;$/i;

/**
 * A browser ignores an `@import` after any other rule, so merged sources lead the output with their `@import`
 * rules in source order, after the first `@charset` that declares UTF-8, the encoding the output is written in;
 * every other `@charset` is dropped. The `@layer` statements leading each source up to the last one with an
 * import go with them, so the layers they declare keep their order.
 */
function hoistLeadingRules(sources: readonly string[]) {
  const scanned = sources.map((css) => ({ css, rules: leadingRules(css) }));
  const lastImport = scanned.map(({ rules }) => rules.some((rule) => rule.kind === "import")).lastIndexOf(true);
  const charset = scanned.flatMap(({ rules }) => rules).find((rule) => rule.kind === "charset" && UTF8_CHARSET_RE.test(rule.text));
  const prelude = charset ? [charset.text] : [];
  const bodies: string[] = [];
  scanned.forEach(({ css, rules }, index) => {
    let body = "";
    let cursor = 0;
    for (const rule of rules) {
      if (rule.kind === "layer" && index > lastImport) continue;
      if (rule.kind !== "charset") prelude.push(rule.text);
      body += css.slice(cursor, rule.start);
      LINE_END_RE.lastIndex = rule.end;
      cursor = LINE_END_RE.test(css) ? LINE_END_RE.lastIndex : rule.end;
    }
    bodies.push(body + css.slice(cursor));
  });
  return { prelude, bodies };
}

/** A directory's files before its subdirectories', then by name: the walk's order without its native sibling order or varying subtree order. */
function compareSourcePaths(a: string, b: string) {
  const left = normalize(a).split("/");
  const right = normalize(b).split("/");
  for (let index = 0; index < Math.min(left.length, right.length); index++) {
    if (left[index] === right[index]) continue;
    const leftIsFile = index === left.length - 1;
    if (leftIsFile !== (index === right.length - 1)) return leftIsFile ? -1 : 1;
    return left[index]! < right[index]! ? -1 : 1;
  }
  return left.length - right.length;
}

async function parseEntries(options: ResolvedCliOptions, cache: Map<string, FileEntryItem[]>, sealed: Set<string>) {
  const newSealed = new Set<string>();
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
    const files = (await scanSourceFiles(expandDirectorySources(entry.patterns, options.cwd), { cwd: options.cwd, expandDirectories: false, onUnreadableDirectory: (directory) => unreadable.add(directory), skipBelowBase: isIgnoredDirectory })).sort(compareSourcePaths);
    for (const directory of [...unreadable].sort()) consola.warn(`Could not list ${directory}; its files were not scanned.`);
    const singleKey = outFile.replace(/(\.css)?$/, "-merged.css");
    const realFiles = new Map(await Promise.all(files.map(async (file) => [file, await realPath(file)] as const)));
    if (!options.stdout) {
      await assertOutputReplaceable(options, outFile, realFiles);
      if (entry.splitCss === "single") await assertOutputReplaceable(options, singleKey, realFiles);
    }
    const realOutFile = await realPath(resolve(options.cwd, outFile));
    const realSingleFile = await realPath(resolve(options.cwd, singleKey));
    const isMultiOutput = (file: string) => entry.splitCss === "multi" && isMultiOutputPath(options.cwd, file);
    const sourceFiles = files.filter((file) => realFiles.get(file) !== realOutFile && realFiles.get(file) !== realSingleFile && !isMultiOutput(file) && !isBundledAssetFile(file));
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
    const authoredCss: [file: string, code: string][] = [];
    await readFilesInOrder(cssFiles, (file, code) => {
      if (isSealedOutput(code)) newSealed.add(file);
      else authoredCss.push([file, code]);
    });
    const authoredCount = otherFiles.length + authoredCss.length;
    for (const [file, code] of authoredCss) {
      if (entry.splitCss === true) {
        addToCache(file, code, outFile);
      } else if (entry.splitCss === "single") {
        addToCache(file, code, singleKey);
      } else if (entry.splitCss === "multi") {
        const currentOutFile = file.replace(/(\.css)?$/, `-${multiOutputSuffix(options.cwd, file)}.css`);
        addToCache(file, code, authoredCount > 1 ? currentOutFile : outFile);
      }
      // false: discard CSS files
    }

    // An output whose sources are gone regenerates empty rather than keeping stale CSS.
    for (const key of [outFile, singleKey]) {
      if (cache.has(key) && !newCache.has(key)) newCache.set(key, []);
    }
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
  sealed.clear();
  for (const file of newSealed) sealed.add(file);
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
  const sealedOutputs = new Set<string>();
  const fileEntryCacheState = createFileEntryCacheState();
  /** Multi-mode outputs this watch run wrote; a run never removes a file it did not write. */
  const writtenMultiOutputs = new Set<string>();
  const configResult = await initializeConfig(_options);
  const options = await resolveOptions(_options, configResult.config, configResult.ctx);
  const logger = options.stdout ? createConsola({ stderr: process.stderr, stdout: process.stderr }) : consola;

  if (options.stdout && options.outFile) {
    throw new PrettyError(`Cannot use --stdout and --out-file at the same time`);
  }

  logger.log(green(`TeaCSS v${version}`));

  if (options.watch) logger.start(`TeaCSS in watch mode...`);
  else logger.start(`TeaCSS for production...`);

  await parseEntries(options, fileCache, sealedOutputs);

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
        // An event during the rescan may have read nothing the rescan sees, so it asks for another. A throw here
        // is only logged, and nothing else re-arms the flag for the next build.
        rescanBeforeBuild = false;
        try {
          await parseEntries(options, fileCache, sealedOutputs);
        } catch (error) {
          rescanBeforeBuild = true;
          throw error;
        }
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
    const results = await Promise.all(outputs.map(([outFile, entries]) => generateSingle(options, outFile, entries, prepared)));
    if (options.watch && !options.stdout) await reconcileMultiOutputs(options);
    return results;
  }

  async function reconcileMultiOutputs(options: ResolvedCliOptions) {
    for (const output of writtenMultiOutputs) {
      if (fileCache.has(output)) continue;
      writtenMultiOutputs.delete(output);
      await fs.rm(resolve(options.cwd, output), { force: true });
    }
    for (const output of fileCache.keys()) {
      if (isMultiOutputPath(options.cwd, resolve(options.cwd, output))) writtenMultiOutputs.add(output);
    }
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
    let namedPaths = resolveWatchTargets(watchedFiles);
    let givenPaths = [...new Set([...resolveExistingWatchRoots(namedPaths), ...namedPaths])];
    let releasedPaths: string[] = [];
    const watcher = await getWatcher(
      options,
      (type, file) => {
        if (disposed) return;
        if (!isWatchPathRelevant(resolve(options.cwd, file), watchTargets)) return;
        if (type === "unlink" || type === "unlinkDir") watchForReturn(resolve(options.cwd, file));
        // Creating the output's directories must not start another build.
        if (canHandleEvents && isOutputAncestor(options.cwd, fileCache.keys(), file)) return;
        // The watcher reports a directory it stops ignoring as added when its parent is reread. Outside every
        // pattern a rescan finds nothing, and a named file there reports its own event.
        if (canHandleEvents && (type === "addDir" || type === "unlinkDir") && !isScannedPath(resolve(options.cwd, file), resolveWatchPatterns(options))) return;
        queueWatchEvent(type, file);
      },
      namedPaths,
      () => namedPaths,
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
    const loaded = loadedConfigSourceStates.get(ctx);
    for (const [type, file] of startupEvents) {
      const absolutePath = resolve(options.cwd, file);
      // The first scan reports every existing config source; only one that changed since loading reloads.
      if (configSources.has(absolutePath) && configSourceState(absolutePath) !== loaded?.get(absolutePath)) {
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
    reportWatchedPaths();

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

    function watchForReturn(path: string) {
      const ancestor = resolveRemovedPathWatch(path, namedPaths, givenPaths);
      if (!ancestor) return;
      givenPaths = [...givenPaths, ancestor];
      releasedPaths = releasedPaths.filter((released) => released !== ancestor);
      watcher.add(ancestor);
    }

    async function reconcileWatchFiles() {
      if (disposed) return;
      reconcileDeclarationWatchers();
      const nextConfigSources = resolveConfigWatchFiles(options.cwd, _options.config, ctx.getConfigFileList()).map(normalize);
      configSources.clear();
      for (const source of nextConfigSources) configSources.add(source);

      const sourceFiles = Array.from(fileCache.values()).flatMap((files: FileEntryItem[]) => files.map((file) => file.id));
      const nextWatchFiles = resolveWatchFiles(options, sourceFiles, hostConfigSources(nextConfigSources));
      namedPaths = resolveWatchTargets(nextWatchFiles);
      const plan = planWatchPaths(givenPaths, releasedPaths, namedPaths, resolveExistingWatchRoots(namedPaths));
      givenPaths = plan.given;
      releasedPaths = plan.released;
      if (plan.add.length) watcher.add(plan.add);
      if (disposed) return;
      watchTargets = new Set(nextWatchFiles.map(normalize));
      if (plan.unwatch.length) await watcher.unwatch(plan.unwatch);
    }

    async function handleConfigSourceEvent(type: string, file: string) {
      const beforeLoad = await probeSourceDeclarations(declarationSnapshots.get(ctx));
      for (const files of fileCache.values()) {
        for (const entry of files) invalidateFileEntry(entry);
      }
      let operationError: { cause: unknown } | undefined;
      try {
        configLoadStarts.set(ctx, Date.now());
        await ctx.reloadConfig();
        if (_options.preset) await applyStandalonePreset(ctx, _options.preset);
        const newOptions = await resolveOptions(_options, ctx.generator.config, ctx);
        Object.assign(options, newOptions);
        await parseEntries(options, fileCache, sealedOutputs);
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

      if (type === "change") logger.info(`${cyan(basename(file))} changed, setting new config`);
      reportWatchedPaths();
    }

    function reportWatchedPaths() {
      logger.info(`Watching for changes in ${[...options.entries.flatMap((i) => i.patterns), ...ctx.getConfigFileList().map(normalize)].map(cyan).join(", ")}`);
    }

    async function handleSourceEvent(type: string, file: string, absolutePath: string) {
      if (type === "change") {
        logger.log(`${green(type)} ${dim(file)}`);
        let content = await readSource(absolutePath);
        if (content === undefined) {
          logger.warn(oversizedSource(absolutePath));
          content = "";
        }

        const changedEntries = Array.from(fileCache.values()).flatMap((files) => files.filter((fileEntry) => fileEntry.id === absolutePath));
        // A scan leaves a sealed output out, so a CSS source an edit seals or unseals changes the source set.
        const wasSealed = sealedOutputs.has(absolutePath);
        if ((wasSealed || changedEntries.length) && absolutePath.endsWith(".css") && isSealedOutput(content) !== wasSealed) rescanBeforeBuild = true;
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
        // Multi-mode output names depend on which sources remain.
        if (options.entries.some((entry) => entry.splitCss === "multi")) rescanBeforeBuild = true;
      } else if (type === "add") {
        logger.log(`${green(type)} ${dim(file)}`);
        await parseEntries(options, fileCache, sealedOutputs);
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
      if (isOutputFile(options.cwd, fileCache.keys(), absolutePath)) return;
      if (type === "addDir" || type === "unlinkDir") {
        rescanBeforeBuild = true;
        void debouncedBuild();
        return;
      }

      if (configSources.has(absolutePath)) {
        // A config source reconciling starts watching reports itself as added; the load that named it already read it.
        if (type === "add" && configSourceState(absolutePath) === loadedConfigSourceStates.get(ctx)?.get(absolutePath)) return;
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
  const cssSources: { id: string; css: string }[] = [];
  const annotateCssSources = !process.env.CI && process.env.NODE_ENV !== "test" && !options.minify;
  const outFileResolved = resolve(options.cwd, outFile);

  for (const file of files) {
    const prepared = preparedFiles.get(file)!;
    const { input } = prepared;
    if (input && file.id.endsWith(".css")) {
      cssSources.push({ id: file.id, css: options.stdout ? input : rebaseCssUrls(input, file.id, dirname(outFileResolved)) });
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

  // A byte order mark anywhere but the start of a stylesheet is part of the next token.
  const bom = cssSources[0]?.css.startsWith("\uFEFF") ? "\uFEFF" : "";
  const { prelude, bodies } = hoistLeadingRules(cssSources.map(({ css }) => css.replace(/^\uFEFF/, "")));
  const css = bodies.map((body, index) => (annotateCssSources ? `/* Source: ${relative(options.cwd, cssSources[index]!.id)} */\n${body}`.trim() : body));
  if (result.css) css.push(result.css);
  const matchedLen = result.matched.size;

  const finalCss = bom + [...prelude, css.join("\n")].join("\n");

  if (options.stdout) {
    process.stdout.write(finalCss);
    return;
  }

  if (options.debug) {
    debugDetailsTable(options, outFile, files);
  }

  const dir = dirname(outFileResolved);
  if (!existsSync(dir)) await fs.mkdir(dir, { recursive: true });
  await writeOutput(outFileResolved, sealOutput(await writeBundledAssets(finalCss, outFileResolved)));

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
