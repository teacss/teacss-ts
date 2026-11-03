import { existsSync } from "node:fs";
import process from "node:process";
import { entryDiscoveryFiles } from "@teacss/config";
import { BUNDLED_ASSET_DIRECTORY } from "@teacss/runtime/internal/bundled-assets";
import type { FSWatcher } from "chokidar";
import { basename, dirname, join, normalize, relative, resolve } from "pathe";
import { debounce } from "perfect-debounce";
import { isDynamicPattern } from "tinyglobby";
import type { ResolvedCliOptions } from "./types";

let watcher: FSWatcher;
const watcherReady = new WeakMap<FSWatcher, Promise<void>>();

export function createBuildScheduler(build: () => Promise<unknown>, onError: (error: unknown) => unknown, wait = 100) {
  return debounce(() => build().catch(onError), wait);
}

export function createSerialTaskScheduler<Arguments extends unknown[], Result>(task: (...arguments_: Arguments) => Promise<Result>, onError: (error: unknown) => unknown) {
  let tail = Promise.resolve<unknown>(undefined);
  const schedule = (...arguments_: Arguments): Promise<Result> => {
    const result = tail.then(() => task(...arguments_));
    tail = result.then(
      () => undefined,
      (error) => onError(error),
    );
    return result;
  };
  schedule.drain = async () => {
    await tail;
  };
  return schedule;
}

export function resolveWatchPatterns(options: Pick<ResolvedCliOptions, "cwd" | "entries">) {
  const seen = new Set<string>();
  const patterns: string[] = [];

  for (const pattern of options.entries.flatMap((entry) => entry.patterns)) {
    let watched = pattern;
    while (isDynamicPattern(watched)) watched = dirname(watched);
    watched = resolve(options.cwd, watched);
    if (seen.has(watched)) continue;
    seen.add(watched);
    patterns.push(watched);
  }

  return patterns;
}

export function resolveWatchFiles(options: Pick<ResolvedCliOptions, "cwd" | "entries">, sourceFiles: string[] = [], configFiles: string[] = []) {
  const seen = new Set<string>();
  const files: string[] = [];

  for (const file of [...resolveWatchPatterns(options), ...sourceFiles, ...configFiles]) {
    if (seen.has(file)) continue;
    seen.add(file);
    files.push(file);
  }

  return files;
}

function collapseWatchRoots(paths: Iterable<string>) {
  const candidates = [...new Set(paths)].sort((a, b) => a.length - b.length);
  return candidates.filter((candidate, index) => !candidates.slice(0, index).some((parent) => watchRootCovers(parent, candidate)));
}

/** The paths a build names, existing or not, which decide what a watcher on their ancestors may read. */
export function resolveWatchTargets(files: string[]) {
  return collapseWatchRoots(files.map(normalize));
}

export function resolveExistingWatchRoots(roots: string[]) {
  const existing = new Set<string>();
  for (const root of roots) {
    let watched = normalize(root);
    while (!existsSync(watched)) {
      const parent = dirname(watched);
      if (parent === watched) break;
      watched = parent;
    }
    existing.add(watched);
  }
  return collapseWatchRoots(existing);
}

function watchPathContains(root: string, target: string) {
  if (root === target) return true;
  const prefix = root.endsWith("/") ? root : `${root}/`;
  return target.startsWith(prefix);
}

export const isIgnoredDirectory = (name: string) => name === ".git" || name === "node_modules";

/** Whether a watcher on `root` reaches `path`, which it cannot through `.git` or `node_modules`. */
function watchRootCovers(root: string, path: string) {
  return watchPathContains(root, path) && !relative(root, path).split("/").some(isIgnoredDirectory);
}

/**
 * A watcher reads what a target covers and the directories on the way to one, so
 * a named path below `node_modules` is seen even before it exists. A root held
 * only as the nearest existing ancestor of a missing path covers nothing itself.
 */
export function isWatchPathIgnored(path: string, targets: Iterable<string>) {
  const file = normalize(path);
  return ![...targets].some((target) => watchPathContains(file, target) || watchRootCovers(target, file));
}

export function isWatchPathRelevant(file: string, targets: Iterable<string>) {
  const normalizedFile = normalize(file);
  for (const target of targets) {
    const normalizedTarget = normalize(target);
    if (watchPathContains(normalizedTarget, normalizedFile) || watchPathContains(normalizedFile, normalizedTarget)) return true;
  }
  return false;
}

/** Whether a pattern's scan reaches `path`, so a directory added or removed there can change the sources. */
export function isScannedPath(path: string, patternRoots: Iterable<string>) {
  const file = normalize(path);
  return [...patternRoots].some((root) => watchRootCovers(normalize(root), file));
}

/**
 * Chokidar ignores an unwatched path, and an unwatched directory's whole tree, until that exact path is added
 * again, so a path in `released` is added back once a target reaches it.
 */
export function planWatchPaths(given: Iterable<string>, released: Iterable<string>, targets: readonly string[], roots: readonly string[]) {
  const reached = (path: string) => !isWatchPathIgnored(path, targets);
  const current = [...given];
  const kept = current.filter(reached);
  const unwatch = current.filter((path) => !reached(path));
  const restored = [...released].filter(reached);
  // The watcher looks at a directory it ignored again only when its parent's entries change, so a path named below one is added itself.
  const add = [...new Set([...restored, ...roots.filter((root) => !kept.some((path) => watchRootCovers(path, root))), ...targets.filter((target) => !kept.includes(target))])];
  return {
    add,
    unwatch,
    given: [...kept, ...add],
    released: [...new Set([...released, ...unwatch])].filter((path) => !restored.includes(path)),
  };
}

/**
 * Chokidar waits for a removed path to return only while it tracks a single directory, and then looks for it in
 * the parent even when the parent is gone too. The nearest existing ancestor, watched whole, sees it return; the
 * targets' ignore rule keeps out everything off the way to a target.
 */
export function resolveRemovedPathWatch(removed: string, targets: readonly string[], given: readonly string[]) {
  const path = normalize(removed);
  if (!targets.some((target) => watchPathContains(path, target))) return;
  const [ancestor] = resolveExistingWatchRoots([path]);
  if (ancestor && !given.some((held) => held !== path && watchRootCovers(held, ancestor))) return ancestor;
}

export function resolveConfigWatchFiles(cwd: string, configPath: string | undefined, activeSources: string[]) {
  const sources = activeSources.map(normalize);
  const target = normalize(resolve(cwd, configPath || "."));
  // A target equal to the active source is an explicit CSS entry. Otherwise it
  // is a discovery root whose package/convention candidates may change.
  if (sources.includes(target)) return sources;

  return Array.from(new Set([...sources, ...entryDiscoveryFiles.map((file) => resolve(target, file))]));
}

/** The sibling an output is written to before it is renamed over the output. */
export function outputTempPath(file: string) {
  return join(dirname(file), `.${basename(file)}.${process.pid}.tmp`);
}

export function isOutputFile(cwd: string, outputFiles: Iterable<string>, file: string) {
  const absoluteFile = resolve(cwd, file);
  for (const outputFile of outputFiles) {
    const output = resolve(cwd, outputFile);
    if (output === absoluteFile || outputTempPath(output) === absoluteFile || watchPathContains(join(dirname(output), BUNDLED_ASSET_DIRECTORY), absoluteFile)) return true;
  }
  return false;
}

export function isOutputAncestor(cwd: string, outputFiles: Iterable<string>, file: string) {
  const prefix = `${resolve(cwd, file)}/`;
  for (const outputFile of outputFiles) {
    if (resolve(cwd, outputFile).startsWith(prefix)) return true;
  }
  return false;
}

export function waitForWatcherReady(target: FSWatcher) {
  return watcherReady.get(target) ?? Promise.resolve();
}

export async function getWatcher(options?: ResolvedCliOptions, onEvent?: (type: string, file: string) => void, watchFiles?: string[], currentTargets?: () => Iterable<string>) {
  // test case entry without options
  if (watcher && !options) return watcher;

  if (!options) return { close: () => {} } as unknown as FSWatcher;

  const { watch } = await import("chokidar");
  const cwd = options.cwd || process.cwd();
  const targets = resolveWatchTargets(watchFiles ?? resolveWatchPatterns({ ...options, cwd }));
  const patterns = resolveExistingWatchRoots(targets);
  // Chokidar reads a string as a literal path, and a project may itself live under node_modules.
  const ignored = (path: string) => isWatchPathIgnored(path, currentTargets?.() ?? targets);
  // cli may create multiple watchers
  const newWatcher = watch([], {
    ignoreInitial: false,
    ignorePermissionErrors: true,
    ignored,
  });
  if (onEvent) newWatcher.on("all", onEvent);
  watcherReady.set(
    newWatcher,
    new Promise<void>((resolveReady, rejectReady) => {
      const cleanup = () => {
        newWatcher.off("ready", onReady);
        newWatcher.off("error", onError);
      };
      const onReady = () => {
        cleanup();
        resolveReady();
      };
      const onError = (error: unknown) => {
        cleanup();
        rejectReady(error);
      };

      newWatcher.once("ready", onReady);
      newWatcher.once("error", onError);
    }),
  );
  try {
    newWatcher.add(patterns);
  } catch (error) {
    await newWatcher.close();
    throw error;
  }
  watcher = newWatcher;
  return newWatcher;
}
