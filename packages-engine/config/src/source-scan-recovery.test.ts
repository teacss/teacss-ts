import { expect, test } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { glob } from "tinyglobby";
import { scanSourceFiles } from "./source-scan-impl";

for (const scenario of ["single", "exact", "siblings", "overlap", "nested", "crawler-error", "crawler-stat-error", "ignore", "negative"] as const) {
  test(`successful crawler resolution recovers bounded ancestor planning (${scenario})`, async () => {
    const fixture = fs.realpathSync(fs.mkdtempSync(path.join(tmpdir(), "teacss-source-recovery-")));
    const physical = (name: string) => path.join(fixture, name.replace(/^\/+/, ""));
    const excluded = scenario === "ignore" || scenario === "negative";
    try {
      for (const directory of ["/project/local", "/target/deep", "/target/other", "/nested/deep", "/unrelated"]) fs.mkdirSync(physical(directory), { recursive: true });
      fs.writeFileSync(physical("/target/deep/a.css"), ".a{color:red}");
      fs.writeFileSync(physical("/target/other/z.css"), ".z{color:blue}");
      fs.writeFileSync(physical("/nested/deep/n.css"), ".n{color:green}");
      fs.symlinkSync(physical("/target"), physical("/project/alias"));
      fs.symlinkSync(physical("/target"), physical("/project/z-alias"));
      fs.symlinkSync(physical("/nested"), physical("/target/inner"));
      fs.symlinkSync(physical("/unrelated"), physical("/target/trap"));
      const patterns = [scenario === "nested" ? "/project/alias/inner/deep/*.css" : scenario === "exact" ? "/project/alias/deep/a.css" : "/project/alias/deep/*.css"];
      if (scenario === "siblings") patterns.push("/project/alias/other/*.css");
      if (scenario === "overlap") patterns.push("/project/z-alias/other/*.css", "/target/deep/*.css");
      if (excluded) patterns.push("/project/z-alias/trap/*.css");
      if (scenario === "negative") patterns.push("!/project/z-alias/**");
      const options = { cwd: "/project/local", expandDirectories: false, ignore: scenario === "ignore" ? ["/project/z-alias/**"] : [] };
      const results: string[][] = [];
      for (const candidate of [false, true]) {
        const reads: string[] = [];
        const metadata: string[] = [];
        const calls = new Map<string, number>();
        let released = false;
        let release = () => {};
        const excludedResolved = new Promise<void>((done) => {
          release = done;
        });
        const filesystem = {
          readdir: ((directory: string, readOptions: { withFileTypes: true }, callback: (error: NodeJS.ErrnoException | null, entries: fs.Dirent[]) => void) => {
            const name = path.resolve(directory);
            reads.push(name);
            if (name.includes("/unrelated") || name.includes("/trap")) throw new Error(`Unrelated descent: ${name}`);
            const entries = fs.readdirSync(physical(name), readOptions).sort((a, b) => b.name.localeCompare(a.name));
            queueMicrotask(() => callback(null, entries));
          }) as typeof fs.readdir,
          lstat: ((name: string, callback: (error: NodeJS.ErrnoException | null, value?: fs.Stats) => void) => {
            metadata.push(name);
            fs.lstat(physical(name), callback);
          }) as typeof fs.lstat,
          stat: ((name: string, callback: (error: NodeJS.ErrnoException | null, value?: fs.Stats) => void) => {
            metadata.push(name);
            if (scenario === "crawler-stat-error" && name === "/target") return queueMicrotask(() => callback(Object.assign(new Error("Crawler stat EIO"), { code: "EIO" })));
            fs.stat(physical(name), callback);
          }) as typeof fs.stat,
          realpath: ((filename: string, callback: (error: NodeJS.ErrnoException | null, target?: string) => void) => {
            const name = path.resolve(filename);
            metadata.push(name);
            const count = (calls.get(name) ?? 0) + 1;
            calls.set(name, count);
            const leading = name === "/project/alias" || name === "/project/z-alias" || name === "/project/alias/inner";
            if (leading && ((candidate && count === 1) || scenario === "crawler-error")) return queueMicrotask(() => callback(Object.assign(new Error("Metadata EIO"), { code: "EIO" })));
            const resolve = () =>
              fs.realpath(physical(name), (error, target) => {
                callback(error, target ? `/${path.relative(fixture, target)}` : target);
                if (name === "/project/z-alias") {
                  released = true;
                  release();
                }
              });
            if (excluded && name === "/project/alias") void excludedResolved.then(resolve);
            else resolve();
          }) as typeof fs.realpath,
          realpathNative: ((name: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
            metadata.push(name);
            fs.realpath.native(physical(name), (error, target) => callback(error, target ? `/${path.relative(fixture, target)}` : target));
          }) as typeof fs.realpath,
        };
        const files = candidate ? await scanSourceFiles(patterns, options, filesystem) : await glob(patterns, { ...options, absolute: true, fs: filesystem });
        results.push(files);
        if (candidate) {
          expect(metadata.some((name) => name.includes("/unrelated"))).toBe(false);
          expect(metadata.some((name) => name.includes("/alias/trap"))).toBe(false);
          expect(reads.includes("/target")).toBe(scenario === "siblings" || scenario === "nested");
          expect(calls.get("/project/alias")).toBe(2);
          if (scenario === "nested") expect(calls.get("/project/alias/inner")).toBe(2);
          if (excluded) expect(released).toBe(true);
        }
      }
      // Independent subtree completion order is unspecified; sibling order remains raw.
      if (scenario === "overlap") for (const result of results) result.sort();
      expect(results[1]).toEqual(results[0]);
      expect(results[1].map((filename) => fs.readFileSync(physical(filename), "utf8"))).toEqual(results[0].map((filename) => fs.readFileSync(physical(filename), "utf8")));
      expect(results[1].length).toBe(scenario === "crawler-error" || scenario === "crawler-stat-error" ? 0 : scenario === "overlap" ? 3 : scenario === "siblings" ? 2 : 1);
    } finally {
      fs.rmSync(fixture, { recursive: true, force: true });
    }
  });
}
