import { existsSync } from "node:fs";
import process from "node:process";
import { entryDiscoveryFiles } from "@teacss/config";
import type { FSWatcher } from "chokidar";
import { dirname, normalize, resolve } from "pathe";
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
  return (...arguments_: Arguments): Promise<Result> => {
    const result = tail.then(() => task(...arguments_));
    tail = result.then(
      () => undefined,
      (error) => onError(error),
    );
    return result;
  };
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
  return [...existing];
}

export function resolveConfigWatchFiles(cwd: string, configPath: string | undefined, activeSources: string[]) {
  const sources = activeSources.map(normalize);
  const target = normalize(resolve(cwd, configPath || "."));
  // A target equal to the active source is an explicit CSS entry. Otherwise it
  // is a discovery root whose package/convention candidates may change.
  if (sources.includes(target)) return sources;

  return Array.from(new Set([...sources, ...entryDiscoveryFiles.map((file) => resolve(target, file))]));
}

export function isOutputFile(cwd: string, outputFiles: Iterable<string>, file: string) {
  const absoluteFile = resolve(cwd, file);
  for (const outputFile of outputFiles) {
    if (resolve(cwd, outputFile) === absoluteFile) return true;
  }
  return false;
}

export function waitForWatcherReady(target: FSWatcher) {
  return watcherReady.get(target) ?? Promise.resolve();
}

export async function getWatcher(options?: ResolvedCliOptions, onEvent?: (type: string, file: string) => void, watchFiles?: string[]) {
  // test case entry without options
  if (watcher && !options) return watcher;

  if (!options) return { close: () => {} } as unknown as FSWatcher;

  const { watch } = await import("chokidar");
  const ignored = ["**/{.git,node_modules}/**"];
  const patterns = resolveExistingWatchRoots(watchFiles ?? resolveWatchPatterns({ ...options, cwd: options.cwd || process.cwd() }));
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
  newWatcher.add(patterns);
  watcher = newWatcher;
  return newWatcher;
}
