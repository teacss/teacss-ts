import { describe, expect, it } from "bun:test";
import { join } from "node:path";
import { type SourceWatchPlan, SourceWatchRegistry, sourceWatchTargets } from "@teacss/config/internal/source-scan";
import type { BuildConfig, BunPlugin } from "bun";
import { buildConfigForWatch } from "./watch-runtime";

const plan = (directory: string): SourceWatchPlan => ({ directory, recursive: true, children: [], identity: "initial" });

class FakeWatcher {
  closed = false;
  errorListener: ((error: unknown) => void) | undefined;

  constructor(readonly failOnErrorListener = false) {}

  on(event: string, listener: (error: unknown) => void) {
    if (event === "error" && this.failOnErrorListener) throw new Error("listener setup failed");
    if (event === "error") this.errorListener = listener;
    return this;
  }

  fail(error: unknown) {
    this.errorListener?.(error);
  }

  close() {
    this.closed = true;
  }
}

describe("@teacss/bun watch runtime", () => {
  it("compresses child roots beneath an already watched parent", () => {
    const root = join("/workspace", "project");
    const opened: string[] = [];
    const registry = new SourceWatchRegistry(
      (directory) => {
        opened.push(directory);
        return new FakeWatcher();
      },
      () => {},
      () => {},
    );

    registry.reconcile({ plans: [join(root, "src"), join(root, "src", "nested"), root, join("/workspace", "project-other")].map(plan), permissionErrors: [] });

    expect(registry.roots).toEqual([root, join("/workspace", "project-other")]);
    expect(opened).toEqual([root, join("/workspace", "project-other")]);
    registry.retire();
  });

  it("keeps the old topology and closes staged watchers when reconciliation fails", () => {
    const first = join("/workspace", "first");
    const second = join("/workspace", "a");
    const third = join("/workspace", "failure");
    const opened = new Map<string, FakeWatcher[]>();
    let failDirectory: string | undefined;
    const registry = new SourceWatchRegistry(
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

    registry.reconcile({ plans: [first].map(plan), permissionErrors: [] });
    const initial = opened.get(first)?.[0];
    failDirectory = third;

    expect(() => registry.reconcile({ plans: [second, third].map(plan), permissionErrors: [] })).toThrow("listener setup failed");
    expect(registry.roots).toEqual([first]);
    expect(initial?.closed).toEqual(false);
    expect(opened.get(second)?.[0]?.closed).toEqual(true);
    expect(opened.get(third)?.[0]?.closed).toEqual(true);
    registry.retire();
  });

  it("does not create watchers when a late reconciliation arrives after dispose", () => {
    const first = join("/workspace", "first");
    const second = join("/workspace", "second");
    const opened: FakeWatcher[] = [];
    const registry = new SourceWatchRegistry(
      () => {
        const watcher = new FakeWatcher();
        opened.push(watcher);
        return watcher;
      },
      () => {},
      () => {},
    );

    registry.reconcile({ plans: [first].map(plan), permissionErrors: [] });
    registry.retire();
    registry.reconcile({ plans: [second].map(plan), permissionErrors: [] });

    expect(opened.length).toEqual(1);
    expect(opened[0]?.closed).toEqual(true);
    expect(registry.roots).toEqual([]);
  });

  it("removes and replaces a watcher after an asynchronous watcher error", () => {
    const root = join("/workspace", "project");
    const opened: FakeWatcher[] = [];
    const errors: unknown[] = [];
    const registry = new SourceWatchRegistry(
      () => {
        const watcher = new FakeWatcher();
        opened.push(watcher);
        return watcher;
      },
      () => {},
      (error) => errors.push(error),
    );

    registry.reconcile({ plans: [root].map(plan), permissionErrors: [] });
    const failure = new Error("watch failed");
    opened[0].fail(failure);

    expect(opened[0].closed).toEqual(true);
    expect(registry.roots).toEqual([]);
    expect(errors).toEqual([failure]);

    registry.reconcile({ plans: [root].map(plan), permissionErrors: [] });
    expect(opened.length).toEqual(2);
    expect(registry.roots).toEqual([root]);
    registry.retire();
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
    expect(sourceWatchTargets(["src/**/*.tsx"], join("/workspace", "[app]"))).toEqual([{ kind: "tree", path: join("/workspace", "[app]", "src") }]);
  });
});

it("ignores obsolete native events and errors after replacing an exact handle", () => {
  const events: Array<(type: string, filename: string | Buffer | null) => void> = [];
  const handles: FakeWatcher[] = [];
  const changes: (string | undefined)[] = [];
  const errors: unknown[] = [];
  const registry = new SourceWatchRegistry(
    (_directory, emit) => {
      events.push(emit);
      const handle = new FakeWatcher();
      handles.push(handle);
      return handle;
    },
    (target) => changes.push(target),
    (error) => errors.push(error),
  );
  registry.reconcile({ plans: [plan("/first")], permissionErrors: [] });
  registry.reconcile({ plans: [plan("/next")], permissionErrors: [] });
  events[0]("change", "defs.css");
  handles[0].fail(new Error("stale handle"));
  expect(changes).toEqual([]);
  expect(errors).toEqual([]);
  events[1]("change", "defs.css");
  expect(changes).toEqual(["/next/defs.css"]);
  registry.retire();
  events[1]("change", "defs.css");
  expect(changes).toEqual(["/next/defs.css"]);
});

it("rolls back partially opened native handles and tolerates reentrant retirement", () => {
  const handles: FakeWatcher[] = [];
  let retireOnOpen = false;
  let failOpen = false;
  const registry = new SourceWatchRegistry(
    (directory) => {
      if (failOpen && directory === "/third-long") throw new Error("open failed");
      const handle = new FakeWatcher();
      handles.push(handle);
      if (retireOnOpen) registry.retire();
      return handle;
    },
    () => {},
    () => {},
  );
  registry.reconcile({ plans: [plan("/first")], permissionErrors: [] });
  failOpen = true;
  expect(() => registry.reconcile({ plans: [plan("/second"), plan("/third-long")], permissionErrors: [] })).toThrow("open failed");
  expect(handles.map((handle) => handle.closed)).toEqual([false, true]);
  failOpen = false;
  retireOnOpen = true;
  registry.reconcile({ plans: [plan("/second")], permissionErrors: [] });
  registry.retire();
  expect(handles.every((handle) => handle.closed)).toBe(true);
});
