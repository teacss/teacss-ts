import path from "node:path";
import { pathToFileURL } from "node:url";
import { entryDiscoveryFiles } from "@teacss/config";

export interface ConfigWatcherDisposable {
  dispose(): void;
}

export interface ConfigWatcherUpdater {
  update(): Promise<void>;
}

export interface ConfigSourceWatcher {
  globPattern: {
    baseUri: string;
    pattern: string;
  };
  kind: number;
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

export function createConfigWatcherUpdater(register: () => Promise<ConfigWatcherDisposable>): ConfigWatcherUpdater {
  let activeWatcher: ConfigWatcherDisposable | undefined;
  let latestVersion = 0;
  let queue: Promise<void> = Promise.resolve();

  return {
    update() {
      const version = ++latestVersion;
      const request = queue.then(async () => {
        if (version !== latestVersion) return;

        const nextWatcher = await register();
        if (version !== latestVersion) {
          nextWatcher.dispose();
          return;
        }

        activeWatcher?.dispose();
        activeWatcher = nextWatcher;
      });

      // Keep the internal queue usable; callers still receive `request` and its rejection.
      queue = request.catch(() => {});
      return request;
    },
  };
}
