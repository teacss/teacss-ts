import { afterEach, expect, it, spyOn } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { observeSourceDeclarations, planSourceWatches, sourceDeclarationIntent, sourceDeclarationMemberPaths, sourceDeclarationSnapshot, sourceDeclarationWatchTargets } from "./source-scan";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});
function fixture() {
  const root = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), "teacss-routes-")));
  roots.push(root);
  const lexical = join(root, "lexical");
  const physical = join(root, "physical");
  const alias = join(lexical, "nested", "alias");
  fs.mkdirSync(join(lexical, "nested"), { recursive: true });
  fs.mkdirSync(physical);
  fs.symlinkSync(physical, alias);
  return { root, lexical, physical, alias, intent: sourceDeclarationIntent(root, [`${lexical}/**/*.css`], []) };
}

it("observes an empty nested target, its deletion, recreation, and retarget without changing lexical members", async () => {
  const { root, physical, alias, intent } = fixture();
  const empty = await observeSourceDeclarations(intent);
  expect(empty.routes).toContainEqual({ lexical: alias, physical, status: "entered" });
  expect(planSourceWatches(sourceDeclarationWatchTargets({ consumed: undefined, attempted: empty, recovered: false })).plans.some((plan) => plan.directory === physical && plan.recursive)).toBe(true);
  fs.writeFileSync(join(physical, "defs.css"), '@shortcut probe "w:1";');
  const full = await observeSourceDeclarations(intent);
  expect(full.status).toBe("read");
  if (full.status === "read") expect(full.members.map((member) => member.path)).toEqual([join(alias, "defs.css")]);
  fs.rmSync(physical, { recursive: true });
  const missing = await observeSourceDeclarations(intent);
  expect(missing.routes).toContainEqual({ lexical: alias, physical, status: "unresolved" });
  fs.mkdirSync(physical);
  const staleTargets = sourceDeclarationWatchTargets({ consumed: undefined, attempted: missing, recovered: false });
  expect(planSourceWatches(staleTargets).plans.some((plan) => plan.directory === physical && plan.recursive)).toBe(false);
  const recreated = await observeSourceDeclarations(intent);
  expect(recreated.routes).toContainEqual({ lexical: alias, physical, status: "entered" });
  const next = join(root, "next");
  fs.mkdirSync(next);
  fs.unlinkSync(alias);
  fs.symlinkSync(next, alias);
  const retargeted = await observeSourceDeclarations(intent);
  expect(retargeted.signature).not.toBe(recreated.signature);
  const plans = planSourceWatches(sourceDeclarationWatchTargets({ consumed: undefined, attempted: retargeted, recovered: false })).plans;
  expect(plans.some((plan) => plan.directory === next && plan.recursive)).toBe(true);
  expect(plans.some((plan) => plan.directory === physical)).toBe(false);
});

it("keeps scanner routes and original failure when a discovered member cannot be read", async () => {
  const { physical, alias, intent } = fixture();
  const file = join(alias, "defs.css");
  fs.writeFileSync(join(physical, "defs.css"), '@shortcut probe "w:1";');
  const failure = Object.assign(new Error("read denied"), { code: "EACCES" });
  const read = fs.readFileSync;
  const intercepted = spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
    if (args[0] === file) throw failure;
    return read(...args);
  }) as typeof fs.readFileSync);
  try {
    const attempt = await observeSourceDeclarations(intent);
    expect(attempt.status).toBe("failed");
    if (attempt.status === "failed") {
      expect(attempt.cause).toBe(failure);
      expect(attempt.operation).toBe("read");
      expect(attempt.path).toBe(file);
    }
    expect("members" in attempt).toBe(false);
    expect(attempt.routes).toContainEqual({ lexical: alias, physical, status: "entered" });
    expect(sourceDeclarationWatchTargets({ consumed: undefined, attempted: attempt, recovered: true })).toContainEqual({ kind: "tree", path: physical });
  } finally {
    intercepted.mockRestore();
  }
});

it("grants no recursive target permission to excluded links or a pruned cycle", async () => {
  const { root, lexical, physical, alias } = fixture();
  fs.symlinkSync(lexical, join(physical, "back"));
  const excluded = await observeSourceDeclarations(sourceDeclarationIntent(root, [`${lexical}/**/*.css`], [], [`${alias}/**`]));
  expect(excluded.routes).toEqual([]);
  const included = await observeSourceDeclarations(sourceDeclarationIntent(root, [`${lexical}/**/*.css`], []));
  expect(included.routes).toContainEqual({ lexical: alias, physical, status: "entered" });
  expect(included.routes.some((route) => route.lexical.includes("/back/nested/alias"))).toBe(false);
  fs.rmSync(physical, { recursive: true });
  const dangling = await observeSourceDeclarations(sourceDeclarationIntent(root, [`${lexical}/**/*.css`], [], [`${alias}/**`]));
  expect(dangling.routes).toContainEqual({ lexical: alias, physical, status: "unresolved" });
  expect(sourceDeclarationWatchTargets({ consumed: undefined, attempted: dangling, recovered: false }).some((target) => target.path === physical && target.kind === "tree")).toBe(false);
});

it("limits an ancestor alias to its admitted positive subtree and isolates concurrent scans", async () => {
  const { root, physical, alias } = fixture();
  fs.mkdirSync(join(physical, "wanted"));
  fs.mkdirSync(join(physical, "unrelated"));
  fs.writeFileSync(join(physical, "wanted", "defs.css"), '@safelist "w:1";');
  fs.writeFileSync(join(physical, "unrelated", "defs.css"), '@safelist "w:999";');
  const other = fixture();
  const [limited, separate] = await Promise.all([observeSourceDeclarations(sourceDeclarationIntent(root, [`${alias}/wanted/**/*.css`], [])), observeSourceDeclarations(other.intent)]);
  expect(limited.status).toBe("read");
  if (limited.status === "read") expect(limited.members.map((member) => member.path)).toEqual([join(alias, "wanted", "defs.css")]);
  expect(limited.routes.some((route) => route.physical === physical)).toBe(false);
  expect(limited.routes).toContainEqual({ lexical: join(alias, "wanted"), physical: join(physical, "wanted"), status: "entered" });
  expect(separate.routes.every((route) => route.physical.startsWith(other.root))).toBe(true);
});

it("unions complete members and raw routes independently of equal intent deduplication", () => {
  const consumed = sourceDeclarationSnapshot("/root", ["./*.css"], [], [{ path: "/root/old.css", contents: "old" }], [], [{ lexical: "/root/alias", physical: "/old", status: "entered" }]);
  const attempted = sourceDeclarationSnapshot("/root", ["./*.css"], [], [], [], [{ lexical: "/root/alias", physical: "/next", status: "entered" }]);
  const state = { consumed, attempted, recovered: true };
  expect(sourceDeclarationMemberPaths(state)).toEqual(["/root/old.css"]);
  expect(sourceDeclarationWatchTargets(state)).toContainEqual({ kind: "exact", path: "/root/old.css" });
  expect(sourceDeclarationWatchTargets(state)).toContainEqual({ kind: "tree", path: "/old" });
  expect(sourceDeclarationWatchTargets(state)).toContainEqual({ kind: "tree", path: "/next" });
  state.consumed = attempted;
  expect(sourceDeclarationMemberPaths(state)).toEqual([]);
  expect(sourceDeclarationWatchTargets(state)).not.toContainEqual({ kind: "exact", path: "/root/old.css" });
  expect(sourceDeclarationWatchTargets(state)).not.toContainEqual({ kind: "tree", path: "/old" });
});

it.each([false, true])("plans shallow physical file-alias recovery after a first member read fails: %s", async (failRead) => {
  const { root, lexical, physical } = fixture();
  const file = join(lexical, "defs.css");
  const target = join(physical, "defs.css");
  fs.writeFileSync(target, '@safelist "w:1";');
  fs.symlinkSync(target, file);
  const intent = sourceDeclarationIntent(root, [`${lexical}/*.css`], []);
  const read = fs.readFileSync;
  const cause = Object.assign(new Error("first member read failed"), { code: "EIO" });
  const intercepted = spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
    if (failRead && args[0] === file) throw cause;
    return read(...args);
  }) as typeof fs.readFileSync);
  let attempt;
  try {
    attempt = await observeSourceDeclarations(intent);
  } finally {
    intercepted.mockRestore();
  }
  expect(attempt.status).toBe(failRead ? "failed" : "read");
  const targets = sourceDeclarationWatchTargets({ consumed: undefined, attempted: attempt, recovered: failRead });
  expect(targets).toContainEqual({ kind: "exact", path: file });
  const plans = planSourceWatches(targets).plans;
  expect(plans).toContainEqual(expect.objectContaining({ directory: physical, recursive: false, children: ["defs.css"] }));
  expect(plans.some((plan) => plan.directory === physical && plan.recursive)).toBe(false);
  const excluded = await observeSourceDeclarations(sourceDeclarationIntent(root, [`${lexical}/*.css`, `!${file}`], []));
  expect(sourceDeclarationWatchTargets({ consumed: undefined, attempted: excluded, recovered: false })).not.toContainEqual({ kind: "exact", path: file });
  fs.rmSync(target);
  expect(planSourceWatches(targets).plans).toContainEqual(expect.objectContaining({ directory: physical, recursive: false, children: ["defs.css"] }));
  const next = join(root, "replacement");
  fs.mkdirSync(next);
  fs.writeFileSync(join(next, "defs.css"), '@safelist "w:2";');
  fs.unlinkSync(file);
  fs.symlinkSync(join(next, "defs.css"), file);
  const nextPlans = planSourceWatches(targets).plans;
  expect(nextPlans.some((plan) => plan.directory === physical)).toBe(false);
  expect(nextPlans).toContainEqual(expect.objectContaining({ directory: next, recursive: false, children: ["defs.css"] }));
});

for (const code of ["EACCES", "EIO"]) {
  it(`retains the original asynchronous native enumeration ${code} failure`, async () => {
    const { physical, alias, intent } = fixture();
    fs.writeFileSync(join(physical, "defs.css"), '@shortcut probe "w:1";');
    const failure = Object.freeze(Object.assign(new Error("enumeration denied"), { code }));
    const readdir = fs.readdir;
    let delivered = 0;
    const intercepted = spyOn(fs, "readdir").mockImplementation(((...args: Parameters<typeof fs.readdir>) => {
      if (String(args[0]).replace(/\/$/, "") !== physical) return readdir(...args);
      queueMicrotask(() => {
        delivered++;
        args[2](failure, []);
      });
    }) as typeof fs.readdir);
    try {
      const attempt = await observeSourceDeclarations(intent);
      expect(delivered).toBe(1);
      expect(attempt.status).toBe("failed");
      if (attempt.status === "failed") {
        expect(attempt.operation).toBe("enumerate");
        expect(attempt.cause).toBe(failure);
      }
      expect("members" in attempt).toBe(false);
      expect(attempt.routes).toContainEqual({ lexical: alias, physical, status: "entered" });
    } finally {
      intercepted.mockRestore();
    }
  });
}

for (const operation of ["realpath", "stat"] as const) {
  it(`refuses incomplete declarations after an asynchronous crawler ${operation} failure`, async () => {
    const { physical, alias, intent } = fixture();
    fs.writeFileSync(join(physical, "defs.css"), '@shortcut probe "w:1";');
    const failure = Object.freeze(Object.assign(new Error("classification denied"), { code: "EIO" }));
    const native = operation === "realpath" ? fs.realpath : fs.stat;
    let delivered = 0;
    const intercepted = spyOn(fs, operation).mockImplementation(((filename: fs.PathLike, callback: (error: NodeJS.ErrnoException | null, value?: unknown) => void) => {
      if (String(filename).replace(/\/$/, "") !== (operation === "realpath" ? alias : physical)) return operation === "realpath" ? (native as typeof fs.realpath)(filename, callback) : (native as typeof fs.stat)(filename, callback);
      queueMicrotask(() => {
        delivered++;
        callback(failure);
      });
    }) as typeof native);
    try {
      const attempt = await observeSourceDeclarations(intent);
      expect(delivered).toBe(1);
      expect(attempt.status).toBe("failed");
      if (attempt.status === "failed") {
        expect(attempt.operation).toBe("enumerate");
        expect(attempt.cause).toBe(failure);
      }
      expect(attempt.routes).toEqual([]);
    } finally {
      intercepted.mockRestore();
    }
  });
}
