import { expect, test } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { glob } from "tinyglobby";
import { scanSourceFiles } from "./source-scan-impl";

const createFixture = () => fs.realpathSync(fs.mkdtempSync(path.join(tmpdir(), "teacss-source-identity-")));

function guardedReaddir(fixture: string, reads: string[]): typeof fs.readdir {
  return ((directory: string, options: { withFileTypes: true }, callback: (error: NodeJS.ErrnoException | null, entries?: fs.Dirent[]) => void) => {
    const name = path.resolve(directory);
    reads.push(name);
    if (name !== fixture && !name.startsWith(`${fixture}${path.sep}`)) throw new Error(`Unexpected directory read: ${name}`);
    fs.readdir(directory, options, callback);
  }) as typeof fs.readdir;
}

for (const inputPreserving of [false, true]) {
  test(`external directory casing retains native matching (input-preserving canonical=${inputPreserving})`, async () => {
    const fixture = createFixture();
    try {
      fs.mkdirSync(path.join(fixture, "local"));
      fs.mkdirSync(path.join(fixture, "external"));
      fs.writeFileSync(path.join(fixture, "external", "tokens.css"), ".token{color:red}");
      const reads: string[] = [];
      const filesystem = {
        readdir: guardedReaddir(fixture, reads),
        realpathNative: ((filename: string, callback: (error: NodeJS.ErrnoException | null, filename: string) => void) => {
          if (!inputPreserving) return fs.realpath.native(filename, callback);
          fs.lstat(filename, (error) => callback(error, filename));
        }) as typeof fs.realpath,
      };
      const patterns = [path.join(fixture, "EXTERNAL", "*.css")];
      const options = { cwd: path.join(fixture, "local"), expandDirectories: false };
      const baseline = await glob(patterns, { ...options, absolute: true, fs: filesystem });
      expect(baseline).toEqual([]);
      expect(await scanSourceFiles(patterns, options, filesystem)).toEqual(baseline);
    } finally {
      fs.rmSync(fixture, { recursive: true, force: true });
    }
  });
}

test("exact source files survive an incidental stat EIO", async () => {
  const fixture = createFixture();
  try {
    const filename = path.join(fixture, "exact.css");
    fs.writeFileSync(filename, ".exact{color:red}");
    const statCalls: string[] = [];
    const filesystem = {
      readdir: guardedReaddir(fixture, []),
      stat: ((name: string, callback: (error: NodeJS.ErrnoException) => void) => {
        statCalls.push(name);
        queueMicrotask(() => callback(Object.assign(new Error("Transient metadata failure"), { code: "EIO" })));
      }) as typeof fs.stat,
    };
    const options = { cwd: fixture, expandDirectories: false };
    const baseline = await glob([filename], { ...options, absolute: true, fs: filesystem });
    expect(baseline).toEqual([filename]);
    expect(await scanSourceFiles([filename], options, filesystem)).toEqual(baseline);
    expect(statCalls).toEqual([]);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});

for (const mode of ["input-preserving", "case-sensitive", "primary-error", "alternate-error", "uncertain-name", "non-ascii", "numeric", "lstat-error"] as const) {
  test(`uncertain directory identity uses filtered native names (${mode})`, async () => {
    const fixture = createFixture();
    const name = mode === "non-ascii" ? "café" : mode === "numeric" ? "123" : "external";
    const source = path.join(fixture, name);
    const reads: string[] = [];
    const linkCalls: string[] = [];
    try {
      fs.mkdirSync(path.join(fixture, "local"));
      fs.mkdirSync(source);
      fs.mkdirSync(path.join(fixture, "unrelated"));
      fs.symlinkSync(source, path.join(fixture, "unrelated-link"));
      const filename = path.join(source, "tokens.css");
      fs.writeFileSync(filename, ".token{color:red}");
      const filesystem = {
        readdir: guardedReaddir(fixture, reads),
        lstat: ((filename: string, callback: (error: NodeJS.ErrnoException | null, value?: fs.Stats) => void) => {
          if (mode === "lstat-error" && filename === source) return queueMicrotask(() => callback(Object.assign(new Error("Transient lstat failure"), { code: "EIO" })));
          fs.lstat(filename, callback);
        }) as typeof fs.lstat,
        realpath: ((filename: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
          linkCalls.push(filename);
          fs.realpath(filename, callback);
        }) as typeof fs.realpath,
        realpathNative: ((filename: string, callback: (error: NodeJS.ErrnoException | null, target?: string) => void) => {
          const alternate = path.basename(filename) === "EXTERNAL";
          if (mode === "primary-error" || (mode === "alternate-error" && alternate)) return queueMicrotask(() => callback(Object.assign(new Error("Transient canonical failure"), { code: "EIO" })));
          if (mode === "case-sensitive" && alternate) return queueMicrotask(() => callback(Object.assign(new Error("Different case absent"), { code: "ENOENT" })));
          if (mode === "uncertain-name") return queueMicrotask(() => callback(null, path.join(fixture, "different-name")));
          if (mode === "input-preserving") return fs.lstat(filename, (error) => callback(error, filename));
          fs.realpath.native(filename, callback);
        }) as typeof fs.realpath,
      };
      const files = await scanSourceFiles([`${source}/*.css`], { cwd: path.join(fixture, "local"), expandDirectories: false }, filesystem);
      expect(files).toEqual([filename]);
      expect(files.map((file) => fs.readFileSync(file, "utf8"))).toEqual([".token{color:red}"]);
      const caseInsensitive = fs.existsSync(path.join(fixture, "EXTERNAL"));
      const needsQuery = mode !== "case-sensitive" && (mode !== "input-preserving" || caseInsensitive);
      expect(reads).toEqual(needsQuery ? [fixture, source] : [source]);
      expect(linkCalls.some((name) => name.includes("unrelated"))).toBe(false);
    } finally {
      fs.rmSync(fixture, { recursive: true, force: true });
    }
  });
}

for (const authored of ["alias", "ALIAS"]) {
  for (const rootSelf of [false, true]) {
    test(`source alias casing preserves native name and original root (${authored}, root-self=${rootSelf})`, async () => {
      const fixture = createFixture();
      try {
        const source = path.join(fixture, "external");
        fs.mkdirSync(source);
        fs.mkdirSync(path.join(fixture, "local"));
        fs.writeFileSync(path.join(source, "tokens.css"), ".token{}");
        fs.symlinkSync(source, path.join(fixture, "alias"));
        fs.symlinkSync(".", path.join(source, "cycle"));
        const alias = path.join(fixture, authored);
        const patterns = [`${alias}/**/*.css`];
        const options = { cwd: rootSelf ? alias : path.join(fixture, "local"), expandDirectories: false };
        const filesystem = { readdir: guardedReaddir(fixture, []) };
        const baseline = await glob(patterns, { ...options, absolute: true, fs: filesystem });
        const after = await scanSourceFiles(patterns, options, filesystem);
        expect(after).toEqual(baseline);
        if (fs.existsSync(alias)) expect(after.length).toBe(rootSelf ? 2 : authored === "alias" ? 1 : 0);
      } finally {
        fs.rmSync(fixture, { recursive: true, force: true });
      }
    });
  }
}
