export interface ConfigWatcherDisposable {
  dispose(): void;
}

export interface ConfigWatcherUpdater {
  update(): Promise<void>;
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
