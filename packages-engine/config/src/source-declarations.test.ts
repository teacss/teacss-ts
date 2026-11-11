import { afterEach, expect, it, spyOn } from "bun:test";
import fsDefault, * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureLogs } from "../../../scripts/test-logs";
import { createRecoveryConfigLoader, getConfigSourcesFromError, loadConfig, resolveEntryConfig } from "./index";
import { observeSourceDeclarations, planSourceWatches, sourceDeclarationStateOf, sourceDeclarationsOf, sourceWatchEventRelevant, sourceWatchTargets } from "./source-scan";

import * as scanner from "./source-scan-impl";

const directories: string[] = [];
afterEach(() => {
  for (const directory of directories.splice(0)) fs.rmSync(directory, { recursive: true, force: true });
});
function fixture() {
  const root = fs.mkdtempSync(join(tmpdir(), "teacss-declarations-"));
  directories.push(root);
  return root;
}

it("compares current declarations with the source text actually consumed by config", async () => {
  const root = fixture();
  const file = join(root, "defs.css");
  fs.writeFileSync(file, '@shortcut probe "w:1"; @safelist "probe";');
  fs.writeFileSync(join(root, "index.css"), '@source "./defs.css"; @teacss;');
  const result = await loadConfig(root, root, { presets: [{ name: "fixture" }] });
  const snapshot = sourceDeclarationsOf(result)!;
  expect(result.config.shortcuts).toEqual({ probe: "w:1" });
  expect(snapshot.members).toEqual([{ path: file, contents: '@shortcut probe "w:1"; @safelist "probe";' }]);
  fs.writeFileSync(file, '@shortcut probe "w:2"; @safelist "probe";');
  expect((await observeSourceDeclarations(snapshot)).signature).not.toBe(snapshot.signature);
  expect(result.config.shortcuts).toEqual({ probe: "w:1" });
});

it("does not read the entry matched by its own @source as a declaration file", async () => {
  const root = fixture();
  fs.mkdirSync(join(root, "src"));
  const file = join(root, "src", "a.css");
  fs.writeFileSync(file, '@shortcut chip "m:1";\n');
  fs.writeFileSync(join(root, "index.css"), '@source "./**/*.css";\n@shortcut card "p:1";\n@teacss;');
  const result = await loadConfig(root, root, { presets: [{ name: "fixture" }] });
  expect(sourceDeclarationsOf(result)!.members).toEqual([{ path: file, contents: '@shortcut chip "m:1";\n' }]);
  expect(Object.entries(result.config.shortcuts as Record<string, string>)).toEqual([
    ["chip", "m:1"],
    ["card", "p:1"],
  ]);
});

it("does not read an entry named by a relative path as its own declaration file", async () => {
  const root = fixture();
  fs.mkdirSync(join(root, "src"));
  fs.writeFileSync(join(root, "src", "a.css"), '@shortcut chip "m:1";\n');
  const css = '@source "./**/*.css";\n@shortcut card "p:1";\n@teacss;';
  fs.writeFileSync(join(root, "index.css"), css);
  for (const entry of ["index.css", `${root}/./index.css`]) {
    const { config } = await resolveEntryConfig(css, root, entry);
    expect(Object.keys(config.shortcuts as Record<string, string>)).toEqual(["chip", "card"]);
  }
});

it("does not certify a declaration removed between enumeration and reading", async () => {
  const root = fixture();
  const file = join(root, "defs.css");
  fs.writeFileSync(file, '@shortcut probe "w:1";');
  fs.writeFileSync(join(root, "index.css"), '@source "./defs.css"; @teacss;');
  const read = fs.readFileSync;
  const intercepted = spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
    if (args[0] === file) fs.rmSync(file, { force: true });
    return read(...args);
  }) as typeof fs.readFileSync);
  try {
    let cause: unknown;
    try {
      await loadConfig(root, root, { presets: [{ name: "fixture" }] });
    } catch (error) {
      cause = error;
    }
    expect((cause as NodeJS.ErrnoException)?.code).toBe("ENOENT");
    const fresh = await observeSourceDeclarations({ base: root, patterns: ["./defs.css"], ignore: [], inlined: [] });
    expect(fresh.status).toBe("read");
    if (fresh.status === "read") expect(fresh.members).toEqual([]);
  } finally {
    intercepted.mockRestore();
  }
});

it("watches a directory an @source names as a tree, and a file or missing path exactly", () => {
  const root = fixture();
  fs.mkdirSync(join(root, "styles"));
  fs.writeFileSync(join(root, "a.css"), "");
  expect(sourceWatchTargets(["./styles", "./styles/", "./a.css", "./missing"], root)).toEqual([
    { kind: "tree", path: join(root, "styles") },
    { kind: "tree", path: join(root, "styles") },
    { kind: "exact", path: join(root, "a.css") },
    { kind: "exact", path: join(root, "missing") },
  ]);
});

it("watches what an @source spells in node_modules, and nothing inside .git or a dot entry", () => {
  const root = fixture();
  for (const directory of ["node_modules/pkg", ".hidden", "src"]) fs.mkdirSync(join(root, directory), { recursive: true });
  expect(sourceWatchTargets(["./node_modules/pkg/**/*.css", "./node_modules", "./.hidden", "./.git/*.css", "./src/.dot.css", "./src/**/*.css"], root)).toEqual([
    { kind: "tree", path: join(root, "node_modules", "pkg") },
    { kind: "tree", path: join(root, "node_modules") },
    { kind: "tree", path: join(root, "src") },
  ]);
});

it("reads a directory an @source names once it appears", async () => {
  const root = fixture();
  const intent = { base: root, patterns: ["./later"], ignore: [], inlined: [] };
  const before = await observeSourceDeclarations(intent);
  expect(before.status === "read" && before.members).toEqual([]);
  fs.mkdirSync(join(root, "later", "deep"), { recursive: true });
  fs.writeFileSync(join(root, "later", "deep", "card.css"), '@shortcut card "p:4";\n');
  const after = await observeSourceDeclarations(intent);
  expect(after.status === "read" && after.members.map((member) => member.path)).toEqual([join(root, "later", "deep", "card.css")]);
});

it("plans only shallow next-child sentinels for a missing source tree", () => {
  const root = fixture();
  const missing = join(root, "missing", "nested");
  const targets = sourceWatchTargets([`${missing}/**/*.css`, `!${missing}/ignored/**`], root);
  const plans = planSourceWatches(targets).plans;
  expect(plans.filter((plan) => plan.directory === root).map(({ directory, recursive, children }) => ({ directory, recursive, children }))).toEqual([{ directory: root, recursive: false, children: ["missing"] }]);
  expect(plans.every((plan) => !plan.recursive)).toBe(true);
  fs.mkdirSync(missing, { recursive: true });
  expect(
    planSourceWatches(targets)
      .plans.filter((plan) => plan.directory.startsWith(root) && plan.directory !== root)
      .map(({ directory, recursive, children }) => ({ directory, recursive, children })),
  ).toEqual([
    { directory: missing, recursive: true, children: [] },
    { directory: join(root, "missing"), recursive: false, children: ["nested"] },
  ]);
});

it("does not turn a leading-bang exclusion into a positive extglob declaration source", async () => {
  const root = fixture();
  fs.writeFileSync(join(root, "defs.css"), '@shortcut excluded-probe "w:1"; @safelist "excluded-probe";');
  fs.writeFileSync(join(root, "index.css"), '@source "!(ignored).css"; @teacss;');
  const result = await loadConfig(root, root, { presets: [{ name: "fixture" }] });
  expect(result.config.shortcuts).toBeUndefined();
  expect(result.config.safelist).toBeUndefined();
});

it("preserves literal backslashes in native POSIX watch child names", () => {
  if (process.platform === "win32") return;
  const plan = { directory: fixture(), recursive: false, identity: "fixture", children: ["source\\name"] };
  expect(sourceWatchEventRelevant(plan, "source\\name")).toBe(true);
  expect(sourceWatchEventRelevant(plan, "source/name")).toBe(false);
});

it("retains attempted declarations when a preset throws a frozen error", async () => {
  const logs = captureLogs();
  const root = fixture();
  const file = join(root, "defs.css");
  const entry = join(root, "index.css");
  fs.writeFileSync(entry, "@teacss;");
  const load = createRecoveryConfigLoader();
  await load(root, entry);
  fs.writeFileSync(join(root, "preset.mjs"), 'export default () => { throw Object.freeze(new Error("frozen preset failure")); };');
  fs.writeFileSync(entry, '@presets "./preset.mjs"; @source "./defs.css"; @teacss;');
  await expect(loadConfig(root, entry)).rejects.toThrow("frozen preset failure");
  const recovered = await load(root, entry);
  const state = sourceDeclarationStateOf(recovered)!;
  expect(state.recovered).toBe(true);
  expect(state.attempted?.patterns).toEqual(["./defs.css"]);
  fs.writeFileSync(file, '@shortcut frozen-probe "w:1";');
  expect((await observeSourceDeclarations(state.attempted!)).signature).not.toBe(state.attempted?.signature);
  logs.check("frozen preset failure");
});

it.each(["tree", "exact"] as const)("keeps bounded physical sentinels for a dangling %s source symlink and replaces retargeted routes", (kind) => {
  const root = fixture();
  const first = fixture();
  const next = fixture();
  const alias = join(root, "alias");
  const firstTarget = join(first, "target");
  const nextTarget = join(next, "target");
  fs.mkdirSync(firstTarget);
  fs.symlinkSync(firstTarget, alias);
  const target = { kind, path: kind === "tree" ? alias : join(alias, "defs.css") };
  const plans = () => planSourceWatches([target]).plans;
  const physical = (parent: string) => plans().find((plan) => plan.directory === parent);
  expect(physical(first)?.children).toEqual(["target"]);
  fs.rmSync(firstTarget, { recursive: true });
  expect(physical(first)?.children).toEqual(["target"]);
  expect(plans().every((plan) => !plan.recursive)).toBe(true);
  fs.unlinkSync(alias);
  fs.symlinkSync(nextTarget, alias);
  expect(physical(next)?.children).toEqual(["target"]);
  expect(physical(first)).toBeUndefined();
  fs.mkdirSync(nextTarget);
  expect(
    plans()
      .filter((plan) => plan.recursive)
      .map((plan) => plan.directory),
  ).toEqual(kind === "tree" ? [alias] : []);
  expect(planSourceWatches([]).plans).toEqual([]);
});

it("terminates source watch planning for a self-expanding symlink cycle", () => {
  const root = fixture();
  const alias = join(root, "alias");
  fs.symlinkSync("alias/sub", alias);
  const plans = planSourceWatches([{ kind: "tree", path: alias }]).plans;
  expect(plans.every((plan) => !plan.recursive)).toBe(true);
  expect(plans.find((plan) => plan.directory === root)?.children).toEqual(["alias"]);
});

it("shares native watches across lexical aliases and unions their shallow children", () => {
  const root = fixture();
  const physical = fixture();
  const first = join(root, "first");
  const second = join(root, "second");
  fs.symlinkSync(physical, first);
  fs.symlinkSync(physical, second);
  const stats = fs.statSync(physical);
  const identity = `${stats.dev}:${stats.ino}`;
  const plans = planSourceWatches([
    { kind: "exact", path: join(first, "one.css") },
    { kind: "exact", path: join(second, "two.css") },
    { kind: "tree", path: first },
    { kind: "tree", path: second },
  ]).plans;
  expect(plans.filter((plan) => plan.identity === identity)).toEqual([
    { directory: first, recursive: true, identity, children: [] },
    { directory: first, recursive: false, identity, children: ["one.css", "two.css"] },
  ]);
  const keys = plans.map((plan) => `${plan.identity}:${plan.recursive}`);
  expect(new Set(keys).size).toBe(keys.length);
});

it.each(['"waiting"', "null", "undefined"])("retains parsed source intent after a preset throws %s", async (cause) => {
  const logs = captureLogs();
  const root = fixture();
  const entry = join(root, "index.css");
  fs.writeFileSync(entry, "@teacss;");
  const load = createRecoveryConfigLoader();
  await load(root, entry);
  fs.writeFileSync(join(root, "preset.mjs"), `export default () => { throw ${cause}; };`);
  fs.writeFileSync(entry, '@presets "./preset.mjs"; @source "./future/*.css"; @teacss;');
  const recovered = await load(root, entry);
  expect(sourceDeclarationStateOf(recovered)?.attempted?.patterns).toEqual(["./future/*.css"]);
  logs.check(cause === '"waiting"' ? "waiting" : cause === "null" ? null : undefined);
});

it("retains parsed source intent when a member cannot be read", async () => {
  const logs = captureLogs();
  const root = fixture();
  const entry = join(root, "index.css");
  const file = join(root, "defs.css");
  fs.writeFileSync(entry, "@teacss;");
  const load = createRecoveryConfigLoader();
  await load(root, entry);
  fs.writeFileSync(file, '@safelist "p:1";');
  fs.writeFileSync(entry, '@source "./defs.css"; @teacss;');
  const read = fs.readFileSync;
  const intercepted = spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
    if (args[0] === file) throw Object.assign(new Error("blocked source"), { code: "EACCES" });
    return read(...args);
  }) as typeof fs.readFileSync);
  try {
    const recovered = await load(root, entry);
    expect(sourceDeclarationStateOf(recovered)?.attempted?.patterns).toEqual(["./defs.css"]);
    logs.check("blocked source");
  } finally {
    intercepted.mockRestore();
  }
});

it.each(['"waiting"', "null", "undefined"])("preserves the public rejection value for %s", async (expression) => {
  const root = fixture();
  const entry = join(root, "index.css");
  fs.writeFileSync(join(root, "preset.mjs"), `export default () => { throw ${expression}; };`);
  fs.writeFileSync(entry, '@presets "./preset.mjs"; @source "./future/*.css"; @teacss;');
  const expected = expression === '"waiting"' ? "waiting" : expression === "null" ? null : undefined;
  for (const run of [() => loadConfig(root, entry), () => resolveEntryConfig(fs.readFileSync(entry, "utf8"), root, entry)]) {
    let rejected = false;
    try {
      await run();
    } catch (cause) {
      rejected = true;
      expect(cause).toBe(expected);
    }
    expect(rejected).toBe(true);
  }
});

it.each(["enumerate", "read"] as const)("retains a stable %s failure and repairs without changing the entry", async (operation) => {
  const logs = captureLogs();
  const root = fixture();
  const entry = join(root, "index.css");
  const file = join(root, "defs.css");
  fs.writeFileSync(entry, "@teacss;");
  const load = createRecoveryConfigLoader();
  await load(root, entry);
  fs.writeFileSync(file, '@shortcut repaired "w:1"; @safelist "repaired";');
  fs.writeFileSync(entry, '@source "./defs.css"; @teacss;');
  const cause = Object.freeze(Object.assign(new Error("blocked source"), { code: "EACCES" }));
  const read = fs.readFileSync;
  const intercepted =
    operation === "read"
      ? spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
          if (args[0] === file) throw cause;
          return read(...args);
        }) as typeof fs.readFileSync)
      : spyOn(scanner, "observeSourceFiles").mockResolvedValue({ status: "failed", cause, routes: [] });
  let failed: Awaited<ReturnType<typeof load>>;
  try {
    failed = await load(root, entry);
    const attempt = sourceDeclarationStateOf(failed)!.attempted!;
    expect(attempt.status).toBe("failed");
    if (attempt.status !== "failed") throw new Error("Expected failed evidence");
    expect(attempt.cause).toBe(cause);
    expect(attempt.operation).toBe(operation);
    expect(attempt.path).toBe(operation === "read" ? file : undefined);
    expect((await observeSourceDeclarations(attempt)).signature).toBe(attempt.signature);
    try {
      await loadConfig(root, entry);
      throw new Error("Expected public failure");
    } catch (error) {
      expect(error).toBe(cause);
    }
    expect(sourceDeclarationsOf(failed)?.patterns).toEqual([]);
  } finally {
    intercepted.mockRestore();
  }
  const previous = sourceDeclarationStateOf(failed!)!.attempted!;
  expect((await observeSourceDeclarations(previous)).signature).not.toBe(previous.signature);
  const repaired = await load(root, entry);
  expect(repaired.config.shortcuts).toEqual({ repaired: "w:1" });
  expect(sourceDeclarationStateOf(repaired)?.attempted?.status).toBe("read");
  logs.check(cause);
});

it("keeps failed declaration evidence local when a newer request wins", async () => {
  const logs = captureLogs();
  const root = fixture();
  const entry = join(root, "index.css");
  fs.writeFileSync(entry, "@teacss;");
  const load = createRecoveryConfigLoader();
  await load(root, entry);
  fs.writeFileSync(entry, '@source "./old.css"; @teacss;');
  let reject!: (cause: unknown) => void;
  let entered!: () => void;
  const started = new Promise<void>((done) => {
    entered = done;
  });
  const scan = scanner.observeSourceFiles;
  const intercepted = spyOn(scanner, "observeSourceFiles").mockImplementation((patterns, ...args) => {
    if (patterns.includes("./old.css")) {
      entered();
      return new Promise((_done, fail) => {
        reject = fail;
      });
    }
    return scan(patterns, ...args);
  });
  try {
    const old = load(root, entry);
    await started;
    fs.writeFileSync(entry, '@source "./new.css"; @teacss;');
    const latest = await load(root, entry);
    reject(null);
    expect(await old).toBe(latest);
    expect(sourceDeclarationStateOf(latest)?.attempted?.patterns).toEqual(["./new.css"]);
    logs.check();
  } finally {
    intercepted.mockRestore();
  }
});

it("keeps the entry dependency on an entry read failure", async () => {
  const root = fixture();
  const entry = join(root, "index.css");
  fs.writeFileSync(entry, "@teacss;");
  const failure = Object.assign(new Error("entry read denied"), { code: "EACCES" });
  const read = fsDefault.readFileSync;
  const intercepted = spyOn(fsDefault, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
    if (args[0] === entry) throw failure;
    return read(...args);
  }) as typeof fs.readFileSync);
  try {
    await expect(loadConfig(root, entry)).rejects.toBe(failure);
    expect(getConfigSourcesFromError(failure)).toContain(entry);
  } finally {
    intercepted.mockRestore();
  }
});

it("keeps separate attempts when a reused read error is frozen between failures", async () => {
  const logs = captureLogs();
  const root = fixture();
  const entry = join(root, "index.css");
  const first = join(root, "first.css");
  const next = join(root, "next.css");
  fs.writeFileSync(first, '@safelist "p:1";');
  fs.writeFileSync(next, '@safelist "p:2";');
  fs.writeFileSync(entry, "@teacss;");
  const load = createRecoveryConfigLoader();
  await load(root, entry);
  const cause = new Error("reused read failure");
  const read = fs.readFileSync;
  const intercepted = spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
    if (args[0] === first || args[0] === next) throw cause;
    return read(...args);
  }) as typeof fs.readFileSync);
  try {
    fs.writeFileSync(entry, '@source "./first.css"; @teacss;');
    const previous = sourceDeclarationStateOf(await load(root, entry))!.attempted;
    Object.freeze(cause);
    fs.writeFileSync(entry, '@source "./next.css"; @teacss;');
    const current = sourceDeclarationStateOf(await load(root, entry))!.attempted;
    expect(previous?.patterns).toEqual(["./first.css"]);
    expect(current?.patterns).toEqual(["./next.css"]);
    expect(previous?.status === "failed" && previous.cause).toBe(cause);
    expect(current?.status === "failed" && current.cause).toBe(cause);
    logs.check(cause);
  } finally {
    intercepted.mockRestore();
  }
});

it("captures a candidate directory stat once while planning topology", () => {
  const root = fixture();
  const tree = join(root, "tree");
  fs.mkdirSync(tree);
  const stat = fs.statSync;
  let reads = 0;
  const intercepted = spyOn(fs, "statSync").mockImplementation(((...args: Parameters<typeof fs.statSync>) => {
    if (args[0] === tree && ++reads === 2) fs.rmdirSync(tree);
    return stat(...args);
  }) as typeof fs.statSync);
  try {
    const plans = planSourceWatches([
      { kind: "tree", path: tree },
      { kind: "tree", path: tree },
    ]).plans;
    expect(plans.some((plan) => plan.directory === tree && plan.recursive)).toBe(true);
    expect(reads).toBe(1);
  } finally {
    intercepted.mockRestore();
  }
});
