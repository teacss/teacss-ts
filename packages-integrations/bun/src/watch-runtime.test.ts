import { describe, expect, it } from "bun:test";
import { join } from "node:path";
import type { BuildConfig, BunPlugin } from "bun";
import { buildConfigForWatch, sourceWatchTarget, TransactionalWatchers } from "./watch-runtime";

class FakeWatcher {
  closed = false;

  constructor(readonly failOnErrorListener = false) {}

  on(event: string) {
    if (event === "error" && this.failOnErrorListener) throw new Error("listener setup failed");
    return this;
  }

  close() {
    this.closed = true;
  }
}

describe("@teacss/bun watch runtime", () => {
  it("compresses child roots beneath an already watched parent", () => {
    const root = join("/workspace", "project");
    const opened: string[] = [];
    const registry = new TransactionalWatchers(
      (directory) => {
        opened.push(directory);
        return new FakeWatcher();
      },
      () => {},
      () => {},
    );

    registry.reconcile([join(root, "src"), join(root, "src", "nested"), root, join("/workspace", "project-other")]);

    expect(registry.roots).toEqual([root, join("/workspace", "project-other")]);
    expect(opened).toEqual([root, join("/workspace", "project-other")]);
    registry.dispose();
  });

  it("keeps the old topology and closes staged watchers when reconciliation fails", () => {
    const first = join("/workspace", "first");
    const second = join("/workspace", "a");
    const third = join("/workspace", "failure");
    const opened = new Map<string, FakeWatcher[]>();
    let failDirectory: string | undefined;
    const registry = new TransactionalWatchers(
      (directory) => {
        const watcher = new FakeWatcher(directory === failDirectory);
        const watchers = opened.get(directory) ?? [];
        watchers.push(watcher);
        opened.set(directory, watchers);
        return watcher;
      },
      () => {},
      () => {},
    );

    registry.reconcile([first]);
    const initial = opened.get(first)?.[0];
    failDirectory = third;

    expect(() => registry.reconcile([second, third])).toThrow("listener setup failed");
    expect(registry.roots).toEqual([first]);
    expect(initial?.closed).toEqual(false);
    expect(opened.get(second)?.[0]?.closed).toEqual(true);
    expect(opened.get(third)?.[0]?.closed).toEqual(true);
    registry.dispose();
  });

  it("does not create watchers when a late reconciliation arrives after dispose", () => {
    const first = join("/workspace", "first");
    const second = join("/workspace", "second");
    const opened: FakeWatcher[] = [];
    const registry = new TransactionalWatchers(
      () => {
        const watcher = new FakeWatcher();
        opened.push(watcher);
        return watcher;
      },
      () => {},
      () => {},
    );

    registry.reconcile([first]);
    registry.dispose();
    registry.reconcile([second]);

    expect(opened.length).toEqual(1);
    expect(opened[0]?.closed).toEqual(true);
    expect(registry.roots).toEqual([]);
  });

  it("omits unsupported metafile options without changing the minimum Bun version", () => {
    const plugin = { name: "teacss", setup() {} } satisfies BunPlugin;
    const config = { entrypoints: ["entry.ts"], metafile: true } satisfies BuildConfig;

    expect(buildConfigForWatch(config, [plugin], "1.3.5")).toEqual({
      entrypoints: ["entry.ts"],
      plugins: [plugin],
    });
    expect(buildConfigForWatch(config, [plugin], "1.3.6")).toEqual({
      entrypoints: ["entry.ts"],
      metafile: true,
      plugins: [plugin],
    });
  });

  it("resolves only the authored glob syntax when the cwd contains brackets", () => {
    expect(sourceWatchTarget(join("/workspace", "[app]"), "src/**/*.tsx")).toEqual(join("/workspace", "[app]", "src"));
  });
});
