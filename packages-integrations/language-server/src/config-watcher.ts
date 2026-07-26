import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { entryDiscoveryFiles, findEntry } from "@teacss/config";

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

export interface ConfigSourceChange {
  uri: string;
}

const frameworkConfigRE = /^(?:vite|svelte|astro|iles)\.config\.(?:js|mjs|cjs|ts|mts|cts)$/;
const excludedDirectoryRE = /[\\/](?:node_modules|dist|\.temp|\.cache|\.git)[\\/]/;

function isInside(directory: string, file: string): boolean {
  const relative = path.relative(directory, file);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
}

function escapeGlobPattern(value: string): string {
  return [...value]
    .map((character) => {
      if (character === "*") return "[*]";
      if (character === "?") return "[?]";
      if (character === "[") return "[[]";
      if (character === "]") return "[]]";
      if (character === "{") return "[{]";
      if (character === "}") return "[}]";
      return character;
    })
    .join("");
}

function customEntryCandidate(root: string): string | undefined {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    const entry = manifest?.teacss?.entry;
    return typeof entry === "string" && entry ? path.resolve(root, entry) : undefined;
  } catch {
    return undefined;
  }
}

function closestContainingRoot(file: string, roots: readonly string[]): string | undefined {
  return roots
    .map((root) => path.normalize(root))
    .filter((root) => isInside(root, file))
    .sort((first, second) => second.length - first.length)[0];
}

function isDiscoveredEntry(file: string, root: string): boolean {
  let directory = path.dirname(file);
  while (isInside(root, directory)) {
    if (path.normalize(findEntry(directory) ?? "") === file) return true;
    if (directory === root) break;
    directory = path.dirname(directory);
  }
  return false;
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
    const escapedPattern = escapeGlobPattern(pattern);
    const globPattern = { baseUri: pathToFileURL(base).href, pattern: escapedPattern };
    watchers.set(`${globPattern.baseUri}\0${escapedPattern}`, { globPattern, kind });
  };

  for (const file of sourceFiles) add(path.dirname(file), path.basename(file));
  for (const root of configRoots) {
    for (const file of entryDiscoveryFiles) add(root, file);
    const customEntry = customEntryCandidate(root);
    if (customEntry) {
      const relativeEntry = path.relative(root, customEntry);
      if (isInside(root, customEntry)) add(root, relativeEntry.split(path.sep).join("/"));
      else add(path.dirname(customEntry), path.basename(customEntry));
    }
  }

  return Array.from(watchers.values());
}

/**
 * The fallback client registration must subscribe broadly enough to discover a
 * new CSS entry, but only entry topology and active config sources justify the
 * expensive context reload.
 */
export function shouldReloadConfigSources(changes: readonly ConfigSourceChange[], sourceFiles: readonly string[], configRoots: readonly string[]): boolean {
  const activeSources = new Set(sourceFiles.map((file) => path.normalize(file)));
  const configuredEntries = new Set(
    configRoots
      .map(customEntryCandidate)
      .filter((file): file is string => !!file)
      .map((file) => path.normalize(file)),
  );

  for (const change of changes) {
    let file: string;
    try {
      file = path.normalize(fileURLToPath(change.uri));
    } catch {
      return true;
    }

    if (activeSources.has(file)) return true;
    if (configuredEntries.has(file)) return true;
    if (excludedDirectoryRE.test(file)) continue;

    const root = closestContainingRoot(file, configRoots);
    if (!root) continue;

    const basename = path.basename(file);
    if (basename === "package.json" || frameworkConfigRE.test(basename)) return true;
    if (path.extname(file).toLowerCase() !== ".css") continue;

    try {
      if (isDiscoveredEntry(file, root)) return true;
    } catch {
      // A malformed package or unreadable candidate needs a reload so the
      // language server can surface its existing config diagnostics.
      return true;
    }
  }

  return false;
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
