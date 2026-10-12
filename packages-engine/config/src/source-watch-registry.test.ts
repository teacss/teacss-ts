import { expect, it } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { planSourceWatches } from "./source-scan";
import { SourceWatchRegistry } from "./source-watch-registry";

it("keeps shallow recovery sentinels when the directory disappears after planning", () => {
  const root = fs.mkdtempSync(join(tmpdir(), "teacss-stale-plan-"));
  const tree = join(root, "tree");
  fs.mkdirSync(tree);
  const plans = planSourceWatches([{ kind: "tree", path: tree }]);
  fs.rmdirSync(tree);
  let observations = 0;
  let committedRoots: string[] = [];
  const registry = new SourceWatchRegistry(
    (directory, callback, recursive) => fs.watch(directory, { recursive }, callback),
    () => {
      observations++;
      committedRoots = registry.roots;
    },
    (error) => {
      throw error;
    },
  );
  try {
    registry.reconcile(plans);
    expect(observations).toBe(1);
    expect(committedRoots).toContain(root);
    expect(committedRoots).not.toContain(tree);
    fs.mkdirSync(tree);
    registry.reconcile(planSourceWatches([{ kind: "tree", path: tree }]));
    expect(registry.roots).toContain(tree);
  } finally {
    registry.retire();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

it("prompts one replacement per faulted plan until a relevant event or new topology", () => {
  const handles: Array<{ close: () => void; on: (event: "error", listener: (error: unknown) => void) => void; fail: (error: unknown) => void; emit: (event: string, filename: string | null) => void; closed: boolean }> = [];
  const changes: Array<string | undefined> = [];
  const errors: unknown[] = [];
  const plan = { directory: "/source", recursive: false, identity: "first", children: ["defs.css"] };
  const registry = new SourceWatchRegistry(
    (_directory, emit) => {
      let errorListener = (_error: unknown) => {};
      const handle = {
        closed: false,
        close() {
          this.closed = true;
        },
        on(_event: "error", listener: (error: unknown) => void) {
          errorListener = listener;
        },
        fail(error: unknown) {
          errorListener(error);
        },
        emit,
      };
      handles.push(handle);
      return handle;
    },
    (target) => changes.push(target),
    (error) => errors.push(error),
  );
  try {
    registry.reconcile({ plans: [plan], permissionErrors: [] });
    const first = new Error("first fault");
    handles[0].fail(first);
    expect(handles[0].closed).toBe(true);
    expect(errors).toEqual([first]);
    expect(changes).toEqual([undefined]);
    registry.reconcile({ plans: [plan], permissionErrors: [] });
    handles[0].emit("change", "defs.css");
    handles[0].fail(new Error("stale"));
    handles[1].emit("change", "ignored.css");
    handles[1].fail(new Error("repeated fault"));
    expect(changes).toEqual([undefined]);
    expect(errors).toHaveLength(2);
    registry.reconcile({ plans: [plan], permissionErrors: [] });
    handles[2].emit("change", "defs.css");
    handles[2].fail(new Error("fault after actual event"));
    expect(changes).toEqual([undefined, "/source/defs.css", undefined]);
    registry.reconcile({ plans: [{ ...plan, identity: "replacement" }], permissionErrors: [] });
    handles[3].fail(new Error("new topology fault"));
    expect(changes).toHaveLength(4);
    registry.reconcile({ plans: [], permissionErrors: [] });
    registry.reconcile({ plans: [plan], permissionErrors: [] });
    handles[4].fail(new Error("reintroduced plan fault"));
    expect(changes).toHaveLength(5);
    registry.reconcile({ plans: [plan], permissionErrors: [] });
    registry.retire();
    handles[5].fail(new Error("disposed"));
    handles[5].emit("change", "defs.css");
    expect(errors).toHaveLength(5);
    expect(changes).toHaveLength(5);
    expect(handles.every((handle) => handle.closed)).toBe(true);
  } finally {
    registry.retire();
  }
});

it("does not prompt recovery after error reporting retires the registry", () => {
  let fail = (_error: unknown) => {};
  let observations = 0;
  const registry = new SourceWatchRegistry(
    () => ({
      close() {},
      on(_event, listener) {
        fail = listener;
      },
    }),
    () => {
      observations++;
    },
    () => registry.retire(),
  );
  registry.reconcile({ plans: [{ directory: "/source", recursive: true, identity: "first", children: [] }], permissionErrors: [] });
  fail(new Error("retire"));
  expect(observations).toBe(0);
  expect(registry.roots).toEqual([]);
});

it("retains desired handles on direct create EACCES and spends one retry until a relevant event", () => {
  const parent = { directory: "/fixture", recursive: false, identity: "parent", children: ["source", "config.css"] };
  const healthy = { directory: "/healthy", recursive: true, identity: "healthy", children: [] };
  const failed = { directory: "/fixture/source", recursive: true, identity: "blocked", children: [] };
  const handles: Array<{ directory: string; closed: boolean; emit: (event: string, filename: string | null) => void; close(): void; on(): void }> = [];
  const changes: Array<string | undefined> = [];
  const errors: unknown[] = [];
  let denied = true;
  let cause = Object.freeze(Object.assign(new Error("denied"), { code: "EACCES" }));
  const registry = new SourceWatchRegistry(
    (directory, emit) => {
      if (directory === failed.directory && denied) throw cause;
      const handle = {
        directory,
        closed: false,
        emit,
        close() {
          this.closed = true;
        },
        on() {},
      };
      handles.push(handle);
      return handle;
    },
    (target) => changes.push(target),
    (error) => errors.push(error),
  );
  try {
    registry.reconcile({ plans: [parent, healthy, failed], permissionErrors: [] });
    expect(registry.roots.sort()).toEqual(["/fixture", "/healthy"]);
    expect(handles.every((handle) => !handle.closed)).toBe(true);
    expect(errors[0]).toBe(cause);
    expect(changes).toEqual([undefined]);
    cause = Object.freeze(Object.assign(new Error("still denied"), { code: "EACCES" }));
    registry.reconcile({ plans: [parent, healthy, failed], permissionErrors: [] });
    expect(errors[1]).toBe(cause);
    expect(changes).toEqual([undefined]);
    const sentinel = handles.find((handle) => handle.directory === parent.directory)!;
    sentinel.emit("change", "unrelated");
    registry.reconcile({ plans: [parent, healthy, failed], permissionErrors: [] });
    expect(changes).toEqual([undefined]);
    sentinel.emit("rename", "source");
    registry.reconcile({ plans: [parent, healthy, failed], permissionErrors: [] });
    expect(changes).toEqual([undefined, "/fixture/source", undefined]);
    registry.reconcile({ plans: [parent, healthy, failed], permissionErrors: [] });
    expect(changes).toHaveLength(3);
    registry.reconcile({ plans: [parent, healthy, { ...failed, identity: "replacement" }], permissionErrors: [] });
    expect(changes).toHaveLength(4);
    registry.reconcile({ plans: [parent, healthy], permissionErrors: [] });
    registry.reconcile({ plans: [parent, healthy, failed], permissionErrors: [] });
    expect(changes).toHaveLength(5);
    denied = false;
    registry.reconcile({ plans: [parent, healthy, failed], permissionErrors: [] });
    expect(registry.roots.sort()).toEqual(["/fixture", "/fixture/source", "/healthy"]);
    registry.retire();
    expect(handles.every((handle) => handle.closed)).toBe(true);
    sentinel.emit("rename", "source");
    expect(changes).toHaveLength(5);
  } finally {
    registry.retire();
  }
});

it.each([new AggregateError([Object.assign(new Error("denied"), { code: "EACCES" })]), Object.assign(new Error("permission"), { code: "EPERM" }), Object.assign(new Error("capacity"), { code: "EMFILE" })])("rolls back all staged handles for unexpected creation failure %p", (cause) => {
  const old = { directory: "/old", recursive: false, identity: "old", children: ["config.css"] };
  const added = { directory: "/added", recursive: false, identity: "added", children: ["source"] };
  const denied = { directory: "/denied", recursive: true, identity: "denied", children: [] };
  const failed = { directory: "/unexpected", recursive: true, identity: "unexpected", children: [] };
  const handles: Array<{ directory: string; closed: boolean; close(): void; on(): void }> = [];
  const errors: unknown[] = [];
  const changes: unknown[] = [];
  const registry = new SourceWatchRegistry(
    (directory) => {
      if (directory === denied.directory) throw Object.assign(new Error("denied"), { code: "EACCES" });
      if (directory === failed.directory) throw cause;
      const handle = {
        directory,
        closed: false,
        close() {
          this.closed = true;
        },
        on() {},
      };
      handles.push(handle);
      return handle;
    },
    (target) => changes.push(target),
    (error) => errors.push(error),
  );
  try {
    registry.reconcile({ plans: [old], permissionErrors: [] });
    expect(() => registry.reconcile({ plans: [added, denied, failed], permissionErrors: [] })).toThrow(cause);
    expect(registry.roots).toEqual(["/old"]);
    expect(handles.find((handle) => handle.directory === "/added")?.closed).toBe(true);
    expect(handles[0].closed).toBe(false);
    expect(errors).toEqual([]);
    expect(changes).toEqual([]);
  } finally {
    registry.retire();
  }
});

it.each(["retire", "remove"] as const)("does not prompt or retain obsolete handles after error reporting calls %s", (action) => {
  const sentinel = { directory: "/parent", recursive: false, identity: "parent", children: ["source"] };
  const failed = { directory: "/parent/source", recursive: true, identity: "blocked", children: [] };
  const cause = Object.assign(new Error("denied"), { code: "EACCES" });
  let closed = false;
  const changes: unknown[] = [];
  const registry = new SourceWatchRegistry(
    (directory) => {
      if (directory === failed.directory) throw cause;
      return {
        close() {
          closed = true;
        },
        on() {},
      };
    },
    (target) => changes.push(target),
    (error) => {
      expect(error).toBe(cause);
      if (action === "retire") registry.retire();
      else registry.reconcile({ plans: [], permissionErrors: [] });
    },
  );
  try {
    registry.reconcile({ plans: [sentinel, failed], permissionErrors: [] });
    expect(closed).toBe(true);
    expect(registry.roots).toEqual([]);
    expect(changes).toEqual([]);
  } finally {
    registry.retire();
  }
});

it("coalesces create failures while retaining the previous desired topology", () => {
  const existing = { directory: "/existing", recursive: true, identity: "existing", children: [] };
  const failures = ["/first", "/second"].map((directory) => ({ directory, recursive: true, identity: directory, children: [] }));
  const causes = failures.map((plan) => Object.assign(new Error(plan.directory), { code: "EACCES" }));
  const errors: unknown[] = [];
  const changes: unknown[] = [];
  let closed = false;
  const registry = new SourceWatchRegistry(
    (directory) => {
      const index = failures.findIndex((plan) => plan.directory === directory);
      if (index !== -1) throw causes[index];
      return {
        close() {
          closed = true;
        },
        on() {},
      };
    },
    (target) => changes.push(target),
    (error) => errors.push(error),
  );
  try {
    registry.reconcile({ plans: [existing], permissionErrors: [] });
    registry.reconcile({ plans: [existing, ...failures], permissionErrors: [] });
    expect(registry.roots).toEqual([existing.directory]);
    expect(closed).toBe(false);
    expect(errors).toHaveLength(2);
    expect(errors).toContain(causes[0]);
    expect(errors).toContain(causes[1]);
    expect(changes).toEqual([undefined]);
    registry.reconcile({ plans: [existing, ...failures], permissionErrors: [] });
    expect(errors).toHaveLength(4);
    expect(changes).toEqual([undefined]);
  } finally {
    registry.retire();
  }
});

it("rolls back EACCES thrown while installing the error listener", () => {
  const cause = Object.assign(new Error("listener registration"), { code: "EACCES" });
  let closed = false;
  const registry = new SourceWatchRegistry(
    () => ({
      close() {
        closed = true;
      },
      on() {
        throw cause;
      },
    }),
    () => {
      throw new Error("unexpected retry");
    },
    () => {
      throw new Error("unexpected report");
    },
  );
  try {
    expect(() => registry.reconcile({ plans: [{ directory: "/source", recursive: true, identity: "source", children: [] }], permissionErrors: [] })).toThrow(cause);
    expect(closed).toBe(true);
    expect(registry.roots).toEqual([]);
  } finally {
    registry.retire();
  }
});

it("resets denied-plan recovery only for its affected route, including ambiguous and equivalent native names", () => {
  const parent = { directory: "/fixture", recursive: false, identity: "parent", children: ["Sourcé", "config.css"] };
  const healthy = { directory: "/healthy", recursive: true, identity: "healthy", children: [] };
  const failed = { directory: "/fixture/Sourcé", recursive: true, identity: "denied", children: [] };
  const callbacks = new Map<string, (event: string, filename: string | null) => void>();
  const changes: Array<string | undefined> = [];
  const registry = new SourceWatchRegistry(
    (directory, callback) => {
      if (directory === failed.directory) throw Object.assign(new Error("denied"), { code: "EACCES" });
      callbacks.set(directory, callback);
      return { close() {}, on() {} };
    },
    (target) => changes.push(target),
    () => {},
  );
  try {
    const plans = [parent, healthy, failed];
    registry.reconcile({ plans, permissionErrors: [] });
    expect(changes).toEqual([undefined]);
    for (const filename of ["nested/keep.css", null]) {
      changes.length = 0;
      callbacks.get(healthy.directory)!("change", filename);
      registry.reconcile({ plans, permissionErrors: [] });
      expect(changes).toHaveLength(1);
      expect(changes).toEqual([filename === null ? undefined : "/healthy/nested/keep.css"]);
    }
    changes.length = 0;
    callbacks.get(parent.directory)!("change", "config.css");
    registry.reconcile({ plans, permissionErrors: [] });
    expect(changes).toHaveLength(1);
    expect(changes).toEqual(["/fixture/config.css"]);
    for (const filename of ["SOURCÉ", null]) {
      changes.length = 0;
      callbacks.get(parent.directory)!("rename", filename);
      registry.reconcile({ plans, permissionErrors: [] });
      expect(changes).toEqual([filename === null ? undefined : "/fixture/SOURCÉ", undefined]);
    }
  } finally {
    registry.retire();
  }
});
