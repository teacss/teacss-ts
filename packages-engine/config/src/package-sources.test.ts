import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveEntryConfig } from "./resolveEntryConfig";
import { getPresetSourcesFromError, resolvePresetGraph } from "./resolvePresets";

const roots: string[] = [];

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "teacss-package-sources-"));
  roots.push(root);
  const directory = join(root, "node_modules", "fixture-preset");
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, "package.json"), JSON.stringify({ name: "fixture-preset", type: "module", exports: "./index.mjs" }));
  const entry = join(directory, "index.mjs");
  const dependency = join(directory, "dependency.mjs");
  writeFileSync(dependency, 'export const name = "fixture";');
  writeFileSync(entry, 'import { name } from "./dependency.mjs"; export default { name };');
  return { root, entry, dependency };
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

test("package preset entries join the watch graph without walking their dependencies", async () => {
  const { root, entry } = fixture();
  const result = await resolvePresetGraph(["fixture-preset"], root);

  expect(result.presets[0]?.name).toEqual("fixture");
  expect(result.sources).toEqual([realpathSync(entry)]);
});

test("imported package presets expose both the stylesheet and package entry", async () => {
  const { root, entry } = fixture();
  const imported = join(root, "shared.css");
  writeFileSync(imported, '@presets "fixture-preset";');
  const result = await resolveEntryConfig('@import "./shared.css"; @teacss;', root);

  expect(result.sources).toEqual([imported, realpathSync(entry)]);
});

test("a failing package preset retains its entry as a recovery dependency", async () => {
  const { root, entry } = fixture();
  writeFileSync(entry, 'throw new Error("broken fixture");');
  const error = await resolvePresetGraph(["fixture-preset"], root).catch((error: unknown) => error);

  expect(error instanceof Error).toEqual(true);
  expect(getPresetSourcesFromError(error)).toEqual([realpathSync(entry)]);
});

test("a later unresolved package preserves previously discovered dependencies", async () => {
  const { root, entry } = fixture();
  const error = await resolvePresetGraph(["fixture-preset", "missing-fixture-preset"], root).catch((error: unknown) => error);

  expect(error instanceof Error).toEqual(true);
  expect(getPresetSourcesFromError(error)).toEqual([realpathSync(entry)]);
});

test("an invalid imported configuration retains the stylesheet for recovery", async () => {
  const { root } = fixture();
  const imported = join(root, "shared.css");
  writeFileSync(imported, '@presets "missing-fixture-preset";');
  const error = await resolveEntryConfig('@import "./shared.css"; @teacss;', root).catch((error: unknown) => error);

  expect(error instanceof Error).toEqual(true);
  expect(getPresetSourcesFromError(error)).toEqual([imported]);
});

test("preset validation failures retain the resolved configuration graph", async () => {
  const { root, entry } = fixture();
  const imported = join(root, "shared.css");
  writeFileSync(imported, '@presets "fixture-preset";');
  writeFileSync(entry, "export default {}; ");
  const error = await resolveEntryConfig('@import "./shared.css"; @teacss;', root).catch((error: unknown) => error);

  expect(error instanceof Error).toEqual(true);
  expect(getPresetSourcesFromError(error)).toEqual([imported, realpathSync(entry)]);
});
