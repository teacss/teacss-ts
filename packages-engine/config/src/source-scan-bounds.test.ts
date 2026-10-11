import { expect, test } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { glob } from "tinyglobby";
import { scanSourceFiles } from "./source-scan-impl";

test("ordinary external ancestry avoids native listing of large unrelated sibling sets", async () => {
  const fixture = fs.realpathSync(fs.mkdtempSync(path.join(tmpdir(), "teacss-source-counts-")));
  const source = `/${Array.from({ length: 13 }, (_, i) => `level${i}`).join("/")}`;
  const ancestors = [
    "/",
    ...Array.from({ length: 13 }, (_, i) =>
      source
        .split("/")
        .slice(0, i + 2)
        .join("/"),
    ),
  ];
  const physical = (name: string) => path.join(fixture, name.replace(/^\/+/, ""));
  try {
    fs.mkdirSync(physical(source), { recursive: true });
    fs.writeFileSync(physical(`${source}/tokens.css`), ".token{color:red}");
    for (const parent of ancestors.slice(0, -1)) {
      for (let i = 0; i < 100; i++) fs.mkdirSync(physical(path.join(parent, `noise-${i}`)));
    }
    const results = [];
    for (const fault of ["baseline", "none", "lstat", "canonical"] as const) {
      const reads: { directory: string; entries: number }[] = [];
      const metadata: string[] = [];
      const filesystem = {
        readdir: ((directory: string, options: { withFileTypes: true }, callback: (error: NodeJS.ErrnoException | null, entries: fs.Dirent[]) => void) => {
          const name = path.resolve(directory);
          if (!ancestors.includes(name)) throw new Error(`Unexpected native descent: ${name}`);
          fs.readdir(physical(name), options, (error, entries) => {
            reads.push({ directory: name, entries: entries?.length ?? 0 });
            callback(error, entries);
          });
        }) as typeof fs.readdir,
        lstat: ((name: string, callback: (error: NodeJS.ErrnoException | null, value?: fs.Stats) => void) => {
          metadata.push(name);
          if (fault === "lstat" && name === ancestors[6]) return queueMicrotask(() => callback(Object.assign(new Error("Transient metadata failure"), { code: "EIO" })));
          fs.lstat(physical(name), callback);
        }) as typeof fs.lstat,
        stat: ((name: string, callback: (error: NodeJS.ErrnoException | null, value: fs.Stats) => void) => {
          metadata.push(name);
          fs.stat(physical(name), callback);
        }) as typeof fs.stat,
        realpath: ((name: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
          metadata.push(name);
          fs.realpath(physical(name), (error, target) => callback(error, target ? `/${path.relative(fixture, target)}` : target));
        }) as typeof fs.realpath,
        realpathNative: ((name: string, callback: (error: NodeJS.ErrnoException | null, target?: string) => void) => {
          metadata.push(name);
          if (fault === "canonical" && name === ancestors[6]) return queueMicrotask(() => callback(Object.assign(new Error("Transient native failure"), { code: "EIO" })));
          fs.realpath.native(physical(name), (error, target) => callback(error, target ? `/${path.relative(fixture, target)}` : target));
        }) as typeof fs.realpath,
      };
      const patterns = [`${source}/*.css`];
      const options = { cwd: "/project/work", expandDirectories: false };
      const files = fault === "baseline" ? await glob(patterns, { ...options, absolute: true, fs: filesystem }) : await scanSourceFiles(patterns, options, filesystem);
      expect(files).toEqual([`${source}/tokens.css`]);
      expect(files.map((file) => fs.readFileSync(physical(file), "utf8"))).toEqual([".token{color:red}"]);
      expect(metadata.some((name) => name.includes("noise-"))).toBe(false);
      const expectedReads = fault === "baseline" ? ancestors : fault === "none" ? [source] : [ancestors[5], source];
      expect(reads.map((read) => read.directory)).toEqual(expectedReads);
      results.push(reads.reduce((total, read) => total + read.entries, 0));
    }
    expect(results).toEqual([1314, 1, 102, 102]);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});

for (const scenario of ["siblings", "root-alias", "root-alias-case"] as const) {
  test(`necessary native name queries filter unrelated entries before crawler metadata (${scenario})`, async () => {
    const fixture = fs.realpathSync(fs.mkdtempSync(path.join(tmpdir(), "teacss-source-query-")));
    const physical = (name: string) => path.join(fixture, name.replace(/^\/+/, ""));
    try {
      fs.mkdirSync(physical("/external/a"), { recursive: true });
      fs.mkdirSync(physical("/external/z"));
      fs.mkdirSync(physical("/unrelated-target"));
      fs.writeFileSync(physical("/external/a/tokens.css"), ".token{color:red}");
      fs.writeFileSync(physical("/external/z/tokens.css"), ".token{color:blue}");
      fs.symlinkSync(physical("/external"), physical("/alias"));
      fs.symlinkSync(physical("/unrelated-target"), physical("/unrelated-link"));
      fs.symlinkSync(physical("/unrelated-target"), physical("/external/unrelated-link"));
      const results = [];
      for (const candidate of [false, true]) {
        const reads: string[] = [];
        const metadata: string[] = [];
        const filesystem = {
          readdir: ((directory: string, options: { withFileTypes: true }, callback: (error: NodeJS.ErrnoException | null, entries: fs.Dirent[]) => void) => {
            const name = path.resolve(directory);
            if (!["/", "/external", "/external/a", "/external/z", "/alias/a"].includes(name)) throw new Error(`Unexpected native descent: ${name}`);
            reads.push(name);
            const entries = fs.readdirSync(physical(name), options).sort((a, b) => b.name.localeCompare(a.name));
            queueMicrotask(() => callback(null, entries));
          }) as typeof fs.readdir,
          lstat: ((name: string, callback: (error: NodeJS.ErrnoException | null, value?: fs.Stats) => void) => {
            metadata.push(name);
            fs.lstat(physical(name), callback);
          }) as typeof fs.lstat,
          stat: ((name: string, callback: (error: NodeJS.ErrnoException | null, value: fs.Stats) => void) => {
            metadata.push(name);
            fs.stat(physical(name), callback);
          }) as typeof fs.stat,
          realpath: ((name: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
            metadata.push(name);
            fs.realpath(physical(name), (error, target) => callback(error, target ? `/${path.relative(fixture, target)}` : target));
          }) as typeof fs.realpath,
          realpathNative: ((name: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
            metadata.push(name);
            fs.realpath.native(physical(name), (error, target) => callback(error, target ? `/${path.relative(fixture, target)}` : target));
          }) as typeof fs.realpath,
        };
        const patterns = scenario === "siblings" ? ["/external/a/*.css", "/external/z/*.css"] : [`/${scenario === "root-alias" ? "alias" : "ALIAS"}/a/*.css`];
        const options = { cwd: "/project/work", expandDirectories: false };
        const files = candidate ? await scanSourceFiles(patterns, options, filesystem) : await glob(patterns, { ...options, absolute: true, fs: filesystem });
        results.push(files);
        if (candidate) {
          expect(metadata.some((name) => name.includes("unrelated"))).toBe(false);
          expect(reads).toEqual(scenario === "siblings" ? ["/external", "/external/z", "/external/a"] : scenario === "root-alias" ? ["/", "/alias/a"] : ["/"]);
          if (scenario === "siblings") expect(files.map((file) => fs.readFileSync(physical(file), "utf8")).join("\n")).toBe(".token{color:blue}\n.token{color:red}");
        }
      }
      expect(results[1]).toEqual(results[0]);
    } finally {
      fs.rmSync(fixture, { recursive: true, force: true });
    }
  });
}
