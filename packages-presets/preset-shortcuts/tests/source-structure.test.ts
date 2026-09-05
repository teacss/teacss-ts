import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { accessibilityShortcuts } from "../src/commons/accessibility";

const SRC = resolve(import.meta.dir, "../src");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : [path];
  });
}

test("authors shortcut groups as typed TypeScript arrays", () => {
  const files = sourceFiles(SRC);
  const accessibility = join(SRC, "commons", "accessibility.ts");
  const source = files.includes(accessibility) ? readFileSync(accessibility, "utf8") : "";

  expect(files.filter((file) => file.endsWith(".css"))).toEqual([]);
  expect(source.includes("export const accessibilityShortcuts: CustomShortcut[] = [")).toEqual(true);
});

test("keeps preset tests and cross-file audits under tests", () => {
  expect(existsSync(join(SRC, "index.test.ts"))).toEqual(false);
  expect(existsSync(join(SRC, "source-format.test.ts"))).toEqual(false);
  expect(existsSync(join(import.meta.dir, "index.test.ts"))).toEqual(true);
  expect(existsSync(join(import.meta.dir, "guardrails.test.ts"))).toEqual(true);
});

test("stores screen reader expansions as TeaCSS token arrays", () => {
  expect(accessibilityShortcuts.filter(([name]) => name === "sr-only" || name === "sr-visible")).toEqual([
    ["sr-only", ["pos:absolute", "w:1px", "h:1px", "p:0", "m:-1px", "overflow:hidden", "clip-path:[inset(50%)]", "white-space:nowrap", "border-width:0"]],
    ["sr-visible", ["pos:static", "w:auto", "h:auto", "p:0", "m:0", "overflow:visible", "clip-path:none", "white-space:normal"]],
  ]);
});
