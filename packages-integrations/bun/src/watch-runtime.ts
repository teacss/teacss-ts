import { dirname, isAbsolute, normalize, relative, resolve, sep } from "node:path";
import type { BuildConfig, BunPlugin } from "bun";
import { isDynamicPattern } from "tinyglobby";

type WatchHandle = {
  close(): void;
  on(event: "error", listener: (error: unknown) => void): unknown;
};

type WatchFactory = (directory: string, onChange: (eventType: string, filename: string | Buffer | null) => void) => WatchHandle;

function isWithin(parent: string, candidate: string): boolean {
  const path = relative(parent, candidate);
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

function compressWatchRoots(directories: Iterable<string>): string[] {
  const candidates = Array.from(new Set(Array.from(directories, normalize))).sort((a, b) => a.length - b.length || a.localeCompare(b));
  const roots: string[] = [];
  for (const candidate of candidates) {
    if (!roots.some((parent) => isWithin(parent, candidate))) roots.push(candidate);
  }
  return roots;
}

export function sourceWatchTarget(base: string, pattern: string): string {
  let target = pattern;
  while (isDynamicPattern(target)) {
    const parent = dirname(target);
    if (parent === target) break;
    target = parent;
  }
  return resolve(base, target);
}

export class TransactionalWatchers {
  #disposed = false;
  #watchers = new Map<string, WatchHandle>();

  constructor(
    private readonly createWatcher: WatchFactory,
    private readonly onChange: (target: string | undefined) => void,
    private readonly onError: (error: unknown) => void,
  ) {}

  get roots(): string[] {
    return [...this.#watchers.keys()];
  }

  covers(target: string): boolean {
    for (const root of this.#watchers.keys()) {
      if (isWithin(root, target)) return true;
    }
    return false;
  }

  reconcile(directories: Iterable<string>): void {
    if (this.#disposed) return;

    const nextRoots = compressWatchRoots(directories);
    const next = new Set(nextRoots);
    const staged = new Map<string, WatchHandle>();

    try {
      for (const directory of nextRoots) {
        if (this.#watchers.has(directory)) continue;
        let watcher: WatchHandle | undefined;
        try {
          watcher = this.createWatcher(directory, (_eventType, filename) => {
            this.onChange(filename == null ? undefined : resolve(directory, filename.toString()));
          });
          const activeWatcher = watcher;
          watcher.on("error", (error) => {
            if (this.#watchers.get(directory) === activeWatcher) {
              this.#watchers.delete(directory);
              this.closeWatcher(activeWatcher);
            }
            this.onError(error);
          });
          staged.set(directory, watcher);
        } catch (error) {
          if (watcher) this.closeWatcher(watcher);
          throw error;
        }
      }
    } catch (error) {
      for (const watcher of staged.values()) this.closeWatcher(watcher);
      throw error;
    }

    if (this.#disposed) {
      for (const watcher of staged.values()) this.closeWatcher(watcher);
      return;
    }

    const committed = new Map<string, WatchHandle>();
    for (const directory of nextRoots) {
      const watcher = this.#watchers.get(directory) ?? staged.get(directory);
      if (watcher) committed.set(directory, watcher);
    }
    const previous = this.#watchers;
    this.#watchers = committed;
    for (const [directory, watcher] of previous) {
      if (!next.has(directory)) this.closeWatcher(watcher);
    }
  }

  dispose(): void {
    if (this.#disposed) return;
    this.#disposed = true;
    const watchers = this.#watchers;
    this.#watchers = new Map();
    for (const watcher of watchers.values()) this.closeWatcher(watcher);
  }

  private closeWatcher(watcher: WatchHandle): void {
    try {
      watcher.close();
    } catch (error) {
      this.onError(error);
    }
  }
}

export function buildConfigForWatch(buildConfig: BuildConfig, plugins: BunPlugin[], bunVersion = Bun.version): BuildConfig {
  const compatibleBuildConfig = { ...buildConfig };
  delete compatibleBuildConfig.metafile;
  if (Bun.semver.satisfies(bunVersion, ">=1.3.6")) compatibleBuildConfig.metafile = true;
  return { ...compatibleBuildConfig, plugins };
}
