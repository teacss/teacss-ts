import path from "node:path";
import { pathToFileURL } from "node:url";
import { entryDiscoveryFiles } from "@teacss/config";

export interface ConfigWatcherDisposable {
  dispose(): void;
}

export interface ConfigWatcherUpdater {
  update(watchers: readonly ConfigSourceWatcher[]): Promise<void>;
}

export interface ConfigSourceWatcher {
  globPattern: string | { baseUri: string; pattern: string };
  kind?: number;
}

function watcherSnapshot(watchers: readonly ConfigSourceWatcher[]): string {
  const entries = watchers.map(({ globPattern, kind }) => (typeof globPattern === "string" ? `${kind ?? ""}\0${globPattern}` : `${kind ?? ""}\0${globPattern.baseUri}\0${globPattern.pattern}`));
  return JSON.stringify(entries.sort());
}

/**
 * Watch both the active entry and the files that can change entry discovery.
 * Without the topology files, adding a package override or a higher-priority
 * `index.css` leaves the language server attached to the old entry.
 */
export function createConfigSourceWatchers(sourceFiles: readonly string[], configRoots: readonly string[], kind: number): ConfigSourceWatcher[] {
  const watchers = new Map<string, ConfigSourceWatcher>();
  const add = (base: string, pattern: string) => {
    const globPattern = { baseUri: pathToFileURL(base).href, pattern };
    watchers.set(`${globPattern.baseUri}\0${pattern}`, { globPattern, kind });
  };

  for (const file of sourceFiles) add(path.dirname(file), path.basename(file));
  for (const root of configRoots) {
    for (const file of entryDiscoveryFiles) add(root, file);
  }

  return Array.from(watchers.values());
}

export function createConfigWatcherUpdater(register: (watchers: readonly ConfigSourceWatcher[]) => Promise<ConfigWatcherDisposable>): ConfigWatcherUpdater {
  let activeWatcher: ConfigWatcherDisposable | undefined;
  let activeSnapshot: string | undefined;
  let pendingSnapshot: string | undefined;
  let pendingRequest: Promise<void> | undefined;
  let latestVersion = 0;
  let queue: Promise<void> = Promise.resolve();

  return {
    update(watchers) {
      const snapshot = watcherSnapshot(watchers);
      if (pendingRequest && pendingSnapshot === snapshot) return pendingRequest;
      if (!pendingRequest && activeSnapshot === snapshot) return Promise.resolve();

      const version = ++latestVersion;
      const request = queue.then(async () => {
        if (version !== latestVersion) return;
        if (activeSnapshot === snapshot) return;

        const nextWatcher = await register(watchers);
        if (version !== latestVersion) {
          nextWatcher.dispose();
          return;
        }

        activeWatcher?.dispose();
        activeWatcher = nextWatcher;
        activeSnapshot = snapshot;
      });

      // Keep the internal queue usable; callers still receive `request` and its rejection.
      queue = request.catch(() => {});
      pendingSnapshot = snapshot;
      pendingRequest = request;
      const clearPending = () => {
        if (pendingRequest === request) {
          pendingRequest = undefined;
          pendingSnapshot = undefined;
        }
      };
      void request.then(clearPending, clearPending);
      return request;
    },
  };
}
