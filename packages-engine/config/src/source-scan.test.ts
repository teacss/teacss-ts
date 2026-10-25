import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readdir, realpathSync, rmSync, type Stats, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { scanSourceFiles, sourceAncestors, sourcePrefix } from "./source-scan-impl";

function localFixture(prefix: string): string {
  const directory = join(import.meta.dir, ".tmp");
  mkdirSync(directory, { recursive: true });
  return mkdtempSync(join(directory, prefix));
}

// The deepest directory over both the checkout's fixtures and the OS temp directory. It is "/" for
// a checkout under the home directory and "/private" for one under macOS's /private/tmp.
function sharedAncestor(left: string, right: string): string {
  const a = left.split("/");
  const b = right.split("/");
  let index = 0;
  while (index < a.length && index < b.length && a[index] === b[index]) index++;
  return a.slice(0, index).join("/") || "/";
}

test("external absolute sources enumerate their positive prefix, never incidental ancestors", async () => {
  const local = localFixture(".source-scan-");
  const external = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-scan-")));
  const reads: string[] = [];
  const filesystem = {
    readdir: ((...args: Parameters<typeof readdir>) => {
      const directory = resolve(String(args[0]));
      reads.push(directory);
      // Preserve real directory reads, but prevent the regressed scanner visiting the host root.
      if (directory !== external && !directory.startsWith(`${external}/`)) args[0] = join(external, "missing");
      return readdir(...args);
    }) as typeof readdir,
  };
  try {
    mkdirSync(join(external, "nested"));
    writeFileSync(join(external, "nested", "tokens.css"), '@shortcut card "p:4";');
    const files = await scanSourceFiles([`${external}/**/*.css`], { cwd: local, expandDirectories: false }, filesystem);
    expect(reads).not.toContain(dirname(external));
    expect(reads).not.toContain("/");
    expect(reads.every((path) => path === external || path.startsWith(`${external}/`))).toBe(true);
    expect(files).toEqual([join(external, "nested", "tokens.css")]);
  } finally {
    rmSync(local, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
});

test("the bounded filesystem preserves tinyglobby matching, directory pruning, expansion and lexical symlinks", async () => {
  const { glob, escapePath } = await import("tinyglobby");
  const { symlinkSync, realpathSync } = await import("node:fs");
  const local = realpathSync(localFixture(".source-scan-[cwd]-"));
  const external = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-parity-")));
  const fixtures = [local, external];
  const baselineFs = {
    readdir: ((...args: Parameters<typeof readdir>) => {
      const callback = args[2];
      if (typeof callback !== "function") throw new Error("Expected readdir with dirents");
      const directory = resolve(String(args[0]));
      return readdir(args[0], args[1], (error, entries) => {
        callback(
          error,
          entries?.filter((entry) => {
            const path = join(directory, entry.name.toString());
            return fixtures.some((fixture) => fixture === path || fixture.startsWith(`${path}/`) || path.startsWith(`${fixture}/`));
          }),
        );
      });
    }) as typeof readdir,
  };
  try {
    for (const fixture of fixtures) {
      for (const subdir of ["skip", "src", "src/nested", ".hidden", "literal[dir]", "space dir", "back\\slash"]) mkdirSync(join(fixture, subdir), { recursive: true });
      for (const file of ["keep.css", "skip/a.css", "src/a.css", "src/nested/b.css", "src/a.ts", ".dot.css", ".hidden/h.css", "literal[dir]/x.css", "space dir/a.css", "back\\slash/a.css", "src/back\\slash.css"]) writeFileSync(join(fixture, file), file);
    }
    symlinkSync(join(local, "src"), join(local, "alias-one"));
    symlinkSync(join(local, "src"), join(local, "alias-two"));
    symlinkSync(join(local, "keep.css"), join(local, "link.css"));
    symlinkSync(join(local, "missing"), join(local, "broken"));
    symlinkSync(join(local, "src"), join(local, "src", "nested", "cycle"));
    symlinkSync(local, join(local, "src", "nested", "back-to-cwd"));
    const outside = escapePath(external);
    const cases: { name: string; patterns: string[]; ignore?: string[]; expected?: string[] }[] = [
      { name: "external exact under literal ignored ancestor", patterns: [`${outside}/skip/a.css`], ignore: [`${outside}/skip`], expected: [] },
      { name: "single local exact keeps original-root exception", patterns: ["skip/a.css"], ignore: ["skip"], expected: [join(local, "skip/a.css")] },
      { name: "overlapping local positives do not resurrect ignored ancestor", patterns: ["**/*.css", "skip/a.css"], ignore: ["skip"] },
      { name: "external wildcard under literal ignored ancestor", patterns: [`${outside}/skip/*.css`], ignore: [`${outside}/skip`], expected: [] },
      { name: "external globstar", patterns: [`${outside}/**/*.css`] },
      { name: "external leading globstar exclusion preserves dot false", patterns: [`${outside}/**/*.css`], ignore: ["**/skip/**"] },
      { name: "external absolute exclusion", patterns: [`${outside}/**/*.css`], ignore: [`${outside}/skip/**`] },
      { name: "unrelated external ignore", patterns: ["src/**/*.css"], ignore: [`${outside}/**`] },
      { name: "mixed local and external", patterns: ["**/*.css", `${outside}/**/*.css`], ignore: ["**/skip/**"] },
      { name: "negative before positive", patterns: ["!src/nested/**", "src/**/*.css"] },
      { name: "negative after positive", patterns: ["src/**/*.css", "!src/nested/**"] },
      { name: "terminal globstar", patterns: ["src/**"] },
      { name: "exact file terminal globstar", patterns: ["keep.css/**"] },
      { name: "normalized dynamic parent", patterns: ["src/*/../*.css"] },
      { name: "expanded directory", patterns: ["src"] },
      { name: "trailing slash directory", patterns: ["src/"] },
      { name: "expanded exact file", patterns: ["keep.css"] },
      { name: "braces", patterns: ["{src,skip}/**/*.{css,ts}"] },
      { name: "extglob with slash", patterns: ["@(src/nested|skip)/*.css"] },
      { name: "negated extglob", patterns: ["!(skip)/**/*.css"] },
      { name: "escaped directory", patterns: ["literal\\[dir\\]/*.css"] },
      { name: "absolute escaped directory", patterns: [`${outside}/literal\\[dir\\]/*.css`] },
      { name: "escaped slash", patterns: ["src\\/nested/*.css"] },
      { name: "escaped letter", patterns: ["src/nested/\\b.css"] },
      { name: "absolute escaped slash", patterns: [`${outside}/src\\/nested/*.css`] },
      { name: "absolute escaped letter", patterns: [`${outside}/src/nested/\\b.css`] },
      { name: "literal backslash file", patterns: ["src/back\\\\slash.css"] },
      { name: "literal backslash directory", patterns: ["**/*.css", "back\\\\slash/*.css"] },
      { name: "absolute literal backslash", patterns: [`${outside}/**/*.css`, `${outside}/back\\\\slash/*.css`] },
      { name: "spaces", patterns: ["space dir/*.css"] },
      { name: "explicit dot patterns", patterns: [".hidden/*.css", ".dot.css"] },
      { name: "repeated negatives", patterns: ["!!skip/*.css", "!!(src)/**", "**/*.css"] },
      { name: "negative ignores", patterns: ["**/*.css"], ignore: ["!src/**", "!!skip/**", "!(src)/**"] },
      { name: "lexical symlink aliases", patterns: ["alias-*/*.css", "link.css"] },
      { name: "exact symlink path", patterns: ["alias-one/a.css"] },
      { name: "missing", patterns: ["missing/**/*.css", "broken/**/*.css"] },
      { name: "raw relative parent include and exclude", patterns: [`${relative(local, external)}/**/*.css`], ignore: [`${relative(local, external)}/skip/**`] },
      { name: "parent normalization", patterns: [`${outside}/../${external.split("/").at(-1)}/**/*.css`] },
      { name: "no positive", patterns: ["!**/*.css", ""] },
    ];
    for (const expandDirectories of [false, true]) {
      for (const scenario of cases) {
        const options = { cwd: local, ignore: scenario.ignore, expandDirectories };
        const before = (await glob(scenario.patterns, { ...options, absolute: true, fs: baselineFs })).sort();
        const reads: string[] = [];
        const after = (
          await scanSourceFiles(scenario.patterns, options, {
            readdir: ((...args: Parameters<typeof readdir>) => {
              reads.push(resolve(String(args[0])));
              return readdir(...args);
            }) as typeof readdir,
          })
        ).sort();
        expect(after, `${scenario.name}, expandDirectories=${expandDirectories}`).toEqual(before);
        if (!expandDirectories && scenario.expected) expect(after, scenario.name).toEqual(scenario.expected);
        const shared = sharedAncestor(local, external);
        expect(
          reads.filter((directory) => directory === shared),
          scenario.name,
        ).toEqual(scenario.name === "mixed local and external" ? [shared] : []);
        expect(reads, scenario.name).not.toContain(dirname(external));
      }
    }
  } finally {
    for (const fixture of fixtures) rmSync(fixture, { recursive: true, force: true });
  }
});

test("exact files, terminal globstars and unrelated exclusions stay inside positive directories", async () => {
  const local = localFixture(".source-bounds-");
  const external = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-bounds-")));
  try {
    const roots = [join(local, "src"), join(external, "src")];
    for (const directory of roots) {
      mkdirSync(directory);
      writeFileSync(join(directory, "a.css"), "a");
    }
    const scenarios = [
      { patterns: [join(external, "src", "a.css")], ignore: [], allowed: [roots[1]] },
      { patterns: [`${external}/src/**`], ignore: [], allowed: [roots[1]] },
      { patterns: ["src/*.css"], ignore: [`${external}/unrelated/**`], allowed: [roots[0]] },
      { patterns: ["src/*.css", `${external}/src/*.css`], ignore: [], allowed: roots },
      { patterns: [`${external}/missing/**/*.css`], ignore: [], allowed: [join(external, "missing")] },
    ];
    for (const scenario of scenarios) {
      const reads: string[] = [];
      const files = await scanSourceFiles(
        scenario.patterns,
        { cwd: local, ignore: scenario.ignore, expandDirectories: false },
        {
          readdir: ((...args: Parameters<typeof readdir>) => {
            reads.push(resolve(String(args[0])));
            return readdir(...args);
          }) as typeof readdir,
        },
      );
      expect(reads.every((path) => scenario.allowed.some((directory) => path === directory || path.startsWith(`${directory}/`)) || (scenario.patterns.length > 1 && path === sharedAncestor(local, external)) || (scenario.patterns[0].includes("/missing/") && path === external))).toBe(true);
      expect(files.sort()).toEqual(
        scenario.allowed
          .filter((directory) => !directory.endsWith("missing"))
          .map((directory) => join(directory, "a.css"))
          .sort(),
      );
    }
  } finally {
    rmSync(local, { recursive: true, force: true });
    rmSync(external, { recursive: true, force: true });
  }
});

test("an explicitly root-wide positive may enumerate the filesystem root", async () => {
  const reads: string[] = [];
  const missing = join(tmpdir(), `teacss-root-scan-missing-${process.pid}`);
  const files = await scanSourceFiles(
    ["/**/*.css"],
    { cwd: import.meta.dir, expandDirectories: false },
    {
      readdir: ((...args: Parameters<typeof readdir>) => {
        reads.push(String(args[0]));
        args[0] = missing;
        return readdir(...args);
      }) as typeof readdir,
    },
  );
  expect(reads).toEqual(["/"]);
  expect(files).toEqual([]);
});

test("literal absolute directories without expansion do not enumerate their parents", async () => {
  const external = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-directory-")));
  try {
    writeFileSync(join(external, "a.css"), "a");
    for (const pattern of [external, `${external}/`, realpathSync(tmpdir())]) {
      const reads: string[] = [];
      const files = await scanSourceFiles(
        [pattern],
        { cwd: import.meta.dir, expandDirectories: false },
        {
          readdir: ((...args: Parameters<typeof readdir>) => {
            reads.push(resolve(String(args[0])));
            args[0] = join(external, "missing");
            return readdir(...args);
          }) as typeof readdir,
        },
      );
      expect(reads, pattern).toEqual([]);
      expect(files).toEqual([]);
    }
    for (const pattern of [external, `${external}/`]) {
      const reads: string[] = [];
      const files = await scanSourceFiles(
        [pattern],
        { cwd: import.meta.dir, expandDirectories: true },
        {
          readdir: ((...args: Parameters<typeof readdir>) => {
            reads.push(resolve(String(args[0])));
            return readdir(...args);
          }) as typeof readdir,
        },
      );
      expect(reads).toEqual([external]);
      expect(files).toEqual([join(external, "a.css")]);
    }
  } finally {
    rmSync(external, { recursive: true, force: true });
  }
});

test("a single external alias preserves ancestry when its target contains a cycle", async () => {
  const { realpathSync, symlinkSync } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-cycle-")));
  try {
    mkdirSync(join(fixture, "src"));
    writeFileSync(join(fixture, "src", "a.css"), ".a{color:red}");
    symlinkSync("src", join(fixture, "alias"));
    symlinkSync(".", join(fixture, "src", "cycle"));
    const files = await scanSourceFiles([`${fixture}/alias/**/*.css`], { cwd: import.meta.dir, expandDirectories: false });
    expect(files).toEqual([join(fixture, "alias", "a.css")]);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("overlapping sources preserve parent CSS before child CSS and read each directory once", async () => {
  const { readFileSync } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-order-")));
  const reads: string[] = [];
  try {
    mkdirSync(join(fixture, "src", "nested"), { recursive: true });
    writeFileSync(join(fixture, "src", "a.css"), ".a{color:red}");
    writeFileSync(join(fixture, "src", "nested", "b.css"), ".a{color:blue}");
    const files = await scanSourceFiles(
      ["src/nested/*.css", "src/**/*.css"],
      { cwd: fixture, expandDirectories: false },
      {
        readdir: ((...args: Parameters<typeof readdir>) => {
          reads.push(resolve(String(args[0])));
          return readdir(...args);
        }) as typeof readdir,
      },
    );
    expect(files.map((file) => readFileSync(file, "utf8")).join("\n")).toBe(".a{color:red}\n.a{color:blue}");
    expect(reads).toEqual([join(fixture, "src"), join(fixture, "src", "nested")]);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("a leading ancestor alias admits only its requested descendant and preserves cycle ancestry", async () => {
  const { realpathSync, symlinkSync } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-ancestor-")));
  const child = join(fixture, "target", "deep", "child");
  const reads: string[] = [];
  try {
    mkdirSync(child, { recursive: true });
    mkdirSync(join(fixture, "project"));
    mkdirSync(join(fixture, "target", "unrelated"));
    writeFileSync(join(child, "a.css"), ".a{color:red}");
    writeFileSync(join(fixture, "target", "unrelated", "secret.css"), ".secret{}");
    symlinkSync("../target", join(fixture, "project", "alias"));
    symlinkSync("../..", join(child, "back"));
    const lexicalChild = join(fixture, "project", "alias", "deep", "child");
    const files = await scanSourceFiles(
      [`${lexicalChild}/**/*.css`],
      { cwd: import.meta.dir, expandDirectories: false },
      {
        readdir: ((...args: Parameters<typeof readdir>) => {
          const directory = resolve(String(args[0]));
          reads.push(directory);
          if (directory !== join(fixture, "project") && directory !== lexicalChild && !directory.startsWith(`${lexicalChild}/`)) args[0] = join(fixture, "missing");
          return readdir(...args);
        }) as typeof readdir,
      },
    );
    expect(files).toEqual([join(lexicalChild, "a.css")]);
    expect(reads).toEqual([join(fixture, "project"), lexicalChild]);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("positive prefix planning preserves native Windows drive and UNC anchors", async () => {
  const { win32 } = await import("node:path");
  const cwd = "C:\\work\\project";
  for (const [pattern, root] of [
    ["D:/external/**/*.css", "D:\\external"],
    ["//server/share/external/**/*.css", "\\\\server\\share\\external"],
    ["C:/work/project/src/**/*.css", "C:\\work\\project\\src"],
    ["D:/**/*.css", "D:\\"],
    ["//server/share/**/*.css", "\\\\server\\share\\"],
    ["D:/external/../source/*.css", "D:\\source"],
    ["D:/literal\\[dir\\]/*.css", "D:\\literal[dir]"],
    ["D:/{source,other}/*.css", "D:\\"],
    ["//server/share/@(source/deep|other)/*.css", "\\\\server\\share\\"],
  ]) {
    expect(sourcePrefix(pattern, cwd, false, win32)?.root, pattern).toBe(root);
    const ancestors = sourceAncestors(root, win32);
    expect(ancestors.at(-1)?.parent ?? root, pattern).toBe(win32.parse(root).root);
  }
});

test("negative-only sources perform no filesystem reads or metadata lookups", async () => {
  const calls: string[] = [];
  const { lstat, stat, realpath } = await import("node:fs");
  const files = await scanSourceFiles(
    ["!**/*.css", "!!src/**", ""],
    { cwd: import.meta.dir, expandDirectories: false },
    {
      readdir: ((...args: Parameters<typeof readdir>) => {
        calls.push("readdir");
        return readdir(...args);
      }) as typeof readdir,
      stat: ((...args: Parameters<typeof stat>) => {
        calls.push("stat");
        return stat(...args);
      }) as typeof stat,
      lstat: ((...args: Parameters<typeof lstat>) => {
        calls.push("lstat");
        return lstat(...args);
      }) as typeof lstat,
      realpath: ((...args: Parameters<typeof realpath>) => {
        calls.push("realpath");
        return realpath(...args);
      }) as typeof realpath,
    },
  );
  expect(files).toEqual([]);
  expect(calls).toEqual([]);
});

test("injected metadata controls ancestor entries and failures", async () => {
  const { lstat, realpath, realpathSync, stat, symlinkSync } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-metadata-")));
  const metadata: string[] = [];
  try {
    mkdirSync(join(fixture, "src"));
    writeFileSync(join(fixture, "src", "a.css"), ".a{}");
    symlinkSync("src", join(fixture, "alias"));
    for (const failingHook of ["lstat", "realpath", "stat"] as const) {
      const files = await scanSourceFiles(
        [`${fixture}/alias/**/*.css`],
        { cwd: import.meta.dir, expandDirectories: false },
        {
          lstat: ((...args: Parameters<typeof lstat>) => {
            metadata.push(`lstat:${args[0]}`);
            if (failingHook === "lstat" && String(args[0]) === join(fixture, "alias")) args[0] = join(fixture, "missing");
            return lstat(...args);
          }) as typeof lstat,
          realpath: ((...args: Parameters<typeof realpath>) => {
            metadata.push(`realpath:${args[0]}`);
            if (failingHook === "realpath" && String(args[0]).replace(/\/$/, "") === join(fixture, "alias")) args[0] = join(fixture, "missing");
            return realpath(...args);
          }) as typeof realpath,
          stat: ((...args: Parameters<typeof stat>) => {
            metadata.push(`stat:${args[0]}`);
            if (failingHook === "stat" && String(args[0]) === join(fixture, "src")) args[0] = join(fixture, "missing");
            return stat(...args);
          }) as typeof stat,
        },
      );
      expect(files, failingHook).toEqual(failingHook === "lstat" ? [join(fixture, "alias", "a.css")] : []);
    }
    expect(metadata.some((call) => call.startsWith("lstat:"))).toBe(true);
    expect(metadata.some((call) => call.startsWith("realpath:"))).toBe(true);
    expect(metadata.some((call) => call.startsWith("stat:"))).toBe(true);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("starting at an alias retains the original root-self cycle exception", async () => {
  const { realpathSync, symlinkSync } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-root-alias-")));
  try {
    mkdirSync(join(fixture, "src"));
    writeFileSync(join(fixture, "src", "a.css"), ".a{}");
    symlinkSync("src", join(fixture, "alias"));
    symlinkSync(".", join(fixture, "src", "cycle"));
    const files = await scanSourceFiles(["**/*.css"], { cwd: join(fixture, "alias"), expandDirectories: false });
    expect(files).toEqual([join(fixture, "alias", "a.css"), join(fixture, "alias", "cycle", "a.css")]);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("an explicitly followed source symlink may read an outside target including the host root", async () => {
  const { realpathSync, symlinkSync } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-follow-")));
  const reads: string[] = [];
  try {
    symlinkSync("/", join(fixture, "host-root"));
    const files = await scanSourceFiles(
      ["**/*.css"],
      { cwd: fixture, expandDirectories: false },
      {
        readdir: ((...args: Parameters<typeof readdir>) => {
          const directory = resolve(String(args[0]));
          reads.push(directory);
          if (directory === "/") args[0] = join(fixture, "missing");
          return readdir(...args);
        }) as typeof readdir,
      },
    );
    expect(files).toEqual([]);
    expect(reads).toEqual([fixture, "/"]);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("overlapping prefixes reuse named ancestor metadata within each scan", async () => {
  const { lstat, realpath, realpathSync, stat } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-metadata-cache-")));
  const calls = new Map<string, number>();
  const record = (hook: string, filename: unknown) => {
    const key = `${hook}:${filename}`;
    calls.set(key, (calls.get(key) ?? 0) + 1);
  };
  try {
    mkdirSync(join(fixture, "src"));
    const file = join(fixture, "src", "a.css");
    writeFileSync(file, ".a{}");
    const files = await scanSourceFiles(
      [`${file}/**`, `${file}/**`, file],
      { cwd: import.meta.dir, expandDirectories: false },
      {
        lstat: ((...args: Parameters<typeof lstat>) => {
          record("lstat", args[0]);
          return lstat(...args);
        }) as typeof lstat,
        realpath: ((...args: Parameters<typeof realpath>) => {
          record("realpath", args[0]);
          return realpath(...args);
        }) as typeof realpath,
        stat: ((...args: Parameters<typeof stat>) => {
          record("stat", args[0]);
          return stat(...args);
        }) as typeof stat,
      },
    );
    expect(files).toEqual([file]);
    expect(calls.has(`stat:${file}`)).toBe(false);
    expect(calls.size).toBeGreaterThan(3);
    for (const [name, count] of calls) expect(count, name).toBe(1);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

for (const exclusion of ["ignore", "negative", "partial"] as const) {
  test(`excluded source links cannot authorize unrelated ancestor reads (${exclusion})`, async () => {
    const { lstat, realpath, realpathSync, symlinkSync } = await import("node:fs");
    const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-route-")));
    const local = join(fixture, "local");
    const source = join(local, "src");
    const external = join(fixture, "external", "deep", "src");
    const delayed = join(fixture, "external", "deep");
    const link = join(source, "host-root");
    const reads: string[] = [];
    let resolved = false;
    let delayedLookup = false;
    let release = () => {};
    const linkResolved = new Promise<void>((done) => {
      release = done;
    });
    try {
      mkdirSync(join(source, "nested"), { recursive: true });
      mkdirSync(external, { recursive: true });
      writeFileSync(join(source, "nested", "local.css"), ".local{}");
      writeFileSync(join(external, "external.css"), ".external{}");
      symlinkSync("/", link);
      const patterns = [exclusion === "partial" ? "src/{nested,other}/*.css" : "src/**/*.css", `${external}/**/*.css`];
      if (exclusion === "negative") patterns.push("!src/host-root/**");
      const files = await scanSourceFiles(
        patterns,
        { cwd: local, expandDirectories: false, ignore: exclusion === "ignore" ? ["**/host-root/**"] : [] },
        {
          lstat: ((filename: string, callback: (error: NodeJS.ErrnoException | null, value: Stats) => void) => {
            if (resolve(filename) !== delayed) return lstat(filename, callback);
            delayedLookup = true;
            void linkResolved.then(() => lstat(filename, callback));
          }) as typeof lstat,
          realpath: ((filename: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
            realpath(filename, (error, target) => {
              callback(error, target);
              if (resolve(filename) === link) {
                resolved = true;
                release();
              }
            });
          }) as typeof realpath,
          readdir: ((...args: Parameters<typeof readdir>) => {
            const directory = resolve(String(args[0]));
            reads.push(directory);
            if (directory !== fixture && ![source, external].some((root) => directory === root || directory.startsWith(`${root}/`))) args[0] = join(fixture, "missing");
            return readdir(...args);
          }) as typeof readdir,
        },
      );
      expect(resolved).toBe(true);
      expect(delayedLookup).toBe(true);
      expect(reads.filter((directory) => ![source, external].some((root) => directory === root || directory.startsWith(`${root}/`)))).toEqual([fixture]);
      expect(files.sort()).toEqual([join(source, "nested", "local.css"), join(external, "external.css")].sort());
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });
}

for (const suffix of ["", "/**"]) {
  test(`exact anchor file uses one filtered native root-name query (${suffix || "literal"})`, async () => {
    const { stat, lstat, realpath, statSync } = await import("node:fs");
    const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-leaf-")));
    const file = "/teacss-anchor-probe.css";
    const reads: string[] = [];
    const metadataCalls: string[] = [];
    try {
      writeFileSync(join(fixture, "teacss-anchor-probe.css"), ".anchor{}");
      mkdirSync(join(fixture, "unrelated"));
      const { symlinkSync } = await import("node:fs");
      symlinkSync(fixture, join(fixture, "unrelated-link"));
      const fileStat = statSync(join(fixture, "teacss-anchor-probe.css"));
      const directoryStat = statSync(fixture);
      const metadata = (filename: string, callback: (error: null, value: typeof fileStat) => void) => {
        metadataCalls.push(filename);
        queueMicrotask(() => callback(null, resolve(filename) === file ? fileStat : directoryStat));
      };
      const files = await scanSourceFiles(
        [`${file}${suffix}`],
        { cwd: "/project", expandDirectories: false },
        {
          stat: metadata as typeof stat,
          lstat: metadata as typeof lstat,
          realpath: ((filename: string, callback: (error: null, value: string) => void) => queueMicrotask(() => callback(null, resolve(filename)))) as typeof realpath,
          readdir: ((...args: Parameters<typeof readdir>) => {
            reads.push(resolve(String(args[0])));
            args[0] = fixture;
            return readdir(...args);
          }) as typeof readdir,
        },
      );
      expect(files).toEqual([file]);
      expect(reads).toEqual(["/"]);
      expect(metadataCalls.some((filename) => filename.includes("unrelated"))).toBe(false);
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });
}

for (const escaped of ["src\\/nested/*.css", "src/nested/\\a.css"]) {
  for (const absolute of [false, true]) {
    test(`escaped filesystem coordinates match authored patterns (${escaped}, absolute=${absolute})`, async () => {
      const { glob } = await import("tinyglobby");
      const { realpathSync } = await import("node:fs");
      const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-escape-")));
      try {
        mkdirSync(join(fixture, "src", "nested"), { recursive: true });
        const filename = join(fixture, "src", "nested", "a.css");
        writeFileSync(filename, ".a{}");
        const patterns = [absolute ? `${fixture}/${escaped}` : escaped];
        const options = { cwd: absolute ? import.meta.dir : fixture, expandDirectories: false };
        const baseline = await glob(patterns, {
          ...options,
          absolute: true,
          fs: {
            readdir: ((...args: Parameters<typeof readdir>) => {
              const directory = resolve(String(args[0]));
              const callback = args[2];
              if (typeof callback !== "function") throw new Error("Expected readdir with dirents");
              return readdir(args[0], args[1], (error, entries) =>
                callback(
                  error,
                  entries?.filter((entry) => {
                    const filename = join(directory, entry.name.toString());
                    return filename === fixture || fixture.startsWith(`${filename}/`) || filename.startsWith(`${fixture}/`);
                  }),
                ),
              );
            }) as typeof readdir,
          },
        });
        expect(baseline).toEqual([filename]);
        expect(await scanSourceFiles(patterns, options)).toEqual(baseline);
      } finally {
        rmSync(fixture, { recursive: true, force: true });
      }
    });
  }
}

test("exact file prefixes preserve Windows drive and UNC anchor leaves", async () => {
  const { win32 } = await import("node:path");
  for (const [pattern, file] of [
    ["D:/tokens.css", "D:\\tokens.css"],
    ["//server/share/tokens.css", "\\\\server\\share\\tokens.css"],
  ]) {
    const literal = sourcePrefix(pattern, "C:\\project", false, win32);
    const expanded = sourcePrefix(`${pattern}/**`, "C:\\project", false, win32);
    expect(literal?.literal).toBe(file);
    expect(expanded?.root).toBe(file);
    expect(sourceAncestors(file, win32)).toEqual([{ parent: win32.parse(file).root, name: "tokens.css" }]);
  }
  expect(sourceAncestors("D:\\source\\tokens.css", win32)[0]).toEqual({ parent: "D:\\source", name: "tokens.css" });
  expect(sourceAncestors("\\\\server\\share\\source\\tokens.css", win32)[0]).toEqual({ parent: "\\\\server\\share\\source", name: "tokens.css" });
  expect(sourceAncestors("/source/tokens.css")[0]).toEqual({ parent: "/source", name: "tokens.css" });
});

test("exact files below a non-anchor parent preserve native sibling CSS order", async () => {
  const { readFileSync } = await import("node:fs");
  const fixture = realpathSync(mkdtempSync(join(tmpdir(), "teacss-source-exact-order-")));
  const reads: string[] = [];
  try {
    writeFileSync(join(fixture, "a.css"), ".a{color:red}");
    writeFileSync(join(fixture, "z.css"), ".a{color:blue}");
    const files = await scanSourceFiles(
      [join(fixture, "a.css"), join(fixture, "z.css")],
      { cwd: import.meta.dir, expandDirectories: false },
      {
        readdir: ((...args: Parameters<typeof readdir>) => {
          reads.push(resolve(String(args[0])));
          const callback = args[2];
          if (typeof callback !== "function") throw new Error("Expected readdir with dirents");
          return readdir(args[0], args[1], (error, entries) =>
            callback(
              error,
              entries?.sort((a, b) => b.name.toString().localeCompare(a.name.toString())),
            ),
          );
        }) as typeof readdir,
      },
    );
    expect(reads).toEqual([fixture]);
    expect(files.map((filename) => readFileSync(filename, "utf8")).join("\n")).toBe(".a{color:blue}\n.a{color:red}");
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
