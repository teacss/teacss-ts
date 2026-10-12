import { afterEach, expect, it } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { glob } from "tinyglobby";
import { observeSourceFiles, scanSourceFiles } from "./source-scan-impl";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});
function fixture() {
  const root = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), "teacss-enumeration-")));
  roots.push(root);
  return root;
}

it("keeps generic native failure suppression identical to tinyglobby while declarations fail", async () => {
  const root = fixture();
  fs.mkdirSync(join(root, "denied"));
  fs.writeFileSync(join(root, "keep.css"), "");
  fs.writeFileSync(join(root, "denied", "lost.css"), "");
  const cause = Object.freeze(Object.assign(new Error("denied"), { code: "EACCES" }));
  const reads: string[] = [];
  const filesystem = {
    readdir: ((...args: Parameters<typeof fs.readdir>) => {
      const directory = resolve(String(args[0]));
      reads.push(directory);
      if (directory === join(root, "denied")) return queueMicrotask(() => args[2](cause, []));
      return fs.readdir(...args);
    }) as typeof fs.readdir,
  };
  const options = { cwd: root, expandDirectories: false };
  const stock = await glob(["**/*.css"], { ...options, absolute: true, fs: filesystem });
  expect(stock).toEqual([join(root, "keep.css")]);
  expect(await scanSourceFiles(["**/*.css"], options, filesystem)).toEqual(stock);
  expect(await observeSourceFiles(["**/*.css"], options, filesystem)).toEqual({ status: "failed", cause, routes: [] });
  expect(reads.every((directory) => directory === root || directory === join(root, "denied"))).toBe(true);
});

it("waits for late admitted routes and retains the first original callback error", async () => {
  const root = fixture();
  const source = join(root, "source");
  const early = join(root, "early");
  const late = join(root, "late");
  for (const directory of [source, early, late]) fs.mkdirSync(directory);
  fs.symlinkSync(early, join(source, "early"));
  fs.symlinkSync(late, join(source, "late"));
  const first = Object.freeze(Object.assign(new Error("first"), { code: "EIO" }));
  const second = Object.freeze(Object.assign(new Error("second"), { code: "EACCES" }));
  const entered = Promise.withResolvers<void>();
  const faulted = Promise.withResolvers<void>();
  let release!: () => void;
  let settled = false;
  const pending = observeSourceFiles(
    [`${source}/**/*.css`],
    { cwd: root, expandDirectories: false },
    {
      realpath: ((filename: fs.PathLike, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
        if (String(filename) !== join(source, "late")) return fs.realpath(filename, callback);
        release = () => fs.realpath(filename, callback);
        entered.resolve();
      }) as typeof fs.realpath,
      readdir: ((...args: Parameters<typeof fs.readdir>) => {
        const directory = resolve(String(args[0]));
        if (directory === early || directory === late) {
          return queueMicrotask(() => {
            args[2](directory === early ? first : second, []);
            if (directory === early) faulted.resolve();
          });
        }
        return fs.readdir(...args);
      }) as typeof fs.readdir,
    },
  ).then((result) => {
    settled = true;
    return result;
  });
  await Promise.all([entered.promise, faulted.promise]);
  expect(settled).toBe(false);
  release();
  const result = await pending;
  expect(result.status).toBe("failed");
  if (result.status === "failed") expect(result.cause).toBe(first);
  expect("files" in result).toBe(false);
  expect(result.routes).toContainEqual({ lexical: join(source, "early"), physical: early, status: "entered" });
  expect(result.routes).toContainEqual({ lexical: join(source, "late"), physical: late, status: "entered" });
  const saved = JSON.stringify(result);
  await new Promise<void>((done) => setImmediate(done));
  expect(JSON.stringify(result)).toBe(saved);
});

it("distinguishes advisory metadata fallback from the final required ancestor query", async () => {
  const root = fixture();
  const local = join(root, "local");
  const source = join(root, "source");
  fs.mkdirSync(local);
  fs.mkdirSync(source);
  const file = join(source, "defs.css");
  fs.writeFileSync(file, "");
  const cause = Object.freeze(Object.assign(new Error("ancestor denied"), { code: "EIO" }));
  const metadata = { lstat: ((_filename: fs.PathLike, callback: (error: NodeJS.ErrnoException | null, stat?: fs.Stats) => void) => queueMicrotask(() => callback(cause))) as typeof fs.lstat };
  const options = { cwd: local, expandDirectories: false };
  expect(await observeSourceFiles([file], options, metadata)).toEqual({ status: "complete", files: [file], routes: [] });
  const result = await observeSourceFiles([file], options, {
    ...metadata,
    readdir: ((...args: Parameters<typeof fs.readdir>) => {
      if (resolve(String(args[0])) === source) return queueMicrotask(() => args[2](cause, []));
      return fs.readdir(...args);
    }) as typeof fs.readdir,
  });
  expect(result).toEqual({ status: "failed", cause, routes: [] });
});

it.each(["ENOENT", "ENOTDIR", "ELOOP"])("retains topology absence for native enumeration %s", async (code) => {
  const root = fixture();
  const result = await observeSourceFiles(
    ["**/*.css"],
    { cwd: root, expandDirectories: false },
    {
      readdir: ((_directory: fs.PathLike, _options: unknown, callback: (error: NodeJS.ErrnoException | null, entries: fs.Dirent[]) => void) => queueMicrotask(() => callback(Object.assign(new Error(code), { code }), []))) as typeof fs.readdir,
    },
  );
  expect(result).toEqual({ status: "complete", files: [], routes: [] });
});

it("isolates concurrent routes and reused frozen causes between attempts", async () => {
  const cause = Object.freeze(Object.assign(new Error("shared"), { code: "EIO" }));
  const cases = [fixture(), fixture()].map((root) => {
    fs.mkdirSync(join(root, "source"));
    fs.mkdirSync(join(root, "physical"));
    fs.symlinkSync(join(root, "physical"), join(root, "source", "alias"));
    return root;
  });
  const results = await Promise.all(
    cases.map((root) =>
      observeSourceFiles(
        [`${root}/source/**/*.css`],
        { cwd: root, expandDirectories: false },
        {
          readdir: ((...args: Parameters<typeof fs.readdir>) => {
            if (resolve(String(args[0])) === join(root, "physical")) return queueMicrotask(() => args[2](cause, []));
            return fs.readdir(...args);
          }) as typeof fs.readdir,
        },
      ),
    ),
  );
  for (const [index, result] of results.entries()) {
    expect(result).toEqual({ status: "failed", cause, routes: [{ lexical: join(cases[index], "source", "alias"), physical: join(cases[index], "physical"), status: "entered" }] });
    if (result.status === "failed") expect(result.cause).toBe(cause);
  }
});
