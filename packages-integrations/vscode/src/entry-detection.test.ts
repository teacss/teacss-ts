import { afterEach, expect, it } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { escapeGlobPattern, findClosestTeacssEntry, findTeacssEntry, getCustomEntryCandidate, hasTeacssDirective } from "./entry-detection";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function createTempDirectory(): Promise<string> {
  const directory = await mkdtemp(path.join(os.tmpdir(), "teacss-vscode-entry-"));
  tempDirs.push(directory);
  return directory;
}

it("recognizes only an empty top-level @teacss directive", () => {
  expect(hasTeacssDirective("@teacss;")).toEqual(true);
  expect(hasTeacssDirective("@teacss")).toEqual(true);
  expect(hasTeacssDirective("/* @teacss; */")).toEqual(false);
  expect(hasTeacssDirective('.example { content: "@teacss;"; }')).toEqual(false);
  expect(hasTeacssDirective("@media (width > 40rem) { @teacss; }")).toEqual(false);
  expect(hasTeacssDirective('@teacss "unexpected";')).toEqual(false);
  expect(hasTeacssDirective("@teacss {}")).toEqual(false);
  expect(hasTeacssDirective("@teacss utilities;\n@teacss;")).toEqual(true);
  expect(hasTeacssDirective("@teacss utilities {}\n@teacss;")).toEqual(true);
  expect(hasTeacssDirective("@foo @teacss;")).toEqual(false);
  expect(hasTeacssDirective("@foo value;\n@teacss;")).toEqual(true);
  expect(escapeGlobPattern("styles/[tea]{dark}*.css")).toEqual("styles/[[]tea[]][{]dark[}][*].css");
});

it("uses a package override before conventional entries and falls back while its target is missing", async () => {
  const directory = await createTempDirectory();
  const customEntry = path.join(directory, "styles", "tea.css");
  const conventionalEntry = path.join(directory, "index.css");

  await mkdir(path.dirname(customEntry), { recursive: true });
  await writeFile(path.join(directory, "package.json"), JSON.stringify({ teacss: { entry: "styles/tea.css" } }));
  await writeFile(conventionalEntry, "@teacss;\n");

  expect(getCustomEntryCandidate(directory)).toEqual(customEntry);
  expect(findTeacssEntry(directory)).toEqual(conventionalEntry);

  await writeFile(path.join(directory, "package.json"), JSON.stringify({ teacss: { entry: "" } }));
  expect(getCustomEntryCandidate(directory)).toEqual(undefined);
  expect(findTeacssEntry(directory)).toEqual(conventionalEntry);

  await writeFile(path.join(directory, "package.json"), JSON.stringify({ teacss: { entry: "styles/tea.css" } }));
  await writeFile(customEntry, "/* package overrides do not require a directive */\n");
  expect(findTeacssEntry(directory)).toEqual(customEntry);
});

it("ignores entry directories and continues to a conventional file", async () => {
  const directory = await createTempDirectory();
  const customEntry = path.join(directory, "styles");
  const conventionalDirectory = path.join(directory, "index.css");
  const fallbackEntry = path.join(directory, "src", "index.css");

  await mkdir(customEntry);
  await mkdir(conventionalDirectory);
  await mkdir(path.dirname(fallbackEntry), { recursive: true });
  await writeFile(path.join(directory, "package.json"), JSON.stringify({ teacss: { entry: "styles" } }));
  await writeFile(fallbackEntry, "@teacss;\n");

  expect(findTeacssEntry(directory)).toEqual(fallbackEntry);
});

it("discovers the closest nested entry without crossing a workspace boundary", async () => {
  const workspace = await createTempDirectory();
  const nested = path.join(workspace, "packages", "app");
  const source = path.join(nested, "src", "Component.tsx");
  const entry = path.join(nested, "src", "index.css");

  await mkdir(path.dirname(source), { recursive: true });
  await writeFile(source, '<div className="p:4" />\n');
  await writeFile(entry, "@teacss;\n");

  expect(findClosestTeacssEntry(source, [workspace])).toEqual(entry);
  expect(findClosestTeacssEntry(source, [path.join(workspace, "other")])).toEqual(undefined);
});
