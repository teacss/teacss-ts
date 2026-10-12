import { expect, it, spyOn } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { planSourceWatches } from "./source-scan";
import { SourceWatchRegistry } from "./source-watch-registry";

it.each(["statSync", "lstatSync", "readlinkSync"] as const)("retains verified routes and original %s permission failures", (operation) => {
  const root = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), "teacss-plan-denied-")));
  const blocked = join(root, "blocked");
  const healthy = join(root, "healthy");
  const physical = join(root, "physical");
  fs.mkdirSync(physical);
  fs.mkdirSync(healthy);
  if (operation === "statSync") fs.mkdirSync(blocked);
  else fs.symlinkSync(physical, blocked);
  const cause = Object.freeze(Object.assign(new Error("denied"), { code: "EACCES", path: blocked }));
  const native = { statSync: fs.statSync, lstatSync: fs.lstatSync, readlinkSync: fs.readlinkSync }[operation];
  const reads: string[] = [];
  const intercepted = spyOn(fs, operation).mockImplementation(((...args: Parameters<typeof native>) => {
    reads.push(String(args[0]));
    if (args[0] === blocked) throw cause;
    return Reflect.apply(native, fs, args);
  }) as typeof native);
  try {
    const planning = planSourceWatches([
      { kind: "tree", path: blocked },
      { kind: "tree", path: blocked },
      { kind: "exact", path: join(blocked, "defs.css") },
      { kind: "tree", path: healthy },
    ]);
    expect(planning.permissionErrors.length).toBeGreaterThan(0);
    expect(planning.permissionErrors.every((error) => error === cause)).toBe(true);
    expect(planning.plans).toContainEqual(expect.objectContaining({ directory: healthy, recursive: true }));
    expect(planning.plans).toContainEqual(expect.objectContaining({ directory: root, recursive: false, children: ["blocked", "healthy"] }));
    expect(planning.plans.filter((plan) => plan.recursive).every((plan) => plan.directory === healthy || (operation !== "statSync" && plan.directory === blocked))).toBe(true);
    if (operation === "statSync") {
      expect(reads.filter((path) => path === blocked)).toHaveLength(1);
      expect(planning.plans.some((plan) => plan.directory === blocked)).toBe(false);
    } else {
      expect(planning.plans.some((plan) => plan.directory === physical)).toBe(false);
    }
  } finally {
    intercepted.mockRestore();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

it.each(["statSync", "lstatSync", "readlinkSync"] as const)("throws unexpected %s failures immediately without observing later roots", (operation) => {
  const root = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), "teacss-plan-hard-error-")));
  const blocked = join(root, "blocked");
  const later = join(root, "later");
  fs.symlinkSync("missing", blocked);
  const native = { statSync: fs.statSync, lstatSync: fs.lstatSync, readlinkSync: fs.readlinkSync }[operation];
  let cause: unknown;
  const reads: string[] = [];
  const intercepted = spyOn(fs, operation).mockImplementation(((...args: Parameters<typeof native>) => {
    reads.push(String(args[0]));
    if (args[0] === blocked) throw cause;
    return Reflect.apply(native, fs, args);
  }) as typeof native);
  try {
    for (const code of ["EIO", "EPERM", "EMFILE", "UNKNOWN"]) {
      cause = Object.freeze(Object.assign(new Error(code), { code }));
      reads.length = 0;
      let thrown: unknown;
      try {
        planSourceWatches([
          { kind: operation === "statSync" ? "tree" : "exact", path: blocked },
          { kind: operation === "statSync" ? "tree" : "exact", path: later },
        ]);
      } catch (error) {
        thrown = error;
      }
      expect(thrown).toBe(cause);
      expect(reads).not.toContain(later);
    }
  } finally {
    intercepted.mockRestore();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

it.each(["retain", "retire", "remove"] as const)("reports planning failures after commit without a planner retry when callbacks %s", (action) => {
  const plan = { directory: "/healthy", recursive: true, identity: "healthy", children: [] };
  const denied = { directory: "/denied", recursive: true, identity: "denied", children: [] };
  const cause = Object.freeze(Object.assign(new Error("planning denied"), { code: "EACCES" }));
  const reports: unknown[] = [];
  const changes: unknown[] = [];
  let closed = false;
  const registry = new SourceWatchRegistry(
    (directory) => {
      if (directory === denied.directory) throw Object.assign(new Error("native denied"), { code: "EACCES" });
      return {
        close() {
          closed = true;
        },
        on() {},
      };
    },
    (target) => changes.push(target),
    (error) => {
      reports.push(error);
      if (reports.length === 1) expect(registry.roots).toEqual([plan.directory]);
      if (action === "retire") registry.retire();
      if (action === "remove") registry.reconcile({ plans: [], permissionErrors: [] });
    },
  );
  try {
    registry.reconcile({ plans: action === "retain" ? [plan] : [plan, denied], permissionErrors: [cause] });
    expect(reports[0]).toBe(cause);
    expect(changes).toHaveLength(0);
    expect(closed).toBe(action !== "retain");
    if (action === "retain") {
      registry.reconcile({ plans: [plan], permissionErrors: [cause] });
      expect(reports).toHaveLength(2);
      expect(changes).toHaveLength(0);
    } else {
      expect(registry.roots).toEqual([]);
      expect(reports).toHaveLength(1);
    }
  } finally {
    registry.retire();
  }
});
