import { describe, expect, test } from "bun:test";
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createPresetTransformDiskCache, type PresetTransformDiskCache, type PresetTransformDiskCacheFacts, type PresetTransformDiskCacheIdentity } from "./presetTransformDiskCache";

const resolvePresetsUrl = pathToFileURL(join(import.meta.dir, "resolvePresets.ts")).href;
const diskCacheUrl = pathToFileURL(join(import.meta.dir, "presetTransformDiskCache.ts")).href;
const validFacts: PresetTransformDiskCacheFacts = {
  dependencies: [],
  hasDynamicImport: false,
  hasNestedRequire: false,
  hasNonLiteralRequire: false,
  hasTopLevelAwait: false,
  hasTopLevelRequire: false,
};

interface ChildResult {
  status: number | null;
  stderr: string;
  stdout: string;
}

function prepareCacheRoot(prefix: string): { cacheDirectory: string; root: string } {
  const root = mkdtempSync(join(tmpdir(), prefix));
  mkdirSync(join(root, "node_modules"));
  return { cacheDirectory: join(root, "node_modules", ".cache", "teacss", "preset-transform"), root };
}

function findCollidingIdentities(
  cache: PresetTransformDiskCache,
  cacheDirectory: string,
  entry: string,
): {
  first: PresetTransformDiskCacheIdentity;
  home: string;
  second: PresetTransformDiskCacheIdentity;
} {
  const homes = new Map<string, PresetTransformDiskCacheIdentity>();
  for (let index = 0; index <= 256; index++) {
    const identity = { filename: entry, mode: `collision-mode-${index}`, source: `collision-source-${index}` };
    cache.write(identity, { code: `collision-${index}`, facts: validFacts });
    const files = readdirSync(cacheDirectory).filter((file) => file.endsWith(".json"));
    if (files.length !== 1 || !files[0]) throw new Error("Expected one isolated cache slot");
    const home = files[0];
    rmSync(join(cacheDirectory, home));
    const first = homes.get(home);
    if (first) return { first, home, second: identity };
    homes.set(home, identity);
  }
  throw new Error("Could not find colliding cache identities");
}

function runNode(script: string, extraEnv: Record<string, string> = {}): ChildResult {
  const result = spawnSync("node", ["--experimental-strip-types", "--input-type=module", "--eval", script], {
    encoding: "utf8",
    env: { ...process.env, TEACSS_PRESET_TRANSFORM_CACHE: "true", ...extraEnv },
  });
  return { status: result.status, stderr: result.stderr, stdout: result.stdout.trim() };
}

function observedResolveScript(preset: string, base: string): string {
  return `
    const { resolvePresets } = await import(${JSON.stringify(resolvePresetsUrl)});
    const descriptor = Object.getOwnPropertyDescriptor(Error, "prepareStackTrace");
    let current = Error.prepareStackTrace;
    let writes = 0;
    Object.defineProperty(Error, "prepareStackTrace", {
      configurable: true,
      get: () => current,
      set(value) { writes++; current = value; },
    });
    const [preset] = await resolvePresets([${JSON.stringify(preset)}], ${JSON.stringify(base)});
    if (descriptor) Object.defineProperty(Error, "prepareStackTrace", descriptor);
    else Reflect.deleteProperty(Error, "prepareStackTrace");
    console.log(JSON.stringify({ name: preset.name, writes }));
  `;
}

async function runConcurrentNode(script: string): Promise<ChildResult> {
  return await new Promise((resolve) => {
    const child = spawn("node", ["--experimental-strip-types", "--input-type=module", "--eval", script], {
      env: { ...process.env, TEACSS_PRESET_TRANSFORM_CACHE: "true" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    let stdout = "";
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.on("close", (status) => resolve({ status, stderr, stdout: stdout.trim() }));
  });
}

describe("preset transform disk cache", () => {
  test("reuses a transform in a second process without caching module evaluation", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-hit-");
    const preset = join(root, "preset.mjs");

    try {
      writeFileSync(preset, "globalThis.__teacssDiskHit = (globalThis.__teacssDiskHit ?? 0) + 1; export default { name: String(globalThis.__teacssDiskHit) };\n");
      const first = runNode(observedResolveScript(preset, root));
      const second = runNode(observedResolveScript(preset, root));
      const firstResult = JSON.parse(first.stdout);
      const secondResult = JSON.parse(second.stdout);

      expect(first.status).toEqual(0);
      expect(second.status).toEqual(0);
      expect(firstResult.name).toEqual("1");
      expect(firstResult.writes > 0).toEqual(true);
      expect(secondResult).toEqual({ name: "1", writes: 0 });
      expect(readdirSync(cacheDirectory).length > 0).toEqual(true);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("misses when source changes with the same timestamp and byte length", () => {
    const { root } = prepareCacheRoot("teacss-disk-source-");
    const preset = join(root, "preset.mjs");
    const fixedTime = 1_700_000_000;

    try {
      writeFileSync(preset, 'export default { name: "first" };\n');
      utimesSync(preset, fixedTime, fixedTime);
      const first = JSON.parse(runNode(observedResolveScript(preset, root)).stdout);
      writeFileSync(preset, 'export default { name: "other" };\n');
      utimesSync(preset, fixedTime, fixedTime);
      const second = JSON.parse(runNode(observedResolveScript(preset, root)).stdout);

      expect(first.name).toEqual("first");
      expect(first.writes > 0).toEqual(true);
      expect(second.name).toEqual("other");
      expect(second.writes > 0).toEqual(true);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("revalidates cached top-level-await facts after an entry-to-dependency role change", () => {
    const { root } = prepareCacheRoot("teacss-disk-tla-");
    const dependency = join(root, "dependency.mjs");
    const preset = join(root, "preset.mjs");

    try {
      writeFileSync(dependency, 'export const name = await Promise.resolve("entry"); export default { name };\n');
      writeFileSync(preset, 'import { name } from "./dependency.mjs"; export default { name };\n');
      const prime = runNode(`const { resolvePresets } = await import(${JSON.stringify(resolvePresetsUrl)}); const [preset] = await resolvePresets([${JSON.stringify(dependency)}], ${JSON.stringify(root)}); if (preset.name !== "entry") process.exit(1);`);
      const roleChange = runNode(
        `const { resolvePresets } = await import(${JSON.stringify(resolvePresetsUrl)}); let message = ""; try { await resolvePresets([${JSON.stringify(preset)}], ${JSON.stringify(root)}); } catch (error) { message = String(error); } if (!message.includes("Top-level await is only supported in the local preset entry module")) process.exit(1);`,
      );

      expect(prime.status).toEqual(0);
      expect(roleChange.status).toEqual(0);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("preserves dynamic-import and CommonJS policy errors across processes", () => {
    const { root } = prepareCacheRoot("teacss-disk-policy-");
    const dependency = join(root, "dependency.cjs");
    const dynamicPreset = join(root, "dynamic.mjs");
    const nestedPreset = join(root, "nested.cjs");
    const nonliteralPreset = join(root, "nonliteral.cjs");

    try {
      writeFileSync(dependency, 'module.exports = { name: "dependency" };\n');
      writeFileSync(dynamicPreset, 'const dependency = await import("./dependency.cjs"); export default dependency.default;\n');
      writeFileSync(nestedPreset, 'module.exports = () => require("./dependency.cjs");\n');
      writeFileSync(nonliteralPreset, 'const file = "./dependency.cjs"; module.exports = require(file);\n');
      const script = `
        const { resolvePresets } = await import(${JSON.stringify(resolvePresetsUrl)});
        const cases = [
          [${JSON.stringify(dynamicPreset)}, "Dynamic imports are not supported"],
          [${JSON.stringify(nestedPreset)}, "only supported at module top level"],
          [${JSON.stringify(nonliteralPreset)}, "specifiers must be string literals"],
        ];
        for (const [file, expected] of cases) {
          let message = "";
          try { await resolvePresets([file], ${JSON.stringify(root)}); } catch (error) { message = String(error); }
          if (!message.includes(expected)) process.exit(1);
        }
      `;

      expect(runNode(script).status).toEqual(0);
      expect(runNode(script).status).toEqual(0);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("cached code still reexecutes CommonJS, JSON, and external ESM modules", () => {
    const { root } = prepareCacheRoot("teacss-disk-evaluation-");
    const externalRoot = join(root, "node_modules", "external-counter");
    const data = join(root, "data.json");
    const commonjs = join(root, "local.cjs");
    const preset = join(root, "preset.mjs");

    try {
      mkdirSync(externalRoot);
      writeFileSync(join(root, "package.json"), '{ "type": "module" }\n');
      writeFileSync(join(externalRoot, "package.json"), '{ "name": "external-counter", "type": "module", "exports": "./index.mjs" }\n');
      writeFileSync(join(externalRoot, "index.mjs"), 'globalThis.__teacssExternal = (globalThis.__teacssExternal ?? 0) + 1; export const external = "external" + globalThis.__teacssExternal;\n');
      writeFileSync(data, '{ "suffix": "one" }\n');
      writeFileSync(commonjs, 'const data = require("./data.json"); globalThis.__teacssLocal = (globalThis.__teacssLocal ?? 0) + 1; module.exports = { local: "local" + globalThis.__teacssLocal + ":" + data.suffix };\n');
      writeFileSync(preset, 'import local from "./local.cjs"; import { external } from "external-counter"; export default { name: local.local + ":" + external };\n');
      const script = `
        import { writeFileSync } from "node:fs";
        const { resolvePresets } = await import(${JSON.stringify(resolvePresetsUrl)});
        const [first] = await resolvePresets([${JSON.stringify(preset)}], ${JSON.stringify(root)});
        writeFileSync(${JSON.stringify(data)}, '{ "suffix": "two" }\\n');
        const [second] = await resolvePresets([${JSON.stringify(preset)}], ${JSON.stringify(root)});
        if (first.name !== "local1:one:external1" || second.name !== "local2:two:external2") process.exit(1);
      `;

      expect(runNode(script).status).toEqual(0);
      writeFileSync(data, '{ "suffix": "one" }\n');
      expect(runNode(script).status).toEqual(0);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("stores colliding keys separately and probes past corrupt or untrusted slots", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-collision-");
    const externalRoot = mkdtempSync(join(tmpdir(), "teacss-disk-slot-external-"));
    const externalFile = join(externalRoot, "slot.json");
    const entry = join(root, "preset.mjs");

    try {
      const cache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      if (!cache) throw new Error("Expected disk cache");
      const { first, home, second } = findCollidingIdentities(cache, cacheDirectory, entry);
      const homeFile = join(cacheDirectory, home);

      cache.write(first, { code: "first", facts: validFacts });
      cache.write(second, { code: "second", facts: validFacts });

      expect(readdirSync(cacheDirectory).filter((file) => file.endsWith(".json")).length).toEqual(2);
      expect(cache.read(first)?.code).toEqual("first");
      expect(cache.read(second)?.code).toEqual("second");

      writeFileSync(homeFile, "{broken");
      expect(cache.read(first)).toEqual(undefined);
      expect(cache.read(second)?.code).toEqual("second");

      cache.write(first, { code: "restored", facts: validFacts });
      expect(cache.read(first)?.code).toEqual("restored");
      expect(cache.read(second)?.code).toEqual("second");

      if (process.platform !== "win32") {
        rmSync(homeFile);
        writeFileSync(externalFile, "untouched");
        symlinkSync(externalFile, homeFile);
        expect(cache.read(second)?.code).toEqual("second");

        cache.write(first, { code: "after-symlink", facts: validFacts });
        expect(cache.read(first)?.code).toEqual("after-symlink");
        expect(cache.read(second)?.code).toEqual("second");
        expect(readFileSync(externalFile, "utf8")).toEqual("untouched");
      }
    } finally {
      rmSync(externalRoot, { force: true, recursive: true });
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("writes schema v3 and reclaims a trusted v2 slot without a fingerprint", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-schema-");
    const entry = join(root, "preset.mjs");
    const identity = { filename: entry, mode: "mode", source: "source" };

    try {
      const cache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      if (!cache) throw new Error("Expected disk cache");
      cache.write(identity, { code: "initial", facts: validFacts });
      const file = join(cacheDirectory, readdirSync(cacheDirectory)[0] as string);
      writeFileSync(file, JSON.stringify({ checksum: "legacy", code: "legacy", facts: validFacts, key: "0".repeat(64), schema: "teacss-preset-transform-v2" }));

      cache.write(identity, { code: "current", facts: validFacts });

      const payload = JSON.parse(readFileSync(file, "utf8"));
      expect(payload.schema).toEqual("teacss-preset-transform-v3");
      expect(/^[0-9a-f]{64}$/.test(payload.fingerprint)).toEqual(true);
      expect(cache.read(identity)?.code).toEqual("current");
      expect(readdirSync(cacheDirectory).length).toEqual(1);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("stabilizes 96 current identities after 188 previous-fingerprint entries", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-generation-");
    const entry = join(root, "preset.mjs");
    const previousConfig = join(root, "previous-config");
    const previousImplementation = join(previousConfig, "src", "resolvePresets.ts");
    const currentIdentities: PresetTransformDiskCacheIdentity[] = [];

    try {
      mkdirSync(join(previousConfig, "src"), { recursive: true });
      writeFileSync(join(previousConfig, "package.json"), '{ "version": "0.3.0" }\n');
      writeFileSync(previousImplementation, 'export const generation = "previous";\n');
      const previousCache = createPresetTransformDiskCache(entry, pathToFileURL(previousImplementation).href);
      if (!previousCache) throw new Error("Expected previous-generation disk cache");
      for (let index = 0; index < 188; index++) {
        previousCache.write({ filename: "/preset.ts", mode: `previous-mode-${index}`, source: `previous-source-${index}` }, { code: `previous-${index}`, facts: validFacts });
      }
      expect(readdirSync(cacheDirectory).filter((file) => file.endsWith(".json")).length).toEqual(188);

      const currentCache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      if (!currentCache) throw new Error("Expected current-generation disk cache");
      for (let index = 0; index < 96; index++) {
        const identity = { filename: "/preset.ts", mode: `current-mode-${index}`, source: `current-source-${index}` };
        currentIdentities.push(identity);
        currentCache.write(identity, { code: `current-${index}`, facts: validFacts });
      }

      expect(currentIdentities.filter((identity) => currentCache.read(identity) === undefined).length).toEqual(0);
      const warmCache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      expect(currentIdentities.filter((identity) => warmCache?.read(identity) === undefined).length).toEqual(0);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("converges a current active set after same-fingerprint history fills every slot", () => {
    const { root } = prepareCacheRoot("teacss-disk-active-set-");
    const entry = join(root, "preset.mjs");
    const active: PresetTransformDiskCacheIdentity[] = [];

    try {
      const history = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      if (!history) throw new Error("Expected history disk cache");
      for (let index = 0; index < 256; index++) {
        history.write({ filename: entry, mode: `history-mode-${index}`, source: `history-source-${index}` }, { code: `history-${index}`, facts: validFacts });
      }

      const session = { protectedSlotsByDirectory: new Map<string, Set<number>>() };
      const current = createPresetTransformDiskCache(entry, resolvePresetsUrl, session);
      if (!current) throw new Error("Expected current disk cache");
      for (let index = 0; index < 96; index++) {
        const identity = { filename: entry, mode: `active-mode-${index}`, source: `active-source-${index}` };
        active.push(identity);
        if (!current.read(identity)) current.write(identity, { code: `active-${index}`, facts: validFacts });
      }

      const warm = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      expect(active.filter((identity) => warm?.read(identity) === undefined).length).toEqual(0);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("shares active-slot protection between cache instances in one resolution session", () => {
    const { root } = prepareCacheRoot("teacss-disk-shared-session-");
    const firstEntry = join(root, "first-preset.mjs");
    const secondEntry = join(root, "second-preset.mjs");
    const firstActive: PresetTransformDiskCacheIdentity[] = [];
    const secondActive: PresetTransformDiskCacheIdentity[] = [];

    try {
      const history = createPresetTransformDiskCache(firstEntry, resolvePresetsUrl);
      if (!history) throw new Error("Expected history disk cache");
      for (let index = 0; index < 256; index++) {
        history.write({ filename: firstEntry, mode: `history-mode-${index}`, source: `history-source-${index}` }, { code: `history-${index}`, facts: validFacts });
      }

      const session = { protectedSlotsByDirectory: new Map<string, Set<number>>() };
      const first = createPresetTransformDiskCache(firstEntry, resolvePresetsUrl, session);
      const second = createPresetTransformDiskCache(secondEntry, resolvePresetsUrl, session);
      if (!first || !second) throw new Error("Expected shared-session disk caches");
      for (let index = 0; index < 48; index++) {
        const firstIdentity = { filename: firstEntry, mode: `active-mode-${index}`, source: `first-active-source-${index}` };
        const secondIdentity = { filename: secondEntry, mode: `active-mode-${index}`, source: `second-active-source-${index}` };
        firstActive.push(firstIdentity);
        secondActive.push(secondIdentity);
        if (!first.read(firstIdentity)) first.write(firstIdentity, { code: `first-active-${index}`, facts: validFacts });
        if (!second.read(secondIdentity)) second.write(secondIdentity, { code: `second-active-${index}`, facts: validFacts });
      }

      const firstWarm = createPresetTransformDiskCache(firstEntry, resolvePresetsUrl);
      const secondWarm = createPresetTransformDiskCache(secondEntry, resolvePresetsUrl);
      expect(firstActive.filter((identity) => firstWarm?.read(identity) === undefined).length).toEqual(0);
      expect(secondActive.filter((identity) => secondWarm?.read(identity) === undefined).length).toEqual(0);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("skips writes beyond one protected full-table batch instead of evicting it", () => {
    const { root } = prepareCacheRoot("teacss-disk-protected-capacity-");
    const entry = join(root, "preset.mjs");
    const active: PresetTransformDiskCacheIdentity[] = [];

    try {
      const history = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      if (!history) throw new Error("Expected history disk cache");
      for (let index = 0; index < 256; index++) {
        history.write({ filename: entry, mode: `history-mode-${index}`, source: `history-source-${index}` }, { code: `history-${index}`, facts: validFacts });
      }

      const session = { protectedSlotsByDirectory: new Map<string, Set<number>>() };
      const current = createPresetTransformDiskCache(entry, resolvePresetsUrl, session);
      if (!current) throw new Error("Expected current disk cache");
      for (let index = 0; index < 256; index++) {
        const identity = { filename: entry, mode: `active-mode-${index}`, source: `active-source-${index}` };
        active.push(identity);
        current.write(identity, { code: `active-${index}`, facts: validFacts });
      }
      const overflow = { filename: entry, mode: "overflow-mode", source: "overflow-source" };
      current.write(overflow, { code: "overflow", facts: validFacts });

      const warm = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      expect(active.filter((identity) => warm?.read(identity) === undefined).length).toEqual(0);
      expect(warm?.read(overflow)).toEqual(undefined);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("fills every slot before replacing one deterministic victim", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-full-");
    const entry = join(root, "preset.mjs");
    const identities: PresetTransformDiskCacheIdentity[] = [];

    try {
      const cache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      if (!cache) throw new Error("Expected disk cache");
      for (let index = 0; index < 256; index++) {
        const identity = { filename: entry, mode: `mode-${index}`, source: `source-${index}` };
        identities.push(identity);
        cache.write(identity, { code: `entry-${index}`, facts: validFacts });
      }

      expect(readdirSync(cacheDirectory).filter((file) => file.endsWith(".json")).length).toEqual(256);
      expect(identities.filter((identity) => cache.read(identity) === undefined).length).toEqual(0);

      const extra = { filename: entry, mode: "extra-mode", source: "extra-source" };
      // A fresh resolution session may replace an older slot. The cache
      // instance that authored the 256-entry active batch protects that batch
      // and intentionally refuses a 257th write.
      const replacementCache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      replacementCache?.write(extra, { code: "extra", facts: validFacts });
      const firstMissing = identities.filter((identity) => cache.read(identity) === undefined);
      expect(readdirSync(cacheDirectory).filter((file) => file.endsWith(".json")).length).toEqual(256);
      expect(replacementCache?.read(extra)?.code).toEqual("extra");
      expect(firstMissing.length).toEqual(1);

      replacementCache?.write(extra, { code: "updated-extra", facts: validFacts });
      expect(replacementCache?.read(extra)?.code).toEqual("updated-extra");
      expect(identities.filter((identity) => cache.read(identity) === undefined)).toEqual(firstMissing);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("concurrent writes to one slot leave one complete valid payload", async () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-concurrent-");
    const entry = join(root, "preset.mjs");
    const identity = { filename: entry, mode: "same-mode", source: "same-source" };
    const writer = (code: string) => `
      const { createPresetTransformDiskCache } = await import(${JSON.stringify(diskCacheUrl)});
      const cache = createPresetTransformDiskCache(${JSON.stringify(entry)}, ${JSON.stringify(resolvePresetsUrl)});
      cache?.write(${JSON.stringify(identity)}, { code: ${JSON.stringify(code)}, facts: ${JSON.stringify(validFacts)} });
    `;
    const reader = `
      const { createPresetTransformDiskCache } = await import(${JSON.stringify(diskCacheUrl)});
      const cache = createPresetTransformDiskCache(${JSON.stringify(entry)}, ${JSON.stringify(resolvePresetsUrl)});
      console.log(JSON.stringify(cache?.read(${JSON.stringify(identity)})?.code));
    `;

    try {
      const [first, second] = await Promise.all([runConcurrentNode(writer("first")), runConcurrentNode(writer("second"))]);
      const result = runNode(reader);

      expect(first.status).toEqual(0);
      expect(second.status).toEqual(0);
      expect(result.status).toEqual(0);
      expect(["first", "second"].includes(JSON.parse(result.stdout))).toEqual(true);
      expect(readdirSync(cacheDirectory).length).toEqual(1);
      expect(readdirSync(cacheDirectory)[0]?.startsWith(".")).toEqual(false);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("corrupt, oversized, disabled, and unwritable caches fall back", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-fallback-");
    const entry = join(root, "preset.mjs");
    const identity = { filename: entry, mode: "mode", source: "source" };
    const previousCacheEnv = process.env.TEACSS_PRESET_TRANSFORM_CACHE;

    try {
      process.env.TEACSS_PRESET_TRANSFORM_CACHE = "true";
      const cache = createPresetTransformDiskCache(entry, pathToFileURL(join(import.meta.dir, "resolvePresets.ts")).href);
      cache?.write(identity, { code: "valid", facts: validFacts });
      const file = join(cacheDirectory, readdirSync(cacheDirectory)[0] as string);
      writeFileSync(file, "{broken");
      expect(cache?.read(identity)).toEqual(undefined);

      cache?.write(identity, { code: "restored", facts: validFacts });
      writeFileSync(file, "x".repeat(512 * 1024 + 1));
      expect(cache?.read(identity)).toEqual(undefined);
      cache?.write(identity, { code: "restored-again", facts: validFacts });
      expect(cache?.read(identity)?.code).toEqual("restored-again");

      const oversizedIdentity = { filename: entry, mode: "oversized-mode", source: "oversized-source" };
      cache?.write(oversizedIdentity, {
        code: "oversized",
        facts: { ...validFacts, dependencies: new Array(33).fill("x".repeat(16 * 1024)) },
      });
      expect(cache?.read(oversizedIdentity)).toEqual(undefined);

      const disabled = runNode(`const { createPresetTransformDiskCache } = await import(${JSON.stringify(diskCacheUrl)}); console.log(JSON.stringify(createPresetTransformDiskCache(${JSON.stringify(entry)}, ${JSON.stringify(resolvePresetsUrl)}) === undefined));`, { TEACSS_PRESET_TRANSFORM_CACHE: "false" });
      expect(disabled.status).toEqual(0);
      expect(JSON.parse(disabled.stdout)).toEqual(true);

      rmSync(cacheDirectory, { force: true, recursive: true });
      mkdirSync(cacheDirectory, { mode: 0o500, recursive: true });
      chmodSync(cacheDirectory, 0o500);
      expect(createPresetTransformDiskCache(entry, resolvePresetsUrl)).toEqual(undefined);
      chmodSync(cacheDirectory, 0o700);
    } finally {
      try {
        chmodSync(cacheDirectory, 0o700);
      } catch {}
      if (previousCacheEnv === undefined) delete process.env.TEACSS_PRESET_TRANSFORM_CACHE;
      else process.env.TEACSS_PRESET_TRANSFORM_CACHE = previousCacheEnv;
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("rejects symlinked or group-writable cache path components", () => {
    if (process.platform === "win32") return;
    const { root } = prepareCacheRoot("teacss-disk-trust-");
    const entry = join(root, "preset.mjs");
    const external = mkdtempSync(join(tmpdir(), "teacss-disk-external-"));

    try {
      symlinkSync(external, join(root, "node_modules", ".cache"));
      expect(createPresetTransformDiskCache(entry, resolvePresetsUrl)).toEqual(undefined);
      expect(readdirSync(external)).toEqual([]);

      rmSync(join(root, "node_modules", ".cache"), { force: true });
      chmodSync(join(root, "node_modules"), 0o777);
      expect(createPresetTransformDiskCache(entry, resolvePresetsUrl)).toEqual(undefined);
    } finally {
      chmodSync(join(root, "node_modules"), 0o700);
      rmSync(external, { force: true, recursive: true });
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("reclaims a stale temporary slot during the same write", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-stale-");
    const entry = join(root, "preset.mjs");
    const identity = { filename: entry, mode: "mode", source: "source" };

    try {
      const cache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      cache?.write(identity, { code: "initial", facts: validFacts });
      const final = readdirSync(cacheDirectory).find((file) => file.endsWith(".json"));
      expect(typeof final).toEqual("string");
      rmSync(join(cacheDirectory, final as string));
      const temporary = join(cacheDirectory, `.${(final as string).slice(0, 2)}.tmp`);
      writeFileSync(temporary, "stale", { mode: 0o600 });
      const staleTime = Date.now() / 1000 - 120;
      utimesSync(temporary, staleTime, staleTime);

      cache?.write(identity, { code: "recovered", facts: validFacts });

      expect(cache?.read(identity)?.code).toEqual("recovered");
      expect(readdirSync(cacheDirectory).some((file) => file.startsWith("."))).toEqual(false);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  test("fixed slots keep final and temporary files within the hard capacity", () => {
    const { cacheDirectory, root } = prepareCacheRoot("teacss-disk-capacity-");
    const entry = join(root, "preset.mjs");
    const previousCacheEnv = process.env.TEACSS_PRESET_TRANSFORM_CACHE;

    try {
      process.env.TEACSS_PRESET_TRANSFORM_CACHE = "true";
      const cache = createPresetTransformDiskCache(entry, resolvePresetsUrl);
      for (let index = 0; index < 300; index++) {
        cache?.write({ filename: entry, mode: `mode-${index}`, source: `source-${index}` }, { code: `entry-${index}`, facts: validFacts });
      }
      const files = readdirSync(cacheDirectory);
      const bytes = files.reduce((total, file) => total + statSync(join(cacheDirectory, file)).size, 0);

      expect(files.length).toEqual(256);
      expect(files.some((file) => file.startsWith("."))).toEqual(false);
      expect(files.every((file) => statSync(join(cacheDirectory, file)).size <= 512 * 1024)).toEqual(true);
      expect(bytes <= 256 * 512 * 1024).toEqual(true);
    } finally {
      if (previousCacheEnv === undefined) delete process.env.TEACSS_PRESET_TRANSFORM_CACHE;
      else process.env.TEACSS_PRESET_TRANSFORM_CACHE = previousCacheEnv;
      rmSync(root, { force: true, recursive: true });
    }
  });
});
