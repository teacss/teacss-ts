import { expect, it } from "bun:test";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { type ConfigWatcherDisposable, createConfigSourceWatchers, createConfigWatcherUpdater } from "./config-watcher";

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

it("watches active entries and entry-discovery topology without duplicates", () => {
  const root = path.resolve("/workspace/app");
  const entry = path.join(root, "index.css");

  expect(createConfigSourceWatchers([entry], [root], 7)).toEqual([
    { globPattern: { baseUri: pathToFileURL(root).href, pattern: "index.css" }, kind: 7 },
    { globPattern: { baseUri: pathToFileURL(root).href, pattern: "package.json" }, kind: 7 },
    { globPattern: { baseUri: pathToFileURL(root).href, pattern: "src/index.css" }, kind: 7 },
  ]);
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

  const firstUpdate = updater.update();
  await firstStarted.promise;
  const secondUpdate = updater.update();
  firstRegistration.resolve(disposable("first", disposed));
  await firstUpdate;
  await secondStarted.promise;
  expect(disposed).toEqual(["first"]);

  secondRegistration.resolve(disposable("second", disposed));
  await secondUpdate;
  expect(disposed).toEqual(["first"]);

  await updater.update();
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

  await updater.update();
  await expect(updater.update()).rejects.toThrow("registration failed");
  expect(disposed).toEqual([]);

  await updater.update();
  expect(disposed).toEqual(["current"]);
});
