import { afterEach, expect, it, jest, spyOn } from "bun:test";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { consola } from "consola";
import { createRecoveryConfigLoader, entryDiscoveryFiles, findEntry, loadConfig } from "./index";

const dirs: string[] = [];
const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });

function tempDir() {
  // Inside the repo tree so the entry's `@presets "@teacss/preset-standard"`
  // resolves via the hoisted node_modules (an os tmpdir has no @teacss packages).
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "config-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  jest.restoreAllMocks();
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("exposes frozen entry discovery files in resolution order", () => {
  expect(entryDiscoveryFiles).toEqual(["package.json", "index.css", "src/index.css"]);
  expect(Object.isFrozen(entryDiscoveryFiles)).toEqual(true);
});

it("resolves config from the index.css entry and merges defaults", async () => {
  const dir = tempDir();
  // @presets provides the theme namespaces; @custom registers a palette step.
  writeFileSync(join(dir, "index.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #abcabc }\n@teacss;\n');

  const result = await loadConfig(dir, dir, { details: true } as any);
  const config = result.config as any;

  expect(result.sources.length).toEqual(2);
  expect(result.sources[0]).toContain("index.css");
  expect(config.theme?.colors?.brand?.["500"]).toBe("#abcabc"); // @custom registered
  expect(config.details).toBe(true); // defaults survive the merge
});

it("does not read inline config fields through an own __proto__ key", async () => {
  const dir = tempDir();
  const inline = Object.create(null);
  Reflect.set(inline, "__proto__", { details: true });

  const result = await loadConfig(dir, inline);

  expect((result.config as any).details).toEqual(undefined);
  expect(Object.getPrototypeOf(result.config)).toEqual(Object.prototype);
});

it("discovers src/index.css too; no entry → empty config", async () => {
  const reportWarning = spyOn(consola, "warn").mockImplementation(ignoreLog);
  const withSrc = tempDir();
  writeFileSync(join(withSrc, "package.json"), "{}\n");
  mkdirSync(join(withSrc, "src"));
  writeFileSync(join(withSrc, "src", "index.css"), "@teacss;\n");
  expect((await loadConfig(withSrc, withSrc)).sources[0]).toContain("src/index.css");

  const empty = tempDir();
  expect((await loadConfig(empty, empty)).sources).toEqual([]);
  expect(reportWarning.mock.calls.length).toEqual(1);
  expect(String(reportWarning.mock.calls[0]?.[0]).includes("declares no @presets")).toEqual(true);
});

it("does not discover a convention file with @teacss text only inside CSS content", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "index.css"), `.example { content: "@teacss;"; }\n`);

  expect(findEntry(dir)).toEqual(undefined);
});

it("discovers only an empty top-level @teacss statement", () => {
  const dir = tempDir();
  const entry = join(dir, "index.css");
  writeFileSync(entry, `@teacss utilities;\n@teacss { color: red; }\n`);
  expect(findEntry(dir)).toEqual(undefined);

  writeFileSync(entry, `@teacss /* comment */;\n`);
  expect(findEntry(dir)).toEqual(entry);

  writeFileSync(entry, `@teacss /* trailing comment */\n`);
  expect(findEntry(dir)).toEqual(entry);

  writeFileSync(entry, `@teacss /* unterminated comment\n`);
  expect(findEntry(dir)).toEqual(entry);
});

it("surfaces errors while reading an existing convention entry", () => {
  if (process.platform === "win32") return;

  const dir = tempDir();
  const entry = join(dir, "index.css");
  writeFileSync(entry, "@teacss;\n");
  chmodSync(entry, 0);

  let code: string | undefined;
  try {
    findEntry(dir);
  } catch (error) {
    code = (error as NodeJS.ErrnoException).code;
  } finally {
    chmodSync(entry, 0o600);
  }

  expect(code).toEqual("EACCES");
});

it("package.json entry overrides convention entries", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "package.json"), JSON.stringify({ teacss: { entry: "custom.css" } }));
  writeFileSync(join(dir, "custom.css"), "@teacss;\n");
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src", "index.css"), "@teacss;\n");
  writeFileSync(join(dir, "index.css"), "@teacss;\n");

  expect(findEntry(dir)).toBe(join(dir, "custom.css"));
});

it("ignores a package entry override that resolves to a directory", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "package.json"), JSON.stringify({ teacss: { entry: "styles" } }));
  mkdirSync(join(dir, "styles"));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src", "index.css"), "@teacss;\n");

  expect(findEntry(dir)).toEqual(join(dir, "src", "index.css"));
});

it("ignores a convention entry directory and continues discovery", () => {
  const dir = tempDir();
  mkdirSync(join(dir, "index.css"));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src", "index.css"), "@teacss;\n");

  expect(findEntry(dir)).toEqual(join(dir, "src", "index.css"));
});

it("surfaces a malformed package.json during entry discovery", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "package.json"), "{");
  writeFileSync(join(dir, "index.css"), "@teacss;\n");
  let errorName: string | undefined;

  try {
    findEntry(dir);
  } catch (error) {
    errorName = error instanceof Error ? error.name : String(error);
  }

  expect(errorName).toEqual("SyntaxError");
});

it("discovers CSS entries in fixed convention order when no package override exists", () => {
  const dir = tempDir();
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src", "index.css"), "@teacss;\n");
  expect(findEntry(dir)).toBe(join(dir, "src", "index.css"));

  writeFileSync(join(dir, "index.css"), "@teacss;\n");
  expect(findEntry(dir)).toBe(join(dir, "index.css"));
});

it("uses package.json entry when no convention entry exists", async () => {
  const reportWarning = spyOn(consola, "warn").mockImplementation(ignoreLog);
  const dir = tempDir();
  writeFileSync(join(dir, "package.json"), JSON.stringify({ teacss: { entry: "custom.css" } }));
  writeFileSync(join(dir, "custom.css"), "@teacss;\n");

  expect(findEntry(dir)).toBe(join(dir, "custom.css"));
  expect((await loadConfig(dir, dir)).sources).toEqual([join(dir, "custom.css")]);
  expect(reportWarning.mock.calls.length).toEqual(1);
  expect(String(reportWarning.mock.calls[0]?.[0]).includes("declares no @presets")).toEqual(true);
});

it("resolves a relative config path from the provided cwd", async () => {
  const dir = tempDir();
  writeFileSync(join(dir, "custom.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #abcdef }\n@teacss;\n');

  const result = await loadConfig(dir, "custom.css");

  expect(result.sources[0]).toEqual(join(dir, "custom.css"));
  expect(result.sources.length).toEqual(2);
  expect((result.config as any).theme?.colors?.brand?.["500"]).toBe("#abcdef");
});

it("returns the bounded same-package local preset graph as config sources", async () => {
  const dir = tempDir();
  const entry = join(dir, "index.css");
  const preset = join(dir, "preset.mjs");
  const dependency = join(dir, "dependency.mjs");
  const external = join(dir, "external");
  mkdirSync(external);
  writeFileSync(dependency, 'export const name = "dependency";\n');
  writeFileSync(join(external, "package.json"), '{ "type": "module" }\n');
  writeFileSync(join(external, "dependency.mjs"), 'export const suffix = "external";\n');
  writeFileSync(join(external, "index.mjs"), 'export { suffix } from "./dependency.mjs";\n');
  writeFileSync(preset, 'import { createGenerator } from "@teacss/core";\nimport { name } from "./dependency.mjs";\nimport { suffix } from "./external/index.mjs";\nexport default async () => ({ name: name + ":" + suffix + ":" + typeof createGenerator });\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');

  const result = await loadConfig(dir, dir);

  expect((result.config as any).presets[0].name).toEqual("dependency:external:function");
  expect(result.sources).toEqual([entry, preset, dependency]);
});

it("reloads and tracks CommonJS dependencies imported by a local preset", async () => {
  const dir = tempDir();
  const entry = join(dir, "index.css");
  const preset = join(dir, "preset.mjs");
  const dependency = join(dir, "dependency.cjs");
  writeFileSync(dependency, 'module.exports = { name: "first" };\n');
  writeFileSync(preset, 'import dependency from "./dependency.cjs";\nexport default { name: dependency.name };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');

  const first = await loadConfig(dir, dir);
  writeFileSync(dependency, 'module.exports = { name: "second" };\n');
  const second = await loadConfig(dir, dir);

  expect((first.config as any).presets[0].name).toEqual("first");
  expect(first.sources).toEqual([entry, preset, dependency]);
  expect((second.config as any).presets[0].name).toEqual("second");
  expect(second.sources).toEqual([entry, preset, dependency]);
});

it("reloads and tracks JSON dependencies imported by a local preset", async () => {
  const dir = tempDir();
  const entry = join(dir, "index.css");
  const preset = join(dir, "preset.mjs");
  const dependency = join(dir, "dependency.json");
  writeFileSync(dependency, '{ "name": "first" }\n');
  writeFileSync(preset, 'import dependency from "./dependency.json";\nexport default { name: dependency.name };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');

  const first = await loadConfig(dir, dir);
  writeFileSync(dependency, '{ "name": "second" }\n');
  const second = await loadConfig(dir, dir);

  expect((first.config as any).presets[0].name).toEqual("first");
  expect(first.sources).toEqual([entry, preset, dependency]);
  expect((second.config as any).presets[0].name).toEqual("second");
  expect(second.sources).toEqual([entry, preset, dependency]);
});

it("does not discover CSS files outside the entry conventions", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "loose.css"), "@teacss;\n");
  mkdirSync(join(dir, "src", "styles"), { recursive: true });
  writeFileSync(join(dir, "src", "styles", "index.css"), "@teacss;\n");

  expect(findEntry(dir)).toBeUndefined();
});

it("recovery loader returns the last good config when resolution throws", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  writeFileSync(join(dir, "index.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #abcabc }\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  const good = await load(dir, dir);
  expect((good.config as any).theme?.colors?.brand?.["500"]).toBe("#abcabc");

  // A @presets pointing at a missing module makes resolution throw; the recovery
  // loader falls back to the last successfully loaded config.
  writeFileSync(join(dir, "index.css"), '@presets "./missing-preset.ts";\n@teacss;\n');
  const recovered = await load(dir, dir);
  expect((recovered.config as any).theme?.colors?.brand?.["500"]).toBe("#abcabc");
  expect(reportError.mock.calls.length).toEqual(1);
  expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
  expect(reportError.mock.calls[0]?.[1] instanceof Error).toEqual(true);
});

it("recovery loader reports an unchanged failed state only once", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const entry = join(dir, "index.css");
  writeFileSync(entry, '@presets "@teacss/preset-standard";\n@teacss;\n');

  try {
    const load = createRecoveryConfigLoader();
    await load(dir, dir);
    writeFileSync(entry, '@presets "./missing-preset.mjs";\n@teacss;\n');

    await load(dir, dir);
    await load(dir, dir);

    expect(reportError.mock.calls.length).toEqual(1);
  } finally {
    reportError.mockRestore();
  }
});

it("recovery loader reports changed input even when the error text is unchanged", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const entry = join(dir, "index.css");
  writeFileSync(entry, '@presets "@teacss/preset-standard";\n@teacss;\n');

  try {
    const load = createRecoveryConfigLoader();
    await load(dir, dir);
    writeFileSync(entry, '@presets "./missing-preset.mjs";\n@teacss;\n');
    await load(dir, dir);

    writeFileSync(entry, '@presets "./missing-preset.mjs";\n\n@teacss;\n');
    await load(dir, dir);

    const firstError = reportError.mock.calls[0]?.[1];
    const secondError = reportError.mock.calls[1]?.[1];
    expect(firstError instanceof Error).toEqual(true);
    expect(secondError instanceof Error).toEqual(true);
    expect((secondError as Error).message).toEqual((firstError as Error).message);
    expect(reportError.mock.calls.length).toEqual(2);
  } finally {
    reportError.mockRestore();
  }
});

it("recovery loader reports the same failed state again after a successful load", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const entry = join(dir, "index.css");
  const preset = join(dir, "recoverable-preset.mjs");
  writeFileSync(entry, '@presets "@teacss/preset-standard";\n@teacss;\n');

  try {
    const load = createRecoveryConfigLoader();
    await load(dir, dir);
    writeFileSync(entry, '@presets "./recoverable-preset.mjs";\n@teacss;\n');
    await load(dir, dir);

    writeFileSync(preset, 'export default { name: "recovered" };\n');
    await load(dir, dir);
    rmSync(preset);
    await load(dir, dir);

    expect(reportError.mock.calls.length).toEqual(2);
  } finally {
    reportError.mockRestore();
  }
});

it("recovery loader exposes a missing local preset as a config source", async () => {
  spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const entry = join(dir, "index.css");
  const initialPreset = join(dir, "initial.mjs");
  const missingPreset = join(dir, "missing.mjs");
  writeFileSync(initialPreset, 'export default { name: "initial" };\n');
  writeFileSync(entry, '@presets "./initial.mjs";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  await load(dir, dir);
  writeFileSync(entry, '@presets "./missing.mjs";\n@teacss;\n');
  const recovered = await load(dir, dir);

  expect(recovered.sources.includes(missingPreset)).toEqual(true);
});

it("recovery loader exposes and recovers a missing transitive preset dependency", async () => {
  spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const entry = join(dir, "index.css");
  const preset = join(dir, "preset.mjs");
  const dependency = join(dir, "dependency.mjs");
  const missingDependency = join(dir, "missing.mjs");
  writeFileSync(dependency, 'export const name = "first";\n');
  writeFileSync(preset, 'import { name } from "./dependency.mjs";\nexport default { name };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  const first = await load(dir, dir);
  writeFileSync(dependency, 'export { name } from "./missing.mjs";\n');
  const recovered = await load(dir, dir);
  writeFileSync(missingDependency, 'export const name = "second";\n');
  const second = await load(dir, dir);

  expect((first.config as any).presets[0].name).toEqual("first");
  expect((recovered.config as any).presets[0].name).toEqual("first");
  expect(recovered.sources.includes(missingDependency)).toEqual(true);
  expect((second.config as any).presets[0].name).toEqual("second");
});

it("recovery loader watches extension candidates for a missing extensionless preset dependency", async () => {
  spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const entry = join(dir, "index.css");
  const preset = join(dir, "preset.mjs");
  const dependency = join(dir, "dependency.ts");
  const missingDependency = join(dir, "missing.ts");
  writeFileSync(dependency, 'export const name = "first";\n');
  writeFileSync(preset, 'import { name } from "./dependency";\nexport default { name };\n');
  writeFileSync(entry, '@presets "./preset.mjs";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  const first = await load(dir, dir);
  writeFileSync(dependency, 'export { name } from "./missing";\n');
  const recovered = await load(dir, dir);
  writeFileSync(missingDependency, 'export const name = "second";\n');
  const second = await load(dir, dir);

  expect((first.config as any).presets[0].name).toEqual("first");
  expect((recovered.config as any).presets[0].name).toEqual("first");
  expect(recovered.sources.includes(missingDependency)).toEqual(true);
  expect((second.config as any).presets[0].name).toEqual("second");
});

it("recovery loader never returns config from a different root", async () => {
  const goodDir = tempDir();
  writeFileSync(join(goodDir, "index.css"), '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #abcabc }\n@teacss;\n');

  const brokenDir = tempDir();
  writeFileSync(join(brokenDir, "index.css"), '@presets "./missing-preset.ts";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  await load(goodDir, goodDir);

  let rejected = false;
  try {
    await load(brokenDir, brokenDir);
  } catch {
    rejected = true;
  }
  expect(rejected).toEqual(true);
});

it("recovery loader never returns config from a different inline config", async () => {
  spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const load = createRecoveryConfigLoader();
  await load(dir, { details: true });
  const broken = {};
  Object.defineProperty(broken, "details", {
    enumerable: true,
    get() {
      throw new Error("broken inline config");
    },
  });
  let message: string | undefined;

  try {
    await load(dir, broken);
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }

  expect(message).toEqual("broken inline config");
});

it("recovery loader keeps the last good result for the same inline config", async () => {
  spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const load = createRecoveryConfigLoader();
  let broken = false;
  const inline = {};
  Object.defineProperty(inline, "details", {
    enumerable: true,
    get() {
      if (broken) throw new Error("temporarily broken inline config");
      return true;
    },
  });

  const good = await load(dir, inline);
  broken = true;
  const recovered = await load(dir, inline);

  expect((good.config as any).details).toEqual(true);
  expect(recovered).toEqual(good);
});

it("recovery loader keeps the latest successful request for a root", async () => {
  spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  writeFileSync(join(dir, "slow.mjs"), 'await new Promise((resolve) => setTimeout(resolve, 50));\nexport default { name: "slow" };\n');
  writeFileSync(join(dir, "fast.mjs"), 'export default { name: "fast" };\n');
  writeFileSync(join(dir, "index.css"), '@presets "./slow.mjs";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  const slowRequest = load(dir, dir);

  writeFileSync(join(dir, "index.css"), '@presets "./fast.mjs";\n@teacss;\n');
  const fast = await load(dir, dir);
  expect((fast.config as any).presets[0].name).toEqual("fast");

  await slowRequest;
  writeFileSync(join(dir, "index.css"), '@presets "./missing-preset.mjs";\n@teacss;\n');

  const recovered = await load(dir, dir);
  expect((recovered.config as any).presets[0].name).toEqual("fast");
});

it("recovery loader does not report failures from superseded requests", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  writeFileSync(join(dir, "slow-broken.mjs"), 'await new Promise((resolve) => setTimeout(resolve, 50));\nthrow new Error("stale preset failure");\nexport default { name: "unused" };\n');
  writeFileSync(join(dir, "fast.mjs"), 'export default { name: "fast" };\n');
  writeFileSync(join(dir, "index.css"), '@presets "./slow-broken.mjs";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  const staleRequest = load(dir, dir);
  writeFileSync(join(dir, "index.css"), '@presets "./fast.mjs";\n@teacss;\n');
  const fast = await load(dir, dir);
  const staleRecovery = await staleRequest;

  expect((fast.config as any).presets[0].name).toEqual("fast");
  expect(staleRecovery).toEqual(fast);
  expect(reportError.mock.calls.length).toEqual(0);

  writeFileSync(join(dir, "index.css"), '@presets "./missing-preset.mjs";\n@teacss;\n');
  const latestRecovery = await load(dir, dir);
  expect(latestRecovery.config).toEqual(fast.config);
  expect(latestRecovery.sources).toEqual([...fast.sources, join(dir, "missing-preset.mjs")]);
  expect(reportError.mock.calls.length).toEqual(1);
});

it("recovery loader waits for a newer request when a stale request fails first", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  writeFileSync(join(dir, "fast-broken.mjs"), 'await new Promise((resolve) => setTimeout(resolve, 20));\nthrow new Error("stale preset failure");\nexport default { name: "unused" };\n');
  writeFileSync(join(dir, "slow-good.mjs"), 'await new Promise((resolve) => setTimeout(resolve, 80));\nexport default { name: "current" };\n');
  writeFileSync(join(dir, "index.css"), '@presets "./fast-broken.mjs";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  const staleRequest = load(dir, dir);
  writeFileSync(join(dir, "index.css"), '@presets "./slow-good.mjs";\n@teacss;\n');
  const currentRequest = load(dir, dir);
  const [staleRecovery, current] = await Promise.all([staleRequest, currentRequest]);

  expect((current.config as any).presets[0].name).toEqual("current");
  expect(staleRecovery).toEqual(current);
  expect(reportError.mock.calls.length).toEqual(0);
});

it("recovery loader follows the dynamically latest request while recovering", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  const dir = tempDir();
  const failureStarted = join(dir, "failure-started");
  const middleStarted = join(dir, "middle-started");
  const releaseMiddle = join(dir, "release-middle");
  writeFileSync(join(dir, "fast-broken.mjs"), `import { writeFileSync } from "node:fs";\nawait new Promise((resolve) => setTimeout(resolve, 10));\nwriteFileSync(${JSON.stringify(failureStarted)}, "");\nthrow new Error("stale preset failure");\nexport default { name: "unused" };\n`);
  writeFileSync(join(dir, "slow-middle.mjs"), `import { existsSync, writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(middleStarted)}, "");\nwhile (!existsSync(${JSON.stringify(releaseMiddle)})) await new Promise((resolve) => setTimeout(resolve, 5));\nexport default { name: "middle" };\n`);
  writeFileSync(join(dir, "current.mjs"), 'export default { name: "current" };\n');
  writeFileSync(join(dir, "index.css"), '@presets "./fast-broken.mjs";\n@teacss;\n');

  const load = createRecoveryConfigLoader();
  const staleRequest = load(dir, dir);
  writeFileSync(join(dir, "index.css"), '@presets "./slow-middle.mjs";\n@teacss;\n');
  const middleRequest = load(dir, dir);
  const requestsStarted = await Promise.race([
    (async () => {
      while (!existsSync(failureStarted) || !existsSync(middleStarted)) await Bun.sleep(5);
      return true;
    })(),
    Bun.sleep(1_000).then(() => false),
  ]);
  if (!requestsStarted) {
    writeFileSync(releaseMiddle, "");
    await Promise.allSettled([staleRequest, middleRequest]);
  }
  expect(requestsStarted).toEqual(true);
  if (!requestsStarted) {
    return;
  }
  await Bun.sleep(20);
  writeFileSync(join(dir, "index.css"), '@presets "./current.mjs";\n@teacss;\n');
  const current = await load(dir, dir);
  writeFileSync(releaseMiddle, "");
  const [staleRecovery] = await Promise.all([staleRequest, middleRequest]);

  expect((current.config as any).presets[0].name).toEqual("current");
  expect(staleRecovery).toEqual(current);
  expect(reportError.mock.calls.length).toEqual(0);
});

it("accepts public successful resolution before its promise continuation", async () => {
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  let failed = false;
  const config = {
    get safelist() {
      if (failed) throw "subsequent failure";
      return ["accepted-a"];
    },
  };
  const load = createRecoveryConfigLoader();
  const first = load("/fixture", config);
  await Promise.resolve();
  await Promise.resolve();
  failed = true;
  const second = load("/fixture", config);
  expect((await first).config.safelist).toEqual(["accepted-a"]);
  expect((await second).config.safelist).toEqual(["accepted-a"]);
  expect("accept" in load).toBe(false);
  // The failed second resolution is reported once and falls back to the accepted result.
  expect(reportError.mock.calls.length).toEqual(1);
  expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
  expect(reportError.mock.calls[0]?.[1]).toEqual("subsequent failure");
});

it("carries entry provenance and declaration state on the config object as non-enumerable symbols", async () => {
  const dir = tempDir();
  writeFileSync(join(dir, "defs.css"), '@shortcut card "m:2";\n@safelist "p:4";\n');
  writeFileSync(join(dir, "index.css"), '@teacss;\n@source "./defs.css";\n@shortcut btn "p:4";\n');
  const result = await loadConfig(dir, dir, { presets: [{ name: "fixture" }], envMode: "dev" } as any);
  const config = result.config as any;
  const provenance = config[Symbol.for("@teacss/config/entry-provenance")];
  expect(provenance).toEqual({ base: dir, entryFile: join(dir, "index.css"), entryCss: '@teacss;\n@source "./defs.css";\n@shortcut btn "p:4";\n', derivedKeys: ["presets", "theme", "content", "shortcuts", "safelist"] });
  expect(Object.isFrozen(provenance)).toBe(true);
  const state = config[Symbol.for("@teacss/config/source-declarations")];
  expect(state?.consumed?.status).toBe("read");
  expect(state.consumed.members.map((m: { path: string }) => m.path)).toEqual([join(dir, "defs.css")]);
  expect(Object.keys(config).sort()).toEqual(["content", "envMode", "presets", "safelist", "shortcuts", "theme"]);
  expect(
    Object.getOwnPropertySymbols(config)
      .map((s) => s.description)
      .sort(),
  ).toEqual(["@teacss/config/entry-provenance", "@teacss/config/source-declarations"]);
});

it("records unsaved entry text in provenance when sourceOverrides hit the entry", async () => {
  const dir = tempDir();
  const entry = join(dir, "index.css");
  writeFileSync(entry, "@teacss;\n");
  const { resolveEntryConfig } = await import("./index");
  const { config } = await resolveEntryConfig('@teacss;\n@shortcut btn "p:4";\n', dir, entry, new Map([[entry, '@teacss;\n@shortcut btn "p:4";\n']]));
  const provenance = (config as any)[Symbol.for("@teacss/config/entry-provenance")];
  expect(provenance.entryCss).toBe('@teacss;\n@shortcut btn "p:4";\n');
  expect(provenance.derivedKeys).toEqual(["presets", "theme", "shortcuts"]);
});

it("records the entry text it resolved, not the file on disk", async () => {
  const dir = tempDir();
  const entry = join(dir, "index.css");
  writeFileSync(entry, "@teacss;\n");
  const { resolveEntryConfig } = await import("./index");
  const { config } = await resolveEntryConfig('@teacss;\n@shortcut btn "p:4";\n', dir, entry);
  const provenance = (config as any)[Symbol.for("@teacss/config/entry-provenance")];
  expect(provenance.entryCss).toBe('@teacss;\n@shortcut btn "p:4";\n');
});

it("keeps a host's content.pipeline default when the CSS entry declares @source", async () => {
  const dir = tempDir();
  writeFileSync(join(dir, "index.css"), '@source "./src/**/*.tsx";\n@source "!./src/**/*.test.tsx";\n@teacss;\n');
  const pipeline = { include: [join(dir, "src/**/*.tsx")], exclude: [join(dir, "src/**/*.test.tsx")] };
  const config = (await loadConfig(dir, dir, { content: { pipeline } })).config as { content?: { filesystem?: string[]; pipeline?: unknown } };
  expect(config.content?.filesystem).toEqual(["./src/**/*.tsx", "!./src/**/*.test.tsx"]);
  expect(config.content?.pipeline).toEqual(pipeline);
});
