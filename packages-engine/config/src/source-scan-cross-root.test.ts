import { expect, test } from "bun:test";
import path from "node:path";
import { glob } from "tinyglobby";
import { scanSourceFiles } from "./source-scan-impl";

const nodes = new Map([
  ["/", "directory"],
  ["/Users", "directory"],
  ["/Users/project", "directory"],
  ["/var", "/private/var"],
  ["/private", "directory"],
  ["/private/var", "directory"],
  ["/private/var/fixture", "directory"],
  ["/private/var/fixture/alias", "/private/var/target"],
  ["/private/var/target", "directory"],
  ["/private/var/target/defs.css", "file"],
  ["/private/var/target/excluded", "directory"],
  ["/private/var/target/excluded/secret.css", "file"],
  ["/private/var/unrelated", "directory"],
  ["/private/var/unrelated/other.css", "file"],
  ["/private/var/fixture/unrelated", "directory"],
  ["/private/var/fixture/unrelated/other.css", "file"],
]);
function canonical(p: string, follow = true) {
  p = path.resolve(p);
  const parts = p.split("/").filter(Boolean);
  let result = "";
  for (let i = 0; i < parts.length; i++) {
    result += "/" + parts[i];
    const node = nodes.get(result);
    if (typeof node === "string" && node.startsWith("/") && (follow || i < parts.length - 1)) result = node;
  }
  return result || "/";
}
function stats(p: string, follow = true) {
  const n = nodes.get(canonical(p, follow));
  if (!n) throw Object.assign(new Error("missing " + p), { code: "ENOENT" });
  return { isFile: () => n === "file", isDirectory: () => n === "directory", isSymbolicLink: () => n.startsWith("/"), isBlockDevice: () => false, isCharacterDevice: () => false, isFIFO: () => false, isSocket: () => false };
}
let events: { op: string; p: string; target?: string }[] = [];
function deliver<T>(cb: (error: NodeJS.ErrnoException | null, value?: T) => void, fn: () => T) {
  queueMicrotask(() => {
    try {
      cb(null, fn());
    } catch (e) {
      cb(e as NodeJS.ErrnoException);
    }
  });
}
const fs = {
  realpath(p: string, cb: (error: NodeJS.ErrnoException | null, value?: string) => void) {
    events.push({ op: "realpath", p, target: canonical(p) });
    deliver(cb, () => {
      stats(p);
      return canonical(p);
    });
  },
  realpathNative(p: string, cb: (error: NodeJS.ErrnoException | null, value?: string) => void) {
    events.push({ op: "canonical", p, target: canonical(p) });
    deliver(cb, () => {
      stats(p);
      return canonical(p);
    });
  },
  stat(p: string, cb: (error: NodeJS.ErrnoException | null, value?: unknown) => void) {
    events.push({ op: "stat", p });
    deliver(cb, () => stats(p));
  },
  lstat(p: string, cb: (error: NodeJS.ErrnoException | null, value?: unknown) => void) {
    events.push({ op: "lstat", p });
    deliver(cb, () => stats(p, false));
  },
  readdir(p: string, _opts: unknown, cb: (error: NodeJS.ErrnoException | null, value?: unknown) => void) {
    events.push({ op: "read", p });
    deliver(cb, () => {
      const directory = canonical(p);
      stats(directory);
      return [...nodes].filter(([key]) => key !== "/" && path.dirname(key) === directory).map(([key]) => ({ name: path.basename(key), parentPath: p, ...stats(key, false) }));
    });
  },
};

const filesystem = fs as Parameters<typeof scanSourceFiles>[2];
for (const shape of ["tree", "exact", "excluded-child", "excluded-alias", "overlap"] as const) {
  test(`cross-root ancestor alias preserves bounded ${shape} matching`, async () => {
    const patterns = [shape === "exact" ? "/var/fixture/alias/defs.css" : "/var/fixture/alias/**/*.css"];
    if (shape === "overlap") patterns.push("/var/target/defs.css");
    const ignore = shape === "excluded-child" ? ["/var/fixture/alias/excluded/**"] : shape === "excluded-alias" ? ["/var/fixture/alias/**"] : [];
    const expected = await glob(patterns, { cwd: "/var/fixture", absolute: true, expandDirectories: false, ignore, fs: filesystem });
    events = [];
    const result = await scanSourceFiles(patterns, { cwd: "/Users/project", expandDirectories: false, ignore }, filesystem);
    if (shape === "overlap") {
      result.sort();
      expected.sort();
    }
    expect(result).toEqual(expected);
    expect(events.filter((event) => event.op === "read").some((event) => event.p.includes("unrelated"))).toBe(false);
    if (shape === "excluded-child") expect(events.filter((event) => event.op === "read").some((event) => event.p.includes("excluded"))).toBe(false);
    if (shape === "excluded-alias") expect(events.filter((event) => event.op === "read").some((event) => event.p.includes("/target"))).toBe(false);
  });
}

test("cross-root projection preserves a genuine cycle inside the positive tree", async () => {
  nodes.set("/private/var/target/back", "/private/var/target");
  try {
    events = [];
    const result = await scanSourceFiles(["/var/fixture/alias/**/*.css"], { cwd: "/Users/project", expandDirectories: false }, filesystem);
    expect(result).toEqual(["/var/fixture/alias/defs.css", "/var/fixture/alias/excluded/secret.css"]);
    expect(events.filter((event) => event.op === "read" && path.resolve(event.p) === "/private/var/target")).toHaveLength(1);
    expect(events.filter((event) => event.op === "read").some((event) => event.p.includes("back") || event.p.includes("unrelated"))).toBe(false);
  } finally {
    nodes.delete("/private/var/target/back");
  }
});

test("uncertain projection metadata leaves ancestor permissions restricted", async () => {
  events = [];
  const unreliable = {
    ...filesystem,
    stat: ((name: string, callback: (error: NodeJS.ErrnoException | null, value?: unknown) => void) => {
      if (name === "/var") return queueMicrotask(() => callback(Object.assign(new Error("Metadata EIO"), { code: "EIO" })));
      fs.stat(name, callback);
    }) as NonNullable<typeof filesystem>["stat"],
  };
  expect(await scanSourceFiles(["/var/fixture/alias/**/*.css"], { cwd: "/Users/project", expandDirectories: false }, unreliable)).toEqual([]);
  expect(events.filter((event) => event.op === "read").some((event) => event.p.includes("unrelated"))).toBe(false);
});
