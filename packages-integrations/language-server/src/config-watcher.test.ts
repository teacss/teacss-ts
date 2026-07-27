import { expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { type ConfigWatcherDisposable, createConfigSourceWatchers, createConfigWatcherUpdater, shouldReloadConfigSources } from "./config-watcher";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

function disposable(name: string, disposed: string[]): ConfigWatcherDisposable {
  return {
    dispose() {
      disposed.push(name);
    },
  };
}

function watchers(name: string) {
  return [{ globPattern: name, kind: 7 }];
}

it("watches active entries and entry-discovery topology without duplicates", () => {
  const root = path.resolve("/workspace/app");
  const entry = path.join(root, "index.css");

  expect(createConfigSourceWatchers([entry], [root], 7)).toEqual([
    { globPattern: { baseUri: pathToFileURL(root).href, pattern: "index.css" }, kind: 7 },
    { globPattern: { baseUri: pathToFileURL(root).href, pattern: "**/{package.json,index.css}" }, kind: 7 },
  ]);
});

it("keeps a root-scoped recursive watcher for unknown nested entries", () => {
  const root = path.resolve("/workspace");
  const entry = path.join(root, "index.css");
  const watchers = createConfigSourceWatchers([entry], [root], 7);

  expect(watchers.find(({ globPattern }) => typeof globPattern !== "string" && globPattern.pattern === "**/{package.json,index.css}")).toEqual({
    globPattern: { baseUri: pathToFileURL(root).href, pattern: "**/{package.json,index.css}" },
    kind: 7,
  });
  expect(watchers.some(({ globPattern }) => globPattern === "**/*.css")).toEqual(false);
});

it("watches a package override target before the custom entry exists", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "teacss-config-watch-"));
  writeFileSync(path.join(root, "package.json"), JSON.stringify({ teacss: { entry: "styles/[tea].css" } }));

  try {
    expect(createConfigSourceWatchers([], [root], 7)).toEqual([
      { globPattern: { baseUri: pathToFileURL(root).href, pattern: "**/{package.json,index.css}" }, kind: 7 },
      { globPattern: { baseUri: pathToFileURL(root).href, pattern: "styles/[[]tea[]].css" }, kind: 7 },
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("finds nested package override targets without scanning ignored directories", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "teacss-config-nested-watch-"));
  const nestedRoot = path.join(root, "packages", "app");
  const dependencyRoot = path.join(root, "node_modules", "dependency");
  const outputRoot = path.join(root, "dist", "generated");
  mkdirSync(nestedRoot, { recursive: true });
  mkdirSync(dependencyRoot, { recursive: true });
  mkdirSync(outputRoot, { recursive: true });
  writeFileSync(path.join(nestedRoot, "package.json"), JSON.stringify({ teacss: { entry: "styles/tea.css" } }));
  writeFileSync(path.join(dependencyRoot, "package.json"), JSON.stringify({ teacss: { entry: "dependency.css" } }));
  writeFileSync(path.join(outputRoot, "package.json"), JSON.stringify({ teacss: { entry: "generated.css" } }));

  try {
    expect(createConfigSourceWatchers([], [root], 7)).toEqual([
      { globPattern: { baseUri: pathToFileURL(root).href, pattern: "**/{package.json,index.css}" }, kind: 7 },
      { globPattern: { baseUri: pathToFileURL(nestedRoot).href, pattern: "styles/tea.css" }, kind: 7 },
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("reloads when a configured entry is created outside its workspace root", () => {
  const base = mkdtempSync(path.join(os.tmpdir(), "teacss-config-external-"));
  const root = path.join(base, "workspace");
  const externalEntry = path.join(base, "shared", "tea.css");
  mkdirSync(root);
  mkdirSync(path.dirname(externalEntry));
  writeFileSync(path.join(root, "package.json"), JSON.stringify({ teacss: { entry: "../shared/tea.css" } }));
  writeFileSync(externalEntry, "/* external package override */\n");

  try {
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(externalEntry).href }], [], [root])).toEqual(true);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

it("reloads when a nested custom non-CSS entry is created", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "teacss-config-nested-pcss-"));
  const nestedRoot = path.join(root, "packages", "app");
  const customEntry = path.join(nestedRoot, "styles", "tea.pcss");
  mkdirSync(path.dirname(customEntry), { recursive: true });
  writeFileSync(path.join(nestedRoot, "package.json"), JSON.stringify({ teacss: { entry: "styles/tea.pcss" } }));
  writeFileSync(customEntry, "/* nested package override */\n");

  try {
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(customEntry).href }], [], [root])).toEqual(true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("reloads when a nested custom entry is created outside its workspace root", () => {
  const base = mkdtempSync(path.join(os.tmpdir(), "teacss-config-nested-external-"));
  const root = path.join(base, "workspace");
  const nestedRoot = path.join(root, "packages", "app");
  const externalEntry = path.join(base, "shared", "tea.css");
  mkdirSync(nestedRoot, { recursive: true });
  mkdirSync(path.dirname(externalEntry), { recursive: true });
  writeFileSync(path.join(nestedRoot, "package.json"), JSON.stringify({ teacss: { entry: path.relative(nestedRoot, externalEntry) } }));
  writeFileSync(externalEntry, "/* nested external package override */\n");

  try {
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(externalEntry).href }], [], [root])).toEqual(true);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

it("reloads only active sources and entry-discovery changes", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "teacss-config-change-"));
  const unrelated = path.join(root, "component.css");
  const entry = path.join(root, "index.css");
  const manifest = path.join(root, "package.json");
  const dependency = path.join(root, "node_modules", "preset.css");
  const buildEntry = path.join(root, "dist", "index.css");
  const frameworkConfig = path.join(root, "vite.config.ts");
  mkdirSync(path.dirname(dependency), { recursive: true });
  mkdirSync(path.dirname(buildEntry), { recursive: true });
  writeFileSync(unrelated, ".component { color: red; }\n");
  writeFileSync(dependency, "/* active preset source */\n");
  writeFileSync(buildEntry, "@teacss;\n");
  writeFileSync(frameworkConfig, "export default {};\n");

  try {
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(unrelated).href }], [], [root])).toEqual(false);
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(dependency).href }], [dependency], [root])).toEqual(true);
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(path.join(root, "node_modules", "package.json")).href }], [], [root])).toEqual(false);
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(buildEntry).href }], [], [root])).toEqual(false);
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(frameworkConfig).href }], [], [root])).toEqual(false);

    writeFileSync(entry, "@teacss;\n");
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(entry).href }], [], [root])).toEqual(true);

    writeFileSync(manifest, JSON.stringify({ teacss: { entry: "styles/tea.css" } }));
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(manifest).href }], [], [root])).toEqual(true);

    const customEntry = path.join(root, "styles", "tea.css");
    mkdirSync(path.dirname(customEntry), { recursive: true });
    writeFileSync(customEntry, "/* package override */\n");
    expect(shouldReloadConfigSources([{ uri: pathToFileURL(customEntry).href }], [], [root])).toEqual(true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("reuses the active registration when the watcher snapshot is unchanged", async () => {
  const disposed: string[] = [];
  let registrations = 0;
  const updater = createConfigWatcherUpdater(async () => {
    registrations++;
    return disposable(`watcher-${registrations}`, disposed);
  });

  await updater.update([...watchers("first"), ...watchers("second")]);
  await updater.update([...watchers("second"), ...watchers("first")]);

  expect(registrations).toEqual(1);
  expect(disposed).toEqual([]);
});

it("coalesces concurrent updates for the same watcher snapshot", async () => {
  const registration = deferred<ConfigWatcherDisposable>();
  const registrationStarted = deferred<void>();
  let registrations = 0;
  const updater = createConfigWatcherUpdater(() => {
    registrations++;
    registrationStarted.resolve();
    return registration.promise;
  });

  const first = updater.update(watchers("same"));
  const second = updater.update(watchers("same"));
  await registrationStarted.promise;

  expect(first === second).toEqual(true);
  expect(registrations).toEqual(1);
  registration.resolve(disposable("watcher", []));
  await Promise.all([first, second]);
});

it("disposes a stale registration and keeps only the latest watcher active", async () => {
  const disposed: string[] = [];
  const firstRegistration = deferred<ConfigWatcherDisposable>();
  const secondRegistration = deferred<ConfigWatcherDisposable>();
  const firstStarted = deferred<void>();
  const secondStarted = deferred<void>();
  let registrations = 0;
  const updater = createConfigWatcherUpdater(() => {
    registrations++;
    if (registrations === 1) {
      firstStarted.resolve();
      return firstRegistration.promise;
    }
    if (registrations === 2) {
      secondStarted.resolve();
      return secondRegistration.promise;
    }
    return Promise.resolve(disposable("third", disposed));
  });

  const firstUpdate = updater.update(watchers("first"));
  await firstStarted.promise;
  const secondUpdate = updater.update(watchers("second"));
  firstRegistration.resolve(disposable("first", disposed));
  await firstUpdate;
  await secondStarted.promise;
  expect(disposed).toEqual(["first"]);

  secondRegistration.resolve(disposable("second", disposed));
  await secondUpdate;
  expect(disposed).toEqual(["first"]);

  await updater.update(watchers("third"));
  expect(disposed).toEqual(["first", "second"]);
});

it("keeps the active watcher when replacement registration fails and recovers", async () => {
  const disposed: string[] = [];
  let registrations = 0;
  const updater = createConfigWatcherUpdater(async () => {
    registrations++;
    if (registrations === 1) return disposable("current", disposed);
    if (registrations === 2) throw new Error("registration failed");
    return disposable("replacement", disposed);
  });

  await updater.update(watchers("current"));
  await expect(updater.update(watchers("failed"))).rejects.toThrow("registration failed");
  expect(disposed).toEqual([]);

  await updater.update(watchers("replacement"));
  expect(disposed).toEqual(["current"]);
});
