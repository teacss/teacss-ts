import { describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { addPresetSourcesToError, getPresetSourcesFromError, resolvePresetGraph, resolvePresets } from "./resolvePresets";

const here = import.meta.dir;
const moduleUrl = pathToFileURL(join(here, "resolvePresets.ts")).href;

interface NodeChildResult {
  status: number | null;
  stderr: string;
  stdout: string;
}

function runNodeChild(args: string[], extraEnv: Record<string, string> = {}): Promise<NodeChildResult> {
  return new Promise((resolve) => {
    const child = spawn("node", args, { env: { ...process.env, ...extraEnv }, stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    let stdout = "";
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.on("close", (status) => resolve({ status, stderr, stdout: stdout.trim() }));
  });
}

function runEvalChild(script: string, extraEnv: Record<string, string> = {}): Promise<NodeChildResult> {
  return runNodeChild(["--experimental-strip-types", "--input-type=module", "--eval", script], extraEnv);
}

// The scenarios below need a real node child process (native module cache,
// require() tracking, custom loaders). Each is an independent chain with its
// own fixture directory, started eagerly at module load so the children run
// in parallel with each other and with the in-process tests instead of
// serializing one blocking spawn per test.

const bareNoJitiChain = (async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-preset-bare-no-jiti-"));
  const loaderFile = join(directory, "block-jiti-loader.mjs");

  try {
    writeFileSync(loaderFile, 'export async function resolve(specifier, context, nextResolve) {\n  if (specifier === "jiti") throw new Error("runtime Jiti import blocked");\n  return nextResolve(specifier, context);\n}\n');
    const script = `
      import { resolvePresets } from ${JSON.stringify(moduleUrl)};
      const [preset] = await resolvePresets(["@teacss/preset-standard"], ${JSON.stringify(here)});
      if (preset.name !== "@teacss/preset-standard") process.exit(1);
    `;
    return await runNodeChild(["--experimental-strip-types", "--experimental-loader", pathToFileURL(loaderFile).href, "--input-type=module", "--eval", script]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
})();

const transformModeChain = (async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-preset-transform-mode-"));
  const dependencyFile = join(directory, "dependency.mjs");
  const presetFile = join(directory, "preset.mjs");

  try {
    mkdirSync(join(directory, "node_modules"));
    writeFileSync(dependencyFile, 'export const name = "shared-transform";\n');
    writeFileSync(presetFile, 'import { name } from "./dependency.mjs";\nexport default { name };\n');
    const script = `
      import { readdirSync } from "node:fs";
      import { join } from "node:path";
      import { resolvePresets } from ${JSON.stringify(moduleUrl)};
      const [preset] = await resolvePresets([${JSON.stringify(presetFile)}], ${JSON.stringify(directory)});
      const cacheDirectory = join(${JSON.stringify(directory)}, "node_modules/.cache/teacss/preset-transform");
      const cacheEntries = readdirSync(cacheDirectory).filter((file) => file.endsWith(".json")).length;
      console.log(JSON.stringify({ cacheEntries, name: preset.name }));
    `;
    return await runEvalChild(script, { TEACSS_PRESET_TRANSFORM_CACHE: "true" });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
})();

const entryTlaChain = (async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-preset-tla-"));
  const presetFile = join(directory, "preset.mjs");

  try {
    writeFileSync(presetFile, 'const name = await Promise.resolve("top-level-await");\nexport default { name };\n');
    const script = `
      import { resolvePresets } from ${JSON.stringify(moduleUrl)};
      const [preset] = await resolvePresets([${JSON.stringify(presetFile)}], ${JSON.stringify(directory)});
      if (preset.name !== "top-level-await") process.exit(1);
    `;
    return await runEvalChild(script);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
})();

const entryReloadChain = (async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-preset-reload-"));
  const presetFile = join(directory, "preset.mjs");
  const fixedTime = 1_700_000_000;

  try {
    writeFileSync(presetFile, 'export default () => ({ name: "first" });\n');
    utimesSync(presetFile, fixedTime, fixedTime);
    const script = `
      import { utimesSync, writeFileSync } from "node:fs";
      import { resolvePresets } from ${JSON.stringify(moduleUrl)};
      const presetFile = ${JSON.stringify(presetFile)};
      const directory = ${JSON.stringify(directory)};
      const [first] = await resolvePresets([presetFile], directory);
      writeFileSync(presetFile, 'export default () => ({ name: "second" });\\n');
      utimesSync(presetFile, ${fixedTime}, ${fixedTime});
      const [second] = await resolvePresets([presetFile], directory);
      if (first.name !== "first" || second.name !== "second") process.exit(1);
    `;
    return await runEvalChild(script);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
})();

const esmDependencyReloadChain = (async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-preset-dependency-reload-"));
  const dependencyFile = join(directory, "dependency.mjs");
  const presetFile = join(directory, "preset.mjs");

  try {
    writeFileSync(dependencyFile, 'export const name = "first";\n');
    writeFileSync(presetFile, 'import { name } from "./dependency.mjs";\nexport default { name };\n');
    const script = `
      import { writeFileSync } from "node:fs";
      import { resolvePresets } from ${JSON.stringify(moduleUrl)};
      const dependencyFile = ${JSON.stringify(dependencyFile)};
      const presetFile = ${JSON.stringify(presetFile)};
      const directory = ${JSON.stringify(directory)};
      const [first] = await resolvePresets([presetFile], directory);
      writeFileSync(dependencyFile, 'export const name = "second";\\n');
      const [second] = await resolvePresets([presetFile], directory);
      if (first.name !== "first" || second.name !== "second") process.exit(1);
    `;
    return await runEvalChild(script);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
})();

const cjsDependencyReloadChain = (async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-preset-cjs-reload-"));
  const dependencyFile = join(directory, "dependency.cjs");
  const presetFile = join(directory, "preset.cjs");

  try {
    writeFileSync(dependencyFile, 'module.exports = { name: "first" };\n');
    writeFileSync(presetFile, 'const dependency = require("./dependency.cjs");\nmodule.exports = { name: dependency.name };\n');
    const script = `
      import { writeFileSync } from "node:fs";
      import { resolvePresets } from ${JSON.stringify(moduleUrl)};
      const dependencyFile = ${JSON.stringify(dependencyFile)};
      const presetFile = ${JSON.stringify(presetFile)};
      const directory = ${JSON.stringify(directory)};
      const [first] = await resolvePresets([presetFile], directory);
      writeFileSync(dependencyFile, 'module.exports = { name: "second" };\\n');
      const [second] = await resolvePresets([presetFile], directory);
      if (first.name !== "first" || second.name !== "second") process.exit(1);
    `;
    return await runEvalChild(script);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
})();

const nativeDependencyReloadChain = (async () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-preset-native-dependency-reload-"));
  const commonjsFile = join(directory, "dependency.cjs");
  const jsonFile = join(directory, "dependency.json");
  const presetFile = join(directory, "preset.mjs");

  try {
    writeFileSync(commonjsFile, 'module.exports = { name: "stale" };\n');
    writeFileSync(jsonFile, '{ "suffix": "zero" }\n');
    writeFileSync(presetFile, 'import dependency from "./dependency.cjs";\nimport data from "./dependency.json";\nexport default { name: dependency.name + ":" + data.suffix };\n');
    const script = `
      import { realpathSync, writeFileSync } from "node:fs";
      import { createRequire } from "node:module";
      import { resolvePresetGraph } from ${JSON.stringify(moduleUrl)};
      const commonjsFile = ${JSON.stringify(commonjsFile)};
      const jsonFile = ${JSON.stringify(jsonFile)};
      const presetFile = ${JSON.stringify(presetFile)};
      const directory = ${JSON.stringify(directory)};
      const require = createRequire(presetFile);
      require(commonjsFile);
      require(jsonFile);
      writeFileSync(commonjsFile, 'module.exports = { name: "first" };\\n');
      writeFileSync(jsonFile, '{ "suffix": "one" }\\n');
      const first = await resolvePresetGraph([presetFile], directory);
      writeFileSync(commonjsFile, 'module.exports = { name: "second" };\\n');
      writeFileSync(jsonFile, '{ "suffix": "two" }\\n');
      const second = await resolvePresetGraph([presetFile], directory);
      const tracked = first.sources.includes(realpathSync(commonjsFile)) && first.sources.includes(realpathSync(jsonFile));
      if (!tracked || first.presets[0].name !== "first:one" || second.presets[0].name !== "second:two") process.exit(1);
    `;
    return await runEvalChild(script);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
})();

// Mark early rejections as handled; the awaiting tests still observe them.
for (const chain of [bareNoJitiChain, transformModeChain, entryTlaChain, entryReloadChain, esmDependencyReloadChain, cjsDependencyReloadChain, nativeDependencyReloadChain]) chain.catch(() => {});

function observePrepareStackTraceWrites() {
  const descriptor = Object.getOwnPropertyDescriptor(Error, "prepareStackTrace");
  let prepareStackTrace = Error.prepareStackTrace;
  let writes = 0;
  Object.defineProperty(Error, "prepareStackTrace", {
    configurable: true,
    get: () => prepareStackTrace,
    set(next) {
      writes++;
      prepareStackTrace = next;
    },
  });
  return {
    get count() {
      return writes;
    },
    restore() {
      if (descriptor) Object.defineProperty(Error, "prepareStackTrace", descriptor);
      else Reflect.deleteProperty(Error, "prepareStackTrace");
    },
  };
}

describe("resolvePresets", () => {
  test("returns isolated config source candidate snapshots", () => {
    const error = new Error("invalid preset graph");
    addPresetSourcesToError(error, ["/preset.ts", "/missing.ts"]);

    const sources = getPresetSourcesFromError(error);
    sources.pop();

    expect(getPresetSourcesFromError(error)).toEqual(["/preset.ts", "/missing.ts"]);
  });

  test("object default export → used as-is", async () => {
    const [p] = await resolvePresets(["./__fixtures__/preset-object.ts"], here);
    expect(p.name).toBe("fixture-object");
  });

  test("factory default export → called with no args", async () => {
    const [p] = await resolvePresets(["./__fixtures__/preset-factory.ts"], here);
    expect(p.name).toBe("fixture-factory");
  });

  test("multiple specifiers, in source order", async () => {
    const ps = await resolvePresets(["./__fixtures__/preset-object.ts", "./__fixtures__/preset-factory.ts"], here);
    expect(ps.map((p) => p.name)).toEqual(["fixture-object", "fixture-factory"]);
  });

  test("empty specifiers → empty (implicit default is the caller's job)", async () => {
    expect(await resolvePresets([], here)).toEqual([]);
  });

  test("resolves bare package presets without importing Jiti", async () => {
    expect((await bareNoJitiChain).status).toEqual(0);
  });

  test("resolves standard through the all-in-one package dependency", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-standard-facade-"));
    const facadeDirectory = join(directory, "node_modules/teacss");
    const presetDirectory = join(facadeDirectory, "node_modules/@teacss/preset-standard");

    try {
      mkdirSync(presetDirectory, { recursive: true });
      writeFileSync(join(facadeDirectory, "package.json"), JSON.stringify({ name: "teacss", exports: { "./package.json": "./package.json" } }));
      writeFileSync(join(presetDirectory, "package.json"), JSON.stringify({ name: "@teacss/preset-standard", type: "module", exports: "./index.mjs" }));
      writeFileSync(join(presetDirectory, "index.mjs"), 'export default { name: "nested-standard" };\n');

      const [preset] = await resolvePresets(["standard"], directory);

      expect(preset.name).toEqual("nested-standard");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("resolves icons through the all-in-one package dependency", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-icons-facade-"));
    const facadeDirectory = join(directory, "node_modules/teacss");
    const presetDirectory = join(facadeDirectory, "node_modules/@teacss/preset-icons");

    try {
      mkdirSync(presetDirectory, { recursive: true });
      writeFileSync(join(facadeDirectory, "package.json"), JSON.stringify({ name: "teacss", exports: { "./package.json": "./package.json" } }));
      writeFileSync(join(presetDirectory, "package.json"), JSON.stringify({ name: "@teacss/preset-icons", type: "module", exports: "./index.mjs" }));
      writeFileSync(join(presetDirectory, "index.mjs"), 'export default { name: "nested-icons" };\n');

      const [preset] = await resolvePresets(["icons"], directory);

      expect(preset.name).toEqual("nested-icons");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("resolves articles through its package and the all-in-one package dependency", async () => {
    const [direct] = await resolvePresets(["@teacss/preset-articles"], here);
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-articles-facade-"));
    const facadeDirectory = join(directory, "node_modules/teacss");
    const presetDirectory = join(facadeDirectory, "node_modules/@teacss/preset-articles");

    try {
      mkdirSync(presetDirectory, { recursive: true });
      writeFileSync(join(facadeDirectory, "package.json"), JSON.stringify({ name: "teacss", exports: { "./package.json": "./package.json" } }));
      writeFileSync(join(presetDirectory, "package.json"), JSON.stringify({ name: "@teacss/preset-articles", type: "module", exports: "./index.mjs" }));
      writeFileSync(join(presetDirectory, "index.mjs"), 'export default { name: "nested-articles" };\n');

      const [facade] = await resolvePresets(["articles"], directory);

      expect(direct.name).toEqual("@teacss/preset-articles");
      expect(facade.name).toEqual("nested-articles");
      expect(resolvePresets(["article"], directory)).rejects.toThrow();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("resolves shortcuts through its package and the all-in-one package dependency", async () => {
    const [direct] = await resolvePresets(["@teacss/preset-shortcuts"], here);
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-shortcuts-facade-"));
    const facadeDirectory = join(directory, "node_modules/teacss");
    const presetDirectory = join(facadeDirectory, "node_modules/@teacss/preset-shortcuts");

    try {
      mkdirSync(presetDirectory, { recursive: true });
      writeFileSync(join(facadeDirectory, "package.json"), JSON.stringify({ name: "teacss", exports: { "./package.json": "./package.json" } }));
      writeFileSync(join(presetDirectory, "package.json"), JSON.stringify({ name: "@teacss/preset-shortcuts", type: "module", exports: "./index.mjs" }));
      writeFileSync(join(presetDirectory, "index.mjs"), 'export default { name: "nested-shortcuts" };\n');

      const [facade] = await resolvePresets(["shortcuts"], directory);

      expect(direct.name).toEqual("@teacss/preset-shortcuts");
      expect(facade.name).toEqual("nested-shortcuts");
      expect(resolvePresets(["shortcut"], directory)).rejects.toThrow();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("reuses equivalent graph-analysis transforms during evaluation", async () => {
    const result = await transformModeChain;

    expect(result.status).toEqual(0);
    expect(JSON.parse(result.stdout)).toEqual({ cacheEntries: 2, name: "shared-transform" });
  });

  test("missing default export → throws a clear error", async () => {
    expect(resolvePresets(["./__fixtures__/no-such-preset.ts"], here)).rejects.toThrow();
  });

  test("supports top-level await in a local preset entry", async () => {
    expect((await entryTlaChain).status).toEqual(0);
  });

  test("reexecutes an unchanged local preset when its transform is reusable", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-reexecute-"));
    const presetFile = join(directory, "preset.mjs");
    const counter = "__teacssPresetExecutionCount";
    const prepareStackTraceWrites = observePrepareStackTraceWrites();

    try {
      writeFileSync(presetFile, `globalThis.${counter} = (globalThis.${counter} ?? 0) + 1;\nexport default { name: String(globalThis.${counter}) };\n`);

      const [first] = await resolvePresets([presetFile], directory);
      const writesAfterFirstLoad = prepareStackTraceWrites.count;
      const [second] = await resolvePresets([presetFile], directory);

      expect(first?.name).toEqual("1");
      expect(second?.name).toEqual("2");
      expect(prepareStackTraceWrites.count).toEqual(writesAfterFirstLoad);
    } finally {
      delete (globalThis as any)[counter];
      prepareStackTraceWrites.restore();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("revalidates a cached top-level await module when it becomes a dependency", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-cached-tla-role-"));
    const dependencyFile = join(directory, "dependency.mjs");
    const presetFile = join(directory, "preset.mjs");
    const prepareStackTraceWrites = observePrepareStackTraceWrites();

    try {
      writeFileSync(dependencyFile, 'export const name = await Promise.resolve("cached-tla");\nexport default { name };\n');
      writeFileSync(presetFile, 'import { name } from "./dependency.mjs";\nexport default { name };\n');
      const [entry] = await resolvePresets([dependencyFile], directory);
      const writesAfterEntry = prepareStackTraceWrites.count;
      let message: string | undefined;

      try {
        await resolvePresets([presetFile], directory);
      } catch (error) {
        message = error instanceof Error ? error.message : String(error);
      }

      expect(entry?.name).toEqual("cached-tla");
      expect(prepareStackTraceWrites.count).toEqual(writesAfterEntry + 1);
      expect(message?.includes("Top-level await is only supported in the local preset entry module")).toEqual(true);
    } finally {
      prepareStackTraceWrites.restore();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("reloads a preset entry when its timestamp is preserved", async () => {
    expect((await entryReloadChain).status).toEqual(0);
  });

  test("reloads a preset when a transitive ESM dependency changes", async () => {
    expect((await esmDependencyReloadChain).status).toEqual(0);
  });

  test("reloads a top-level literal CommonJS dependency", async () => {
    expect((await cjsDependencyReloadChain).status).toEqual(0);
  });

  test("tracks and reloads transitive CommonJS and JSON dependencies in Node", async () => {
    expect((await nativeDependencyReloadChain).status).toEqual(0);
  });

  test("rejects dynamic imports instead of returning a stale untracked graph", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-dynamic-import-"));
    const dependencyFile = join(directory, "dependency.mjs");
    const presetFile = join(directory, "preset.mjs");

    try {
      writeFileSync(dependencyFile, 'export const name = "dynamic";\n');
      writeFileSync(presetFile, 'const { name } = await import("./dependency.mjs");\nexport default { name };\n');
      let message: string | undefined;

      try {
        await resolvePresets([presetFile], directory);
      } catch (error) {
        message = error instanceof Error ? error.message : String(error);
      }
      expect(message?.includes("Dynamic imports are not supported in local preset modules")).toEqual(true);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("rejects top-level await in transitive local preset modules with a stable error", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-transitive-tla-"));
    const dependencyFile = join(directory, "dependency.mjs");
    const presetFile = join(directory, "preset.mjs");

    try {
      writeFileSync(dependencyFile, 'export const name = await Promise.resolve("transitive");\n');
      writeFileSync(presetFile, 'import { name } from "./dependency.mjs";\nexport default { name };\n');
      let message: string | undefined;

      try {
        await resolvePresets([presetFile], directory);
      } catch (error) {
        message = error instanceof Error ? error.message : String(error);
      }
      expect(message?.includes("Top-level await is only supported in the local preset entry module")).toEqual(true);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("rejects literal require inside a preset factory", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-factory-require-"));
    const dependencyFile = join(directory, "dependency.cjs");
    const presetFile = join(directory, "preset.cjs");

    try {
      writeFileSync(dependencyFile, 'module.exports = { name: "nested" };\n');
      writeFileSync(presetFile, 'module.exports = () => ({ name: require("./dependency.cjs").name });\n');
      let message: string | undefined;

      try {
        await resolvePresets([presetFile], directory);
      } catch (error) {
        message = error instanceof Error ? error.message : String(error);
      }
      expect(message?.includes("CommonJS require() is only supported at module top level")).toEqual(true);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("rejects top-level require combined with entry top-level await", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-tla-require-"));
    const dependencyFile = join(directory, "dependency.cjs");
    const presetFile = join(directory, "preset.mjs");

    try {
      writeFileSync(dependencyFile, 'module.exports = { name: "mixed" };\n');
      writeFileSync(presetFile, 'const dependency = require("./dependency.cjs");\nawait Promise.resolve();\nexport default { name: dependency.name };\n');
      let message: string | undefined;

      try {
        await resolvePresets([presetFile], directory);
      } catch (error) {
        message = error instanceof Error ? error.message : String(error);
      }
      expect(message?.includes("CommonJS require() cannot be combined with top-level await")).toEqual(true);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("rejects non-literal CommonJS require specifiers", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-variable-require-"));
    const dependencyFile = join(directory, "dependency.cjs");
    const presetFile = join(directory, "preset.cjs");

    try {
      writeFileSync(dependencyFile, 'module.exports = { name: "variable" };\n');
      writeFileSync(presetFile, 'const dependencyPath = "./dependency.cjs";\nmodule.exports = { name: require(dependencyPath).name };\n');
      let message: string | undefined;

      try {
        await resolvePresets([presetFile], directory);
      } catch (error) {
        message = error instanceof Error ? error.message : String(error);
      }
      expect(message?.includes("CommonJS require() specifiers must be string literals")).toEqual(true);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("does not confuse comments, strings, or nested async functions with unsupported module syntax", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-policy-parser-"));
    const dependencyFile = join(directory, "dependency.mjs");
    const presetFile = join(directory, "preset.mjs");

    try {
      writeFileSync(dependencyFile, '// import("./ignored.mjs")\nconst text = "import(\\"./ignored.mjs\\")";\nexport async function getName() { return await Promise.resolve(text.length > 0 ? "nested" : "unused"); }\n');
      writeFileSync(presetFile, 'import { getName } from "./dependency.mjs";\nexport default async () => ({ name: await getName() });\n');

      const result = await resolvePresets([presetFile], directory);

      expect(result[0]?.name).toEqual("nested");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("isolates native dependency snapshots across overlapping local preset loads", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-native-concurrency-"));
    const dependencyFile = join(directory, "dependency.cjs");
    const slowPresetFile = join(directory, "slow.mjs");
    const fastPresetFile = join(directory, "fast.mjs");
    let markStarted!: () => void;
    let releaseSlow!: () => void;
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    const slowRelease = new Promise<void>((resolve) => {
      releaseSlow = resolve;
    });
    (globalThis as any).__teacssPresetNativeStarted = markStarted;
    (globalThis as any).__teacssPresetNativeRelease = slowRelease;

    try {
      writeFileSync(dependencyFile, 'module.exports = { name: "first" };\n');
      writeFileSync(slowPresetFile, 'import dependency from "./dependency.cjs";\nglobalThis.__teacssPresetNativeStarted();\nawait globalThis.__teacssPresetNativeRelease;\nexport default { name: dependency.name };\n');
      writeFileSync(fastPresetFile, 'import dependency from "./dependency.cjs";\nexport default { name: dependency.name };\n');
      const slowRequest = resolvePresets([slowPresetFile], directory);
      await started;

      writeFileSync(dependencyFile, 'module.exports = { name: "second" };\n');
      const [fast] = await resolvePresets([fastPresetFile], directory);
      releaseSlow();
      const [slow] = await slowRequest;

      expect(slow?.name).toEqual("first");
      expect(fast?.name).toEqual("second");
    } finally {
      releaseSlow();
      delete (globalThis as any).__teacssPresetNativeStarted;
      delete (globalThis as any).__teacssPresetNativeRelease;
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("bounds graphs without a package.json to the preset entry directory", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-no-package-"));
    const presetDirectory = join(directory, "preset");
    const presetFile = join(presetDirectory, "preset.mjs");
    const dependencyFile = join(presetDirectory, "dependency.mjs");
    const outsideFile = join(directory, "outside.mjs");

    try {
      mkdirSync(presetDirectory);
      writeFileSync(dependencyFile, 'export const name = "inside";\n');
      writeFileSync(outsideFile, 'export const suffix = "outside";\n');
      writeFileSync(presetFile, 'import { name } from "./dependency.mjs";\nimport { suffix } from "../outside.mjs";\nexport default { name: name + ":" + suffix };\n');

      const result = await resolvePresetGraph([presetFile], directory);

      expect(result.presets[0]?.name).toEqual("inside:outside");
      expect(result.sources).toEqual([realpathSync(presetFile), realpathSync(dependencyFile)]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  test("canonicalizes package-local symlinks without tracking symlinks outside the package", async () => {
    if (process.platform === "win32") return;

    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-symlink-boundary-"));
    const outsideDirectory = mkdtempSync(join(tmpdir(), "teacss-preset-symlink-outside-"));
    const presetFile = join(directory, "preset.mjs");
    const insideFile = join(directory, "inside.mjs");
    const outsideFile = join(outsideDirectory, "outside.mjs");
    const insideLink = join(directory, "inside-link.mjs");
    const outsideLink = join(directory, "outside-link.mjs");

    try {
      writeFileSync(join(directory, "package.json"), `{ "type": "module" }\n`);
      writeFileSync(insideFile, `export const inside = "inside";\n`);
      writeFileSync(outsideFile, `export const outside = "outside";\n`);
      symlinkSync(insideFile, insideLink);
      symlinkSync(outsideFile, outsideLink);
      writeFileSync(presetFile, `import { inside } from "./inside-link.mjs";\nimport { outside } from "./outside-link.mjs";\nexport default { name: inside + ":" + outside };\n`);

      const result = await resolvePresetGraph([presetFile], directory);

      expect(result.presets[0]?.name).toEqual("inside:outside");
      expect(result.sources).toEqual([realpathSync(presetFile), realpathSync(insideFile)]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
      rmSync(outsideDirectory, { recursive: true, force: true });
    }
  });

  test("restores Error.prepareStackTrace after successful and failed local preset evaluation", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-stack-trace-"));
    const presetFile = join(directory, "preset.mjs");
    const original = Error.prepareStackTrace;
    const originalStackTraceLimit = Error.stackTraceLimit;
    const sentinel = () => "sentinel";
    Error.prepareStackTrace = sentinel;
    Error.stackTraceLimit = 37;

    try {
      writeFileSync(presetFile, 'export default { name: "valid" };\n');
      await resolvePresets([presetFile], directory);
      expect(Error.prepareStackTrace).toEqual(sentinel);
      expect(Error.stackTraceLimit).toEqual(37);

      writeFileSync(presetFile, 'export { name } from "./missing.mjs";\n');
      let rejected = false;
      try {
        await resolvePresets([presetFile], directory);
      } catch {
        rejected = true;
      }
      expect(rejected).toEqual(true);
      expect(Error.prepareStackTrace).toEqual(sentinel);
      expect(Error.stackTraceLimit).toEqual(37);
    } finally {
      Error.prepareStackTrace = original;
      Error.stackTraceLimit = originalStackTraceLimit;
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
