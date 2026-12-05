import { expect, it, setDefaultTimeout, spyOn } from "bun:test";
import { existsSync, promises as fs, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { consola } from "consola";
import { build } from "./index";
import type { ResolvedCliOptions } from "./types";
import {
  createBuildScheduler,
  createSerialTaskScheduler,
  getWatcher,
  isOutputAncestor,
  isOutputFile,
  isScannedPath,
  isWatchPathIgnored,
  isWatchPathRelevant,
  outputTempPath,
  planWatchPaths,
  resolveConfigWatchFiles,
  resolveExistingWatchRoots,
  resolveRemovedPathWatch,
  resolveWatchFiles,
  resolveWatchPatterns,
  resolveWatchTargets,
  waitForWatcherReady,
} from "./watcher";

// Bounds a hang, not a latency target: these tests wait on native filesystem
// watch events, which the 12-way parallel suite delays well past the ~6s this
// file takes on its own. It also has to exceed the budget `waitFor` gives a
// single wait, or Bun kills the test first and a stuck watcher reports nothing
// about which condition never held. Two chained waits fit; the few tests that
// chain three or four still name their first two.
setDefaultTimeout(65_000);

function options(entries: ResolvedCliOptions["entries"]): Pick<ResolvedCliOptions, "cwd" | "entries"> {
  return {
    cwd: "/repo",
    entries,
  };
}

it("derives watch roots from resolved CLI entries instead of top-level patterns", () => {
  const patterns = resolveWatchPatterns(
    options([
      {
        patterns: ["src/**/*"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
  );

  expect(patterns).toEqual(["/repo/src"]);
});

it("dedupes watch roots across command-line and config entries", () => {
  const patterns = resolveWatchPatterns(
    options([
      {
        patterns: ["src/**/*", "stories/**/*.tsx"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
      {
        patterns: ["src/**/*", "docs/*.md"],
        outFile: "docs.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
  );

  expect(patterns).toEqual(["/repo/src", "/repo/stories", "/repo/docs"]);
});

it("derives a stable directory root from an extension glob", () => {
  const patterns = resolveWatchPatterns(
    options([
      {
        patterns: ["src/**/*.{ts,tsx,html}"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
  );

  expect(patterns).toEqual(["/repo/src"]);
});

it("falls back to an existing parent for watch roots that do not exist yet", () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-root-"));

  try {
    expect(resolveExistingWatchRoots([join(root, "src", "components")])).toEqual([root]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("watches the nearest existing ancestor of a removed path on the way to a target", () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-removed-")));
  const page = join(root, "src", "index.html");
  const targets = [page, join(root, "index.css")];

  try {
    expect(resolveRemovedPathWatch(join(root, "src"), targets, targets)).toEqual(root);
    expect(resolveRemovedPathWatch(page, targets, [...targets, root])).toEqual(undefined);
    mkdirSync(join(root, "src"));
    expect(resolveRemovedPathWatch(page, targets, targets)).toEqual(join(root, "src"));
    expect(resolveRemovedPathWatch(join(root, "other.css"), targets, targets)).toEqual(undefined);
    writeFileSync(page, "");
    expect(resolveRemovedPathWatch(page, targets, targets)).toEqual(page);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("does not treat glob-like characters in cwd as part of the pattern", () => {
  const patterns = resolveWatchPatterns({
    cwd: "/repo/[app]",
    entries: [
      {
        patterns: ["src/**/*.tsx"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
    ],
  });

  expect(patterns).toEqual(["/repo/[app]/src"]);
});

it("combines resolved watch roots with current source and config sources", () => {
  const watched = resolveWatchFiles(
    options([
      {
        patterns: ["src/**/*", "stories/**/*"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
    ["/repo/src/app.css"],
    ["/repo/index.css", "/repo/src"],
  );

  expect(watched).toEqual(["/repo/src", "/repo/stories", "/repo/src/app.css", "/repo/index.css"]);
});

it("retains a broad watcher when narrowing without inheriting Chokidar ignores", () => {
  expect(planWatchPaths(["/repo"], [], ["/repo/index.css"], ["/repo/index.css"])).toEqual({
    add: ["/repo/index.css"],
    unwatch: [],
    given: ["/repo", "/repo/index.css"],
    released: [],
  });
  expect(isWatchPathRelevant("/repo/index.css", ["/repo/index.css"])).toEqual(true);
  expect(isWatchPathRelevant("/repo/other.css", ["/repo/index.css"])).toEqual(false);
});

it("releases a path no target reaches, keeps the ancestor that still reaches one, and adds the path back when a target does", () => {
  const broadened = planWatchPaths(["/repo/a.css"], [], ["/repo"], ["/repo"]);
  expect(broadened).toEqual({ add: ["/repo"], unwatch: [], given: ["/repo/a.css", "/repo"], released: [] });

  const switched = planWatchPaths(broadened.given, broadened.released, ["/repo/b.css"], ["/repo/b.css"]);
  expect(switched).toEqual({ add: ["/repo/b.css"], unwatch: ["/repo/a.css"], given: ["/repo", "/repo/b.css"], released: ["/repo/a.css"] });

  expect(planWatchPaths(switched.given, switched.released, ["/repo/a.css"], ["/repo/a.css"])).toEqual({
    add: ["/repo/a.css"],
    unwatch: ["/repo/b.css"],
    given: ["/repo", "/repo/a.css"],
    released: ["/repo/b.css"],
  });
});

it("releases a node_modules path a broader root reaches only through node_modules", () => {
  expect(planWatchPaths(["/repo", "/repo/node_modules/pkg/theme.css"], [], ["/repo"], ["/repo"]).unwatch).toEqual(["/repo/node_modules/pkg/theme.css"]);
});

it("adds a released directory back with the path a target names inside it", () => {
  const released = planWatchPaths(["/proj", "/shared", "/shared/missing.css"], [], ["/proj"], ["/proj"]);
  expect(released).toEqual({ add: [], unwatch: ["/shared", "/shared/missing.css"], given: ["/proj"], released: ["/shared", "/shared/missing.css"] });
  expect(planWatchPaths(released.given, released.released, ["/proj", "/shared/theme.css"], ["/proj", "/shared/theme.css"])).toEqual({
    add: ["/shared", "/shared/theme.css"],
    unwatch: [],
    given: ["/proj", "/shared", "/shared/theme.css"],
    released: ["/shared/missing.css"],
  });
});

it("includes files that can change CSS entry discovery", () => {
  expect(resolveConfigWatchFiles("/repo", undefined, ["/repo/src/index.css"])).toEqual(["/repo/src/index.css", "/repo/package.json", "/repo/index.css"]);
  expect(resolveConfigWatchFiles("/repo", "custom.css", ["/repo/custom.css"])).toEqual(["/repo/custom.css"]);
});

it("recognizes relative output keys from absolute watcher event paths", () => {
  expect(isOutputFile("/repo", ["tea.css", "/repo/generated/docs.css"], "/repo/tea.css")).toEqual(true);
  expect(isOutputFile("/repo", ["tea.css", "/repo/generated/docs.css"], "/repo/generated/docs.css")).toEqual(true);
  expect(isOutputFile("/repo", ["tea.css", "/repo/generated/docs.css"], "/repo/src/app.css")).toEqual(false);
  expect(isOutputFile("/repo", ["tea.css"], outputTempPath("/repo/tea.css"))).toEqual(true);
  expect(isOutputAncestor("/repo", ["dist/deep/tea.css"], "/repo/dist")).toEqual(true);
  expect(isOutputAncestor("/repo", ["dist/deep/tea.css"], "/repo/dist/deep")).toEqual(true);
  expect(isOutputAncestor("/repo", ["dist/deep/tea.css"], "/repo/dist/deep/tea.css")).toEqual(false);
  expect(isOutputAncestor("/repo", ["dist/deep/tea.css"], "/repo/di")).toEqual(false);
});

it("serializes a trailing build behind the current build", async () => {
  let activeBuilds = 0;
  let buildCalls = 0;
  let maximumActiveBuilds = 0;
  let markFirstStarted!: () => void;
  let releaseFirst!: () => void;
  let markSecondFinished!: () => void;
  const firstStarted = new Promise<void>((resolve) => {
    markFirstStarted = resolve;
  });
  const firstPaused = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  const secondFinished = new Promise<void>((resolve) => {
    markSecondFinished = resolve;
  });
  const schedule = createBuildScheduler(
    async () => {
      buildCalls++;
      activeBuilds++;
      maximumActiveBuilds = Math.max(maximumActiveBuilds, activeBuilds);
      if (buildCalls === 1) {
        markFirstStarted();
        await firstPaused;
      }
      activeBuilds--;
      if (buildCalls === 2) markSecondFinished();
    },
    () => undefined,
    0,
  );

  void schedule();
  await firstStarted;
  void schedule();
  releaseFirst();
  await secondFinished;

  expect(buildCalls).toEqual(2);
  expect(maximumActiveBuilds).toEqual(1);
});

it("processes every watcher task in arrival order", async () => {
  const order: string[] = [];
  let releaseFirst!: () => void;
  const firstPaused = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  const schedule = createSerialTaskScheduler(
    async (value: string) => {
      order.push(`start:${value}`);
      if (value === "first") await firstPaused;
      order.push(`end:${value}`);
    },
    () => undefined,
  );

  const first = schedule("first");
  const second = schedule("second");
  const third = schedule("third");
  await Promise.resolve();
  expect(order).toEqual(["start:first"]);

  releaseFirst();
  await Promise.all([first, second, third]);

  expect(order).toEqual(["start:first", "end:first", "start:second", "end:second", "start:third", "end:third"]);
});

async function waitFor(check: () => boolean, message: string) {
  // Poll at a short interval: watcher cycles finish on debounce boundaries, so
  // a coarse poll only adds dead time to every watch test. The attempt count
  // bounds a hang rather than asserting latency — native watch events arrive
  // late under the 12-way parallel suite, so it is generous on purpose. It is
  // not lower than the per-test timeout used to be: that timeout already capped
  // every wait here, so nothing that passes today loses tolerance.
  for (let attempt = 0; attempt < 3_000; attempt++) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`timed out waiting for ${message}`);
}

// A native recursive watcher delays and sometimes drops a notification when the
// suite runs 12-way parallel, and nothing redelivers it. Where the change is
// one the test can make again, re-apply it until its result is observable
// instead of waiting on a single event that may never arrive.
async function applyUntilObserved(apply: () => void, check: () => boolean, message: string) {
  for (let attempt = 0; attempt < 40; attempt++) {
    apply();
    for (let poll = 0; poll < 40; poll++) {
      if (check()) return;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }
  throw new Error(`timed out waiting for ${message}`);
}

const writeUntilObserved = (path: string, contents: string, check: () => boolean, message: string) => applyUntilObserved(() => writeFileSync(path, contents), check, message);

// A directory made while the watcher is still starting can be missed, and writing
// into it again changes nothing its parent sees. Make it again on each retry.
const createUntilObserved = (directory: string, path: string, contents: string, check: () => boolean, message: string) =>
  applyUntilObserved(
    () => {
      rmSync(directory, { recursive: true, force: true });
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, contents);
    },
    check,
    message,
  );

// A dropped `unlink` cannot be replayed by deleting again — the file is already
// gone. Put it back first, so the retry emits the same add-then-remove the
// watcher missed.
const removeUntilObserved = (path: string, contents: string, check: () => boolean, message: string) =>
  applyUntilObserved(
    () => {
      if (!existsSync(path)) writeFileSync(path, contents);
      rmSync(path);
    },
    check,
    message,
  );

it("ignores .git and node_modules below the project, wherever the project lives", async () => {
  const workspace = mkdtempSync(join(tmpdir(), "teacss-cli-watch-ignored-"));
  const root = join(workspace, "node_modules", "project");
  for (const directory of [".git", "node_modules/dep", "src/.gitlab"]) mkdirSync(join(root, directory), { recursive: true });
  const seen: string[] = [];
  const watcher = await getWatcher({ cwd: root, entries: [] } as unknown as ResolvedCliOptions, (_type, file) => void seen.push(relative(root, file)), [root]);

  try {
    await waitForWatcherReady(watcher);
    writeFileSync(join(root, ".git", "HEAD"), "ref\n");
    writeFileSync(join(root, "node_modules", "dep", "index.js"), "1\n");
    await writeUntilObserved(join(root, "src", ".gitlab", "ci.html"), `${Date.now()}\n`, () => seen.includes(join("src", ".gitlab", "ci.html")), "the tracked file to be reported");
    expect(seen.filter((file) => file.split(sep).some((segment) => segment === ".git" || segment === "node_modules"))).toEqual([]);
  } finally {
    await watcher.close();
    rmSync(workspace, { recursive: true, force: true });
  }
});

it("reads .git and node_modules from the nearest watch root that names the path", () => {
  const roots = ["/repo", "/repo/node_modules/pkg"];
  expect(["/repo/src/a.html", "/repo/node_modules/pkg", "/repo/node_modules/pkg/a.html"].filter((path) => isWatchPathIgnored(path, roots))).toEqual([]);
  expect(["/repo/.git/HEAD", "/repo/node_modules/other/a.html", "/repo/node_modules/pkg/node_modules/dep/a.html", "/repo/node_modules/pkg/.git/HEAD", "/elsewhere/node_modules/a.html"].filter((path) => !isWatchPathIgnored(path, roots))).toEqual([]);
});

it("reads the way to a named path and nothing beside it", () => {
  const targets = resolveWatchTargets(["/repo/src", "/repo/src/a.html", "/repo/node_modules/pkg/theme.css"]);
  expect(targets).toEqual(["/repo/src", "/repo/node_modules/pkg/theme.css"]);
  expect(["/repo", "/repo/src/a.html", "/repo/node_modules", "/repo/node_modules/pkg", "/repo/node_modules/pkg/theme.css"].filter((path) => isWatchPathIgnored(path, targets))).toEqual([]);
  expect(["/repo/tea.css", "/repo/.git/HEAD", "/repo/node_modules/other", "/repo/node_modules/pkg/other.css", "/repo/src/node_modules/dep/a.html"].filter((path) => !isWatchPathIgnored(path, targets))).toEqual([]);
});

it("rescans only for a directory a pattern reaches", () => {
  const roots = ["/repo/src", "/repo/node_modules/pkg"];
  expect(["/repo/src", "/repo/src/new", "/repo/node_modules/pkg", "/repo/node_modules/pkg/dist"].filter((path) => !isScannedPath(path, roots))).toEqual([]);
  expect(["/repo", "/repo/styles", "/repo/srcx", "/repo/node_modules", "/repo/src/node_modules/dep", "/repo/src/.git"].filter((path) => isScannedPath(path, roots))).toEqual([]);
});

it("keeps a named root that a broader root would only reach through node_modules", () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-roots-")));
  const named = join(root, "node_modules", "pkg");
  mkdirSync(join(named, "dist"), { recursive: true });
  try {
    expect(resolveExistingWatchRoots([root, named, join(named, "dist"), join(root, "src", "missing.css")])).toEqual([root, named]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  const targets = resolveWatchTargets(["/repo", "/repo/node_modules/pkg", "/repo/src"]);
  expect(planWatchPaths(["/repo"], [], targets, targets).add).toEqual(["/repo/node_modules/pkg"]);
});

const namedUnderNodeModules = [
  ["a pattern", '@presets "./preset.mjs"; @teacss;', ["src/*.html", "node_modules/pkg/*.html"], "a.html"],
  ["an @import", '@presets "./preset.mjs"; @import "./node_modules/pkg/theme.css"; @teacss;', ["src/*.html"], "theme.css"],
] as const;

for (const [title, entry, patterns, file] of namedUnderNodeModules) {
  for (const existing of ["no node_modules", "a node_modules without the package"]) {
    it(`rebuilds when a file ${title} names appears, from ${existing}`, async () => {
      const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-named-missing-")));
      const output = join(root, "tea.css");
      const packageDirectory = join(root, "node_modules", "pkg");
      mkdirSync(join(root, "src"));
      if (existing !== "no node_modules") mkdirSync(join(root, "node_modules", "other"), { recursive: true });
      writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
      writeFileSync(join(root, "index.css"), entry);
      writeFileSync(join(root, "src", "index.html"), '<div class="w:4"></div>\n');

      try {
        const session = await build({ cwd: root, patterns: [...patterns], outFile: output, watch: true, preflights: false });
        try {
          await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
          await createUntilObserved(existing === "no node_modules" ? dirname(packageDirectory) : packageDirectory, join(packageDirectory, file), file === "a.html" ? '<div class="w:19"></div>\n' : '@safelist "w:19";\n', () => readFileSync(output, "utf8").includes("19px"), "the new file to rebuild the output");
        } finally {
          await session.dispose();
        }
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });
  }
}

it("leaves the packages beside a missing named path ignored", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-named-siblings-")));
  const named = join(root, "node_modules", "pkg", "theme.css");
  mkdirSync(join(root, ".git"));
  mkdirSync(join(root, "node_modules", "other"), { recursive: true });
  const seen: string[] = [];
  const watcher = await getWatcher({ cwd: root, entries: [] } as unknown as ResolvedCliOptions, (_type, file) => void seen.push(relative(root, file)), [join(root, "index.css"), named]);

  try {
    await waitForWatcherReady(watcher);
    await createUntilObserved(dirname(named), named, "1\n", () => seen.includes(relative(root, named)), "the named file to be reported");
    const reported = seen.length;
    writeFileSync(join(root, ".git", "HEAD"), "ref\n");
    writeFileSync(join(root, "node_modules", "other", "index.js"), "1\n");
    await writeUntilObserved(named, `${Date.now()}\n`, () => seen.slice(reported).includes(relative(root, named)), "the named file to be reported again");
    expect(seen.filter((file) => file.includes("other") || file.includes(".git"))).toEqual([]);
  } finally {
    await watcher.close();
    rmSync(root, { recursive: true, force: true });
  }
});

for (const [title, entry, patterns, file] of namedUnderNodeModules) {
  it(`rebuilds when a file ${title} names under node_modules changes`, async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-named-")));
    const output = join(root, "tea.css");
    const named = join(root, "node_modules", "pkg", file);
    const write = (width: number) => writeFileSync(named, file === "a.html" ? `<div class="w:${width}"></div>\n` : `@safelist "w:${width}";\n`);
    mkdirSync(join(root, "src"));
    mkdirSync(join(root, "node_modules", "pkg"), { recursive: true });
    writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
    writeFileSync(join(root, "index.css"), entry);
    writeFileSync(join(root, "src", "index.html"), '<div class="w:4"></div>\n');
    write(5);

    try {
      const session = await build({ cwd: root, patterns: [...patterns], outFile: output, watch: true, preflights: false });
      try {
        await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("5px"), "the first write");
        await applyUntilObserved(
          () => write(19),
          () => readFileSync(output, "utf8").includes("19px"),
          "the named file to rebuild the output",
        );
      } finally {
        await session.dispose();
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}

it("watches a node_modules file an entry starts importing while running", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-late-import-")));
  const output = join(root, "tea.css");
  const imported = join(root, "node_modules", "pkg", "theme.css");
  mkdirSync(join(root, "node_modules", "pkg"), { recursive: true });
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(join(root, "index.css"), '@presets "./preset.mjs"; @teacss;');
  writeFileSync(join(root, "index.html"), '<div class="w:4"></div>\n');
  writeFileSync(imported, '@safelist "w:5";\n');

  try {
    const session = await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
      await writeUntilObserved(join(root, "index.css"), '@presets "./preset.mjs"; @import "./node_modules/pkg/theme.css"; @teacss;', () => readFileSync(output, "utf8").includes("5px"), "the new import to rebuild the output");
      await writeUntilObserved(imported, '@safelist "w:19";\n', () => readFileSync(output, "utf8").includes("19px"), "the imported file to rebuild the output");
    } finally {
      await session.dispose();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("stops watching a node_modules file the entry stops importing, and watches it again when the import returns", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-dropped-import-")));
  const output = join(root, "tea.css");
  const entry = join(root, "index.css");
  const imported = join(root, "node_modules", "pkg", "theme.css");
  mkdirSync(dirname(imported), { recursive: true });
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(entry, '@presets "./preset.mjs"; @import "./node_modules/pkg/theme.css"; @teacss;');
  writeFileSync(join(root, "index.html"), '<div class="w:4"></div>\n');
  writeFileSync(imported, '@safelist "w:5";\n');

  try {
    const session = await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preflights: false });
    const watcher = await getWatcher();
    const removed: string[] = [];
    const unwatch = watcher.unwatch.bind(watcher);
    const unwatchSpy = spyOn(watcher, "unwatch").mockImplementation((paths) => {
      removed.push(...(Array.isArray(paths) ? paths : [paths]));
      return unwatch(paths);
    });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("5px"), "the first write");
      await writeUntilObserved(entry, '@presets "./preset.mjs"; @safelist "w:6"; @teacss;', () => readFileSync(output, "utf8").includes("6px"), "the dropped import to reload the entry");
      expect(removed).toContain(imported);
      await writeUntilObserved(entry, '@presets "./preset.mjs"; @import "./node_modules/pkg/theme.css"; @safelist "w:8"; @teacss;', () => readFileSync(output, "utf8").includes("8px"), "the returned import to reload the entry");
      await writeUntilObserved(imported, '@safelist "w:19";\n', () => readFileSync(output, "utf8").includes("19px"), "the imported file to rebuild the output");
    } finally {
      unwatchSpy.mockRestore();
      await session.dispose();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("watches a file the entry imports from a directory an earlier import stopped naming", async () => {
  const workspace = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-released-directory-")));
  const root = join(workspace, "proj");
  const output = join(root, "tea.css");
  const entry = join(root, "index.css");
  const theme = join(workspace, "shared", "theme.css");
  mkdirSync(root);
  mkdirSync(dirname(theme));
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(entry, '@presets "./preset.mjs"; @import "../shared/missing.css"; @teacss;');
  writeFileSync(join(root, "index.html"), '<div class="w:4"></div>\n');

  try {
    const session = await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
      await writeUntilObserved(entry, '@presets "./preset.mjs"; @safelist "w:6"; @teacss;', () => readFileSync(output, "utf8").includes("6px"), "the dropped import to reload the entry");
      writeFileSync(theme, '@safelist "w:7";\n');
      await writeUntilObserved(entry, '@presets "./preset.mjs"; @import "../shared/theme.css"; @teacss;', () => readFileSync(output, "utf8").includes("7px"), "the new import to reload the entry");
      await writeUntilObserved(theme, '@safelist "w:19";\n', () => readFileSync(output, "utf8").includes("19px"), "the imported file to rebuild the output");
    } finally {
      await session.dispose();
    }
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
});

for (const exists of [true, false]) {
  it(`rebuilds when ${exists ? "a file" : "a missing file"} the entry starts importing changes, in a directory the watcher left unread`, async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-new-name-")));
    const output = join(root, "dist", "tea.css");
    const entry = join(root, "src", "index.css");
    const theme = join(root, "styles", "theme.css");
    for (const directory of ["src", "styles", "dist"]) mkdirSync(join(root, directory));
    writeFileSync(join(root, "package.json"), "{}\n");
    writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
    writeFileSync(entry, '@presets "../preset.mjs"; @teacss;');
    writeFileSync(join(root, "src", "index.html"), '<div class="w:4"></div>\n');
    if (exists) writeFileSync(theme, '@safelist "w:7";\n');

    try {
      const session = await build({ cwd: root, patterns: ["src/*.html"], outFile: "dist/tea.css", watch: true, preflights: false });
      try {
        await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
        await writeUntilObserved(entry, '@presets "../preset.mjs"; @import "../styles/theme.css"; @safelist "w:5"; @teacss;', () => readFileSync(output, "utf8").includes("5px"), "the new import to reload the entry");
        await writeUntilObserved(theme, '@safelist "w:19";\n', () => readFileSync(output, "utf8").includes("19px"), "the imported file to rebuild the output");
      } finally {
        await session.dispose();
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}

it("treats the font directory beside an output as output", () => {
  expect(isOutputFile("/repo", ["src/tea.css"], "/repo/src/teacss-fonts")).toEqual(true);
  expect(isOutputFile("/repo", ["src/tea.css"], "/repo/src/teacss-fonts/teacss-abc.woff2")).toEqual(true);
  expect(isOutputFile("/repo", ["src/tea.css"], "/repo/src/teacss-fonts-notes.html")).toEqual(false);
  expect(isOutputFile("/repo", ["src/tea.css"], "/repo/teacss-fonts/teacss-abc.woff2")).toEqual(false);
});

it("returns independently disposable watch sessions", async () => {
  const firstRoot = mkdtempSync(join(tmpdir(), "teacss-cli-watch-session-first-"));
  const secondRoot = mkdtempSync(join(tmpdir(), "teacss-cli-watch-session-second-"));
  const firstOutput = join(firstRoot, "tea.css");
  const secondSource = join(secondRoot, "index.html");
  const secondOutput = join(secondRoot, "tea.css");
  writeFileSync(join(firstRoot, "index.html"), '<div class="p:4"></div>\n');
  writeFileSync(secondSource, '<div class="p:4"></div>\n');

  const first = await build({ cwd: firstRoot, patterns: ["index.html"], outFile: firstOutput, watch: true, preset: "standard", preflights: false });
  const second = await build({ cwd: secondRoot, patterns: ["index.html"], outFile: secondOutput, watch: true, preset: "standard", preflights: false });

  try {
    expect(typeof first?.dispose).toEqual("function");
    expect(typeof second?.dispose).toEqual("function");
    expect(Object.is(first, second)).toEqual(false);

    await first.dispose();
    await writeUntilObserved(secondSource, '<div class="m:2"></div>\n', () => existsSync(secondOutput) && readFileSync(secondOutput, "utf8").includes("margin:"), "the second session to rebuild");
    expect(readFileSync(secondOutput, "utf8").includes("padding:")).toEqual(false);
  } finally {
    await first?.dispose?.();
    await second?.dispose?.();
    rmSync(firstRoot, { recursive: true, force: true });
    rmSync(secondRoot, { recursive: true, force: true });
  }
});

it("keeps repeated unfinished skip regions responsive in production builds", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-skip-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  writeFileSync(source, "// @teacss-skip-start\n".repeat(10_000));

  try {
    const start = performance.now();
    await build({ cwd: root, patterns: ["index.html"], outFile: output, preset: "standard", preflights: false });

    expect(performance.now() - start < 1_000).toEqual(true);
    expect(existsSync(output)).toEqual(true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 1_000);

it("keeps watching when a glob initially matches no files", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-empty-"));
  const sourceDir = join(root, "src");
  const source = join(sourceDir, "index.html");
  const output = join(root, "tea.css");
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportWarning = spyOn(consola, "warn").mockImplementation(ignoreLog);

  try {
    await build({ cwd: root, patterns: ["src/**/*.{ts,tsx,html}"], outFile: output, watch: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      mkdirSync(sourceDir, { recursive: true });
      await writeUntilObserved(source, '<div class="p:4"></div>\n', () => existsSync(output) && readFileSync(output, "utf8").includes("padding:"), "the glob to start matching a new file");
      expect(readFileSync(output, "utf8").includes("padding:")).toEqual(true);
      expect(reportWarning.mock.calls).toEqual([["No files matched the provided patterns."]]);
    } finally {
      await watcher.close();
    }
  } finally {
    reportWarning.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("reloads a config source edited while watch mode loads it", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-load-edit-")));
  const output = join(root, "tea.css");
  writeFileSync(
    join(root, "preset.mjs"),
    `import { readFileSync, writeFileSync } from "node:fs";
const entry = new URL("./index.css", import.meta.url);
const css = readFileSync(entry, "utf8");
if (!css.includes("w:9")) writeFileSync(entry, css.replace("@teacss;", '@safelist "w:9"; @teacss;'));
export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };
`,
  );
  writeFileSync(join(root, "index.css"), '@presets "./preset.mjs"; @teacss;');
  writeFileSync(join(root, "index.html"), '<div class="w:4"></div>\n');

  try {
    const session = await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
      await waitFor(() => readFileSync(output, "utf8").includes("9px"), "the edited entry to reload");
    } finally {
      await session.dispose();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("rebuilds from a named source deleted and created again beside other named directories", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-recreated-")));
  const output = join(root, "tea.css");
  const entry = join(root, "index.css");
  const page = join(root, "src", "index.html");
  mkdirSync(dirname(page));
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(entry, '@presets "./preset.mjs"; @teacss;');
  writeFileSync(page, '<div class="w:4"></div>\n');

  try {
    const session = await build({ cwd: root, config: entry, patterns: ["src/index.html"], outFile: output, watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
      await removeUntilObserved(page, '<div class="w:4"></div>\n', () => !readFileSync(output, "utf8").includes("4px"), "the deleted source to leave the output");
      await writeUntilObserved(page, '<div class="w:19"></div>\n', () => readFileSync(output, "utf8").includes("19px"), "the created source to rebuild the output");
    } finally {
      await session.dispose();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("reconciles a source change while watch mode starts", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-startup-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  const open = fs.open.bind(fs);
  let changedSource = false;
  writeFileSync(source, '<div class="p:4"></div>\n');
  const mockOpen = async (...args: Parameters<typeof fs.open>) => {
    const handle = await open(...args);
    if (!changedSource && String(args[0]) === source) {
      changedSource = true;
      // The CLI closes the handle once it has read the file, so this edit lands just after the first read.
      const close = handle.close.bind(handle);
      handle.close = async () => {
        await close();
        writeFileSync(source, '<div class="m:2"></div>\n');
      };
    }
    return handle;
  };
  const readSource = spyOn(fs, "open").mockImplementation(mockOpen as typeof fs.open);

  try {
    await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("margin:"), "the output to contain margin:");
      expect(readFileSync(output, "utf8").includes("margin:")).toEqual(true);
      expect(readFileSync(output, "utf8").includes("padding:")).toEqual(false);
    } finally {
      await watcher.close();
    }
  } finally {
    readSource.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("warns about a watched source that grows over 16 MiB and drops its tokens", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-oversized-"));
  const grown = join(root, "a.html");
  const other = join(root, "b.html");
  const output = join(root, "tea.css");
  const limit = 16 * 1024 * 1024;
  writeFileSync(grown, '<div class="p:4"></div>\n');
  writeFileSync(other, '<div class="m:2"></div>\n');
  const warn = spyOn(consola, "warn").mockImplementation((() => {}) as unknown as typeof consola.warn);
  const session = await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preset: "standard", preflights: false });

  try {
    await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("padding:"), "the first build");
    const watcher = await getWatcher();
    const content = Buffer.from('<div class="p:4"></div>');
    writeFileSync(grown, Buffer.concat([content, Buffer.alloc(limit + 1 - content.length, 0x20)]));
    watcher.emit("all", "change", grown);
    writeFileSync(other, '<div class="gap:2"></div>\n');
    watcher.emit("all", "change", other);
    await waitFor(() => readFileSync(output, "utf8").includes("gap:"), "the output to contain gap:");

    expect(readFileSync(output, "utf8").includes("padding:")).toEqual(false);
    expect(warn.mock.calls.map(([message]) => message)).toContain(`Could not read ${grown} (over 16 MiB); it was not scanned.`);
  } finally {
    warn.mockRestore();
    await session.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});

it("coalesces initial watcher additions into one source rescan", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-startup-coalesce-"));
  const output = join(root, "tea.css");
  const sources = ["one.html", "two.html", "three.html", "four.html"].map((file) => join(root, file));
  const sourceSet = new Set(sources);
  const open = fs.open.bind(fs);
  let sourceReads = 0;
  for (const source of sources) writeFileSync(source, '<div class="p:4"></div>\n');
  const readSource = spyOn(fs, "open").mockImplementation((async (...arguments_: Parameters<typeof fs.open>) => {
    if (sourceSet.has(String(arguments_[0]))) sourceReads++;
    return open(...arguments_);
  }) as typeof fs.open);
  let session: { dispose(): Promise<void> } | undefined;

  try {
    session = await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preset: "standard", preflights: false });
    await waitFor(() => existsSync(output), "the first build to write its output");
    await Bun.sleep(200);

    expect(sourceReads <= sources.length * 2).toEqual(true);
  } finally {
    readSource.mockRestore();
    await session?.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});

it("stops reading a CSS source once a sealed output overwrites it", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-sealed-over-"));
  const output = join(root, "tea.css");
  const overwritten = join(root, "src", "b.css");
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src", "a.css"), '@import url("https://x.test/y.css");\n.a{color:red}\n');
  writeFileSync(overwritten, ".b{color:blue}\n");

  try {
    const session = await build({ cwd: root, patterns: ["src/**/*.css"], outFile: output, watch: true, preset: "standard", preflights: false });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes(".b{"), "the first write");
      const sealed = readFileSync(output, "utf8");
      await writeUntilObserved(overwritten, sealed, () => !readFileSync(output, "utf8").includes(".b{"), "the overwritten source to leave the output");
      expect(readFileSync(output, "utf8").split(".a{").length).toEqual(2);
    } finally {
      await session.dispose();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("reads a sealed output it skipped once an edit breaks the seal", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-sealed-edit-"));
  const output = join(root, "tea.css");
  const skipped = join(root, "src", "b.css");
  const options = { cwd: root, patterns: ["src/**/*.css"], preset: "standard" as const, preflights: false };
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src", "a.css"), '@import url("https://x.test/y.css");\n.a{color:red}\n');
  writeFileSync(skipped, "");

  try {
    await build({ ...options, outFile: "src/b.css" });
    const session = await build({ ...options, outFile: output, watch: true });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes(".a{"), "the first write");
      expect(readFileSync(output, "utf8").split(".a{").length).toEqual(2);
      await writeUntilObserved(skipped, ".c{color:green}\n", () => readFileSync(output, "utf8").includes(".c{"), "the edited file to join the output");
    } finally {
      await session.dispose();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("retransforms the latest source in watch mode using native file events", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  writeFileSync(source, '<div class=":css: p:4"></div>\n');

  try {
    await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      // Watch sessions use native file events by default, never polling.
      expect(watcher.options.usePolling).toEqual(false);
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("padding:"), "the output to contain padding:");

      const retransformed = () => existsSync(output) && readFileSync(output, "utf8").includes("margin:");
      await writeUntilObserved(source, '<div class=":css: m:2"></div>\n', retransformed, "the retransform of the latest source");

      expect(retransformed()).toEqual(true);
      expect(readFileSync(output, "utf8")).not.toContain("padding:");
    } finally {
      await watcher.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);

it("keeps compiled-class ownership after a rewrite watcher event", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-rewrite-"));
  const outputRoot = mkdtempSync(join(tmpdir(), "teacss-cli-watch-rewrite-out-"));
  const source = join(root, "index.html");
  const output = join(outputRoot, "tea.css");
  writeFileSync(source, '<div class=":css-card: d:flex"></div>\n');

  try {
    await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, rewrite: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("display:flex") && readFileSync(source, "utf8").includes("css-card"), "the output to contain css-card");
      watcher.emit("all", "change", source);
      await waitFor(() => !readFileSync(source, "utf8").includes(":css-card:"), "the compile-class source to be rewritten");

      expect(readFileSync(output, "utf8").includes("display:flex")).toEqual(true);

      // Let the self-write follow-up build settle, then stale the output: an
      // unchanged one is left alone, so only the addDir rescan can restore it.
      await Bun.sleep(150);
      writeFileSync(output, "stale");
      watcher.emit("all", "addDir", root);
      await waitFor(() => readFileSync(output, "utf8") !== "stale", "the output to be rebuilt");
      expect(readFileSync(output, "utf8").includes("display:flex")).toEqual(true);
    } finally {
      await watcher.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(outputRoot, { recursive: true, force: true });
  }
});

it("reloads when a missing @import outside the root appears, in a directory that does not exist yet", async () => {
  const workspace = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-missing-import-")));
  const root = join(workspace, "proj");
  const output = join(root, "tea.css");
  mkdirSync(root);
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(join(root, "index.css"), '@presets "./preset.mjs"; @import "../later/deep/theme.css"; @teacss;');
  writeFileSync(join(root, "index.html"), '<div class="w:4"></div>\n');

  try {
    const session = await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
      await createUntilObserved(join(workspace, "later"), join(workspace, "later", "deep", "theme.css"), '@safelist "w:19";\n', () => readFileSync(output, "utf8").includes("19px"), "the new import to rebuild the output");
    } finally {
      await session.dispose();
    }
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
});

it("ignores events on the output's own directories after startup", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-out-dir-"));
  const output = join(root, "dist", "deep", "tea.css");
  writeFileSync(join(root, "index.html"), '<div class="p:4"></div>\n');

  try {
    await build({ cwd: root, patterns: ["**/*.html"], outFile: output, watch: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("padding:"), "the first write");
      await Bun.sleep(300);
      writeFileSync(output, "stale");
      watcher.emit("all", "addDir", join(root, "dist"));
      watcher.emit("all", "unlinkDir", join(root, "dist", "deep"));
      await Bun.sleep(300);
      expect(readFileSync(output, "utf8")).toEqual("stale");
      writeFileSync(join(root, "index.html"), '<div class="m:2"></div>\n');
      await waitFor(() => readFileSync(output, "utf8").includes("margin:"), "a source edit to rebuild");
    } finally {
      await watcher.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("releases compiled classes when their source file is deleted", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-compile-delete-"));
  const card = join(root, "card.html");
  const list = join(root, "list.html");
  const output = join(root, "tea.css");
  const previousExitCode = process.exitCode;
  writeFileSync(card, '<div class=":css-card: d:flex"></div>\n');

  try {
    await build({ cwd: root, patterns: ["*.html"], outFile: output, watch: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("display:flex"), "the output to contain display:flex");

      await removeUntilObserved(card, '<div class=":css-card: d:flex"></div>\n', () => existsSync(output) && !readFileSync(output, "utf8").includes("display:flex"), "the deleted source to release its class");

      await writeUntilObserved(list, '<div class=":css-card: d:grid"></div>\n', () => existsSync(output) && readFileSync(output, "utf8").includes("display:grid"), "the new source to claim the class");

      expect(readFileSync(output, "utf8").includes("display:flex")).toEqual(false);
    } finally {
      await watcher.close();
    }
  } finally {
    process.exitCode = previousExitCode ?? 0;
    rmSync(root, { recursive: true, force: true });
  }
});

it("reloads a CSS configuration entry after it is deleted and recreated", async () => {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "config-recreate-"));
  const source = join(root, "index.html");
  const entry = join(root, "index.css");
  const output = join(root, "tea.css");
  writeFileSync(source, '<div class="bg-color:brand-500"></div>\n');
  writeFileSync(entry, '@presets "standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');

  try {
    await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true });
    const watcher = await getWatcher();
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("#111111"), "the output to contain #111111");

      await removeUntilObserved(entry, '@presets "standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n', () => existsSync(output) && !readFileSync(output, "utf8").includes("#111111"), "the deleted CSS entry to drop its custom value");

      await writeUntilObserved(entry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n', () => existsSync(output) && readFileSync(output, "utf8").includes("#222222"), "the recreated CSS entry to reload");

      await writeUntilObserved(entry, '@presets "standard";\n@custom { --color-brand-500: #333333; }\n@teacss;\n', () => existsSync(output) && readFileSync(output, "utf8").includes("#333333"), "the recreated CSS entry to reload again");

      expect(readFileSync(output, "utf8").includes("#111111")).toEqual(false);
      expect(readFileSync(output, "utf8").includes("#222222")).toEqual(false);
    } finally {
      await watcher.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("warns about the config once at startup and again after an edit", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-config-warning-"));
  const entry = join(root, "index.css");
  const output = join(root, "tea.css");
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportWarning = spyOn(consola, "warn").mockImplementation(ignoreLog);
  const reportInfo = spyOn(consola, "info").mockImplementation(ignoreLog);
  const presetWarnings = () => reportWarning.mock.calls.filter((call) => String(call[0]).includes("the entry selects no preset, so no class matches")).length;
  writeFileSync(join(root, "index.html"), '<div class="p:4"></div>\n');
  writeFileSync(entry, "@teacss;\n");

  try {
    const session = await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output), "the first write");
      expect(presetWarnings()).toEqual(1);
      expect(reportInfo.mock.calls.filter((call) => String(call[0]).startsWith("Watching for changes in")).length).toEqual(1);
      await writeUntilObserved(entry, "@teacss;\n/* edited */\n", () => presetWarnings() > 1, "the edited entry to reload and warn again");
    } finally {
      await session.dispose();
    }
  } finally {
    reportWarning.mockRestore();
    reportInfo.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("loads a config source dated in the future once at startup", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-future-config-"));
  const entry = join(root, "index.css");
  const output = join(root, "tea.css");
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportWarning = spyOn(consola, "warn").mockImplementation(ignoreLog);
  const presetWarnings = () => reportWarning.mock.calls.filter((call) => String(call[0]).includes("the entry selects no preset, so no class matches")).length;
  writeFileSync(join(root, "index.html"), '<div class="p:4"></div>\n');
  writeFileSync(entry, "@teacss;\n");
  const future = new Date(Date.now() + 3_600_000);
  utimesSync(entry, future, future);

  try {
    const session = await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output), "the first write");
      await new Promise((resolve) => setTimeout(resolve, 1_000));
      expect(presetWarnings()).toEqual(1);
    } finally {
      await session.dispose();
    }
  } finally {
    reportWarning.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("reloads the config once when an entry edit starts importing an existing file", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-import-once-")));
  const output = join(root, "dist", "tea.css");
  const entry = join(root, "src", "index.css");
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportInfo = spyOn(consola, "info").mockImplementation(ignoreLog);
  const reloads = () => reportInfo.mock.calls.filter((call) => String(call[0]).startsWith("Watching for changes in")).length - 1;
  for (const directory of ["src", "styles", "dist"]) mkdirSync(join(root, directory));
  writeFileSync(join(root, "package.json"), "{}\n");
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(entry, '@presets "../preset.mjs"; @teacss;');
  writeFileSync(join(root, "src", "index.html"), '<div class="w:4"></div>\n');
  writeFileSync(join(root, "styles", "theme.css"), '@safelist "w:7";\n');

  try {
    const session = await build({ cwd: root, patterns: ["src/*.html"], outFile: "dist/tea.css", watch: true, preflights: false });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px") && reloads() === 0, "the first write");
      let writes = 0;
      await applyUntilObserved(
        () => {
          writes++;
          writeFileSync(entry, '@presets "../preset.mjs"; @import "../styles/theme.css"; @teacss;');
        },
        () => readFileSync(output, "utf8").includes("7px"),
        "the new import to reload the entry",
      );
      await new Promise((resolve) => setTimeout(resolve, 1_000));
      expect(reloads()).toBeLessThanOrEqual(writes);
    } finally {
      await session.dispose();
    }
  } finally {
    reportInfo.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("builds once per edit after an output in the root makes the watcher reread it", async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-cli-watch-root-reread-")));
  const output = join(root, "tea.css");
  const entry = join(root, "src", "index.css");
  const page = join(root, "src", "index.html");
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportInfo = spyOn(consola, "info").mockImplementation(ignoreLog);
  const reportLog = spyOn(consola, "log").mockImplementation(ignoreLog);
  const builds = () => reportLog.mock.calls.filter((call) => String(call[0]).includes("File Generation Details")).length;
  for (const directory of ["src", "styles"]) mkdirSync(join(root, directory));
  writeFileSync(join(root, "package.json"), "{}\n");
  writeFileSync(join(root, "preset.mjs"), 'export default { name: "fixture", rules: [[/^w:(\\d+)$/, ([, width]) => ({ width: width + "px" })]] };');
  writeFileSync(entry, '@presets "../preset.mjs"; @teacss;');
  writeFileSync(page, '<div class="w:4"></div>\n');
  writeFileSync(join(root, "styles", "theme.css"), '@safelist "w:7";\n');

  try {
    const session = await build({ cwd: root, patterns: ["src/*.html"], outFile: "tea.css", watch: true, preflights: false, debug: true });
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("4px"), "the first write");
      await new Promise((resolve) => setTimeout(resolve, 500));
      const before = builds();
      let writes = 0;
      await applyUntilObserved(
        () => {
          writes++;
          writeFileSync(entry, '@presets "../preset.mjs"; @import "../styles/theme.css"; @teacss;');
        },
        () => readFileSync(output, "utf8").includes("7px"),
        "the new import to reload the entry",
      );
      await new Promise((resolve) => setTimeout(resolve, 500));
      await applyUntilObserved(
        () => {
          writes++;
          writeFileSync(page, '<div class="w:9"></div>\n');
        },
        () => readFileSync(output, "utf8").includes("9px"),
        "the page edit to rebuild the output",
      );
      await new Promise((resolve) => setTimeout(resolve, 1_000));
      expect(builds() - before).toBeLessThanOrEqual(writes);
    } finally {
      await session.dispose();
    }
  } finally {
    reportInfo.mockRestore();
    reportLog.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

it("stops watching config dependencies removed from a reloaded graph", async () => {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "config-prune-"));
  const source = join(root, "index.html");
  const entry = join(root, "index.css");
  const firstPreset = join(root, "first.mjs");
  const secondPreset = join(root, "second.mjs");
  const output = join(root, "tea.css");
  writeFileSync(source, '<div class="brand:rule"></div>\n');
  writeFileSync(firstPreset, 'export default { name: "first", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(secondPreset, 'export default { name: "second", rules: [["brand:rule", { color: "blue" }]] };\n');
  writeFileSync(entry, '@presets "./first.mjs";\n@teacss;\n');

  const session = await build({ cwd: root, config: entry, patterns: ["index.html"], outFile: output, watch: true });
  const watcher = await getWatcher();
  const removed: string[] = [];
  const unwatch = watcher.unwatch.bind(watcher);
  const unwatchSpy = spyOn(watcher, "unwatch").mockImplementation((paths) => {
    removed.push(...(Array.isArray(paths) ? paths : [paths]));
    return unwatch(paths);
  });

  try {
    await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("color:red"), "the output to contain color:red");
    await writeUntilObserved(entry, '@presets "./second.mjs";\n@teacss;\n', () => readFileSync(output, "utf8").includes("color:blue"), "the reloaded preset graph to rebuild");

    expect(removed.includes(firstPreset)).toEqual(true);
  } finally {
    unwatchSpy.mockRestore();
    await session?.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});

it("watches a config source published by a failed runtime staging attempt", async () => {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "config-stage-recovery-"));
  const source = join(root, "index.html");
  const entry = join(root, "index.css");
  const firstPreset = join(root, "first.mjs");
  const nextPreset = join(root, "next.mjs");
  const output = join(root, "tea.css");
  const previousExitCode = process.exitCode;
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  writeFileSync(source, '<div class="brand:rule"></div>\n');
  writeFileSync(firstPreset, 'export default { name: "first", rules: [["brand:rule", { color: "red" }]] };\n');
  writeFileSync(nextPreset, 'export default { name: "broken", transformers: [{ name: "broken", transform() { throw new Error("staging failed"); } }] };\n');
  writeFileSync(entry, '@presets "./first.mjs";\n@teacss;\n');

  const session = await build({ cwd: root, config: entry, patterns: ["index.html"], outFile: output, watch: true });

  try {
    await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("color:red"), "the output to contain color:red");
    await writeUntilObserved(entry, '@presets "./next.mjs";\n@teacss;\n', () => reportError.mock.calls.some((call) => String(call[0]).includes("staging failed")), "the staging failure to be reported");

    await writeUntilObserved(nextPreset, 'export default { name: "next", rules: [["brand:rule", { color: "blue" }]] };\n', () => readFileSync(output, "utf8").includes("color:blue"), "the published config source to rebuild");

    expect(readFileSync(output, "utf8").includes("color:red")).toEqual(false);
  } finally {
    reportError.mockRestore();
    process.exitCode = previousExitCode ?? 0;
    await session.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});

it("cancels queued builds before a watch session finishes disposal", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-dispose-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  writeFileSync(source, '<div class="p:4"></div>\n');
  const session = await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preset: "standard", preflights: false });

  try {
    await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("padding:"), "the output to contain padding:");
    const initial = readFileSync(output, "utf8");
    writeFileSync(source, '<div class="m:2"></div>\n');
    const watcher = await getWatcher();
    watcher.emit("all", "change", source);
    await Bun.sleep(20);

    await session.dispose();
    await Bun.sleep(150);

    expect(readFileSync(output, "utf8")).toEqual(initial);
  } finally {
    await session.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});

it("waits for an active source event before a watch session finishes disposal", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-dispose-active-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  const open = fs.open.bind(fs);
  let markReadStarted!: () => void;
  let releaseRead!: () => void;
  const readStarted = new Promise<void>((resolve) => {
    markReadStarted = resolve;
  });
  const readPaused = new Promise<void>((resolve) => {
    releaseRead = resolve;
  });
  let pauseNextRead = false;
  const mockOpen = async (...arguments_: Parameters<typeof fs.open>) => {
    if (pauseNextRead && String(arguments_[0]) === source) {
      pauseNextRead = false;
      markReadStarted();
      await readPaused;
    }
    return open(...arguments_);
  };
  writeFileSync(source, '<div class="p:4"></div>\n');
  const session = await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preset: "standard", preflights: false });
  const readSource = spyOn(fs, "open").mockImplementation(mockOpen as typeof fs.open);

  try {
    await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("padding:"), "the output to contain padding:");
    const initial = readFileSync(output, "utf8");
    pauseNextRead = true;
    writeFileSync(source, '<div class="m:2"></div>\n');
    const watcher = await getWatcher();
    watcher.emit("all", "change", source);
    await readStarted;

    let disposeFinished = false;
    const disposal = session.dispose();
    const repeatedDisposal = session.dispose();
    expect(Object.is(disposal, repeatedDisposal)).toEqual(true);
    void disposal.then(() => {
      disposeFinished = true;
    });
    await Bun.sleep(20);
    expect(disposeFinished).toEqual(false);

    releaseRead();
    await Promise.all([disposal, repeatedDisposal]);
    await Bun.sleep(150);

    expect(readFileSync(output, "utf8")).toEqual(initial);
  } finally {
    releaseRead();
    readSource.mockRestore();
    await session.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});

it("reloads when a higher-priority CSS entry is added", async () => {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "config-priority-"));
  const source = join(root, "index.html");
  const fallbackEntry = join(root, "src", "index.css");
  const primaryEntry = join(root, "index.css");
  const output = join(root, "tea.css");
  mkdirSync(join(root, "src"), { recursive: true });
  writeFileSync(source, '<div class="bg-color:brand-500"></div>\n');
  writeFileSync(fallbackEntry, '@presets "standard";\n@custom { --color-brand-500: #111111; }\n@teacss;\n');

  try {
    await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true });
    const watcher = await getWatcher();
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("#111111"), "the output to contain #111111");

      const reloaded = () => existsSync(output) && readFileSync(output, "utf8").includes("#222222");
      await writeUntilObserved(primaryEntry, '@presets "standard";\n@custom { --color-brand-500: #222222; }\n@teacss;\n', reloaded, "the higher-priority CSS entry to take over");

      expect(reloaded()).toEqual(true);
      expect(readFileSync(output, "utf8").includes("#111111")).toEqual(false);
    } finally {
      await watcher.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);

it("reports rejected watch event work through the CLI error handler", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-error-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  const previousExitCode = process.exitCode;
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  writeFileSync(source, '<div class="p:4"></div>\n');
  process.exitCode = undefined;

  try {
    await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      rmSync(source);
      watcher.emit("all", "change", source);
      await waitFor(() => reportError.mock.calls.length > 0, "the CLI error handler to report");
      expect(reportError.mock.calls[0]?.[0] instanceof Error).toEqual(true);
      expect(process.exitCode === 1).toEqual(false);
    } finally {
      await watcher.close();
    }
  } finally {
    reportError.mockRestore();
    process.exitCode = previousExitCode;
    rmSync(root, { recursive: true, force: true });
  }
});

it("reports watcher errors after startup without terminating the session", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watcher-error-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  const previousExitCode = process.exitCode;
  const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  writeFileSync(source, '<div class="p:4"></div>\n');
  process.exitCode = undefined;
  const session = await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preset: "standard", preflights: false });

  try {
    const watcher = await getWatcher();
    const watcherError = new Error("watcher failed");
    watcher.emit("error", watcherError);
    await waitFor(() => reportError.mock.calls.length > 0, "the CLI error handler to report");

    expect(reportError.mock.calls[0]?.[0]).toEqual(watcherError);
    expect(process.exitCode === 1).toEqual(false);
  } finally {
    reportError.mockRestore();
    process.exitCode = previousExitCode;
    await session.dispose();
    rmSync(root, { recursive: true, force: true });
  }
});
