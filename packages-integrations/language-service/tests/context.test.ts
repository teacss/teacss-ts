import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { consola } from "consola";
import { ContextManager } from "../src/index";

function noop() {}

const logger = { log: noop, warn: noop };
const warn = consola.warn;
const warnRaw = consola.warn.raw;

const tempDirs: string[] = [];
const configWarnings: string[] = [];
let restoreWarning = noop;

beforeEach(() => {
  configWarnings.length = 0;
  const reportWarning = spyOn(consola, "warn").mockImplementation(
    Object.assign(
      (...arguments_: unknown[]) => {
        const output = String(arguments_[0]);
        if (output.includes("[@teacss/config]") && output.includes("declares no @presets")) {
          configWarnings.push(output);
          return;
        }
        Reflect.apply(warn, consola, arguments_);
      },
      {
        raw: (...arguments_: unknown[]) => Reflect.apply(warnRaw, consola, arguments_),
      },
    ),
  );
  restoreWarning = () => reportWarning.mockRestore();
});

afterEach(async () => {
  restoreWarning();
  restoreWarning = noop;
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function createTempWorkspace() {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "teacss-language-server-"));
  tempDirs.push(tempDir);
  return tempDir;
}

async function writeSourceFile(filePath: string, sourceCode = '<div className="text-red-500" />\n') {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, sourceCode);
  return sourceCode;
}

it("uses the workspace root context when the conventional entry is in src", async () => {
  const workspaceRoot = await createTempWorkspace();
  const sourceFile = path.join(workspaceRoot, "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await mkdir(path.join(workspaceRoot, "src"), { recursive: true });
  await writeFile(path.join(workspaceRoot, "src", "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;

  const context = await manager.resolveClosestContext(sourceCode, sourceFile);

  expect(context?.root).toEqual(workspaceRoot);
});

it("uses the workspace root context when package.json points to a nested entry", async () => {
  const workspaceRoot = await createTempWorkspace();
  const sourceFile = path.join(workspaceRoot, "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await mkdir(path.join(workspaceRoot, "styles"), { recursive: true });
  await writeFile(path.join(workspaceRoot, "package.json"), JSON.stringify({ teacss: { entry: "styles/teacss.css" } }));
  await writeFile(path.join(workspaceRoot, "styles", "teacss.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;

  const context = await manager.resolveClosestContext(sourceCode, sourceFile);

  expect(context?.root).toEqual(workspaceRoot);
});

it("loads configured roots outside the default workspace root", async () => {
  const tempDir = await createTempWorkspace();

  const workspaceRoot = path.join(tempDir, "workspace-a");
  const configuredRoot = path.join(tempDir, "workspace-b");
  const sourceFile = path.join(configuredRoot, "src", "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await mkdir(workspaceRoot, { recursive: true });
  await writeFile(path.join(configuredRoot, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;

  await expect(manager.resolveClosestContext(sourceCode, sourceFile)).resolves.toBeUndefined();

  await manager.setRoots([configuredRoot]);

  await expect(manager.resolveClosestContext(sourceCode, sourceFile)).resolves.toBeTruthy();
  expect(manager.isTarget(sourceFile)).toBe(true);
});

it("discovers nested config within a configured root set after initialization", async () => {
  const tempDir = await createTempWorkspace();

  const workspaceRoot = path.join(tempDir, "workspace-a");
  const configuredRoot = path.join(tempDir, "workspace-b");
  // Config is nested inside configuredRoot, not at the root itself
  const configDir = path.join(configuredRoot, "packages", "app");
  const sourceFile = path.join(configDir, "src", "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await mkdir(workspaceRoot, { recursive: true });
  await writeFile(path.join(configDir, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;

  await manager.setRoots([configuredRoot]);

  await expect(manager.resolveClosestContext(sourceCode, sourceFile)).resolves.toBeTruthy();
});

it("prefers a nested CSS entry over an already loaded parent context", async () => {
  const workspaceRoot = await createTempWorkspace();
  const nestedRoot = path.join(workspaceRoot, "packages", "app");
  const sourceFile = path.join(nestedRoot, "src", "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await writeFile(path.join(workspaceRoot, "index.css"), "@teacss;\n");
  await writeFile(path.join(nestedRoot, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;

  const context = await manager.resolveClosestContext(sourceCode, sourceFile);

  expect(context?.root).toEqual(nestedRoot);
});

it("switches to a nested CSS entry created after resolving a parent context", async () => {
  const workspaceRoot = await createTempWorkspace();
  const nestedRoot = path.join(workspaceRoot, "packages", "app");
  const sourceFile = path.join(nestedRoot, "src", "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await writeFile(path.join(workspaceRoot, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;

  const parentContext = await manager.resolveClosestContext(sourceCode, sourceFile);
  expect(parentContext?.root).toEqual(workspaceRoot);

  await writeFile(path.join(nestedRoot, "index.css"), "@teacss;\n");
  manager.releaseDocument(sourceFile);

  const nestedContext = await manager.resolveClosestContext(sourceCode, sourceFile);
  expect(nestedContext?.root).toEqual(nestedRoot);
});

it("keeps unrelated config discovery paths when releasing a document", async () => {
  const workspaceRoot = await createTempWorkspace();
  const firstFile = path.join(workspaceRoot, "packages", "first", "src", "App.tsx");
  const secondFile = path.join(workspaceRoot, "packages", "second", "src", "App.tsx");
  const firstCode = await writeSourceFile(firstFile);
  const secondCode = await writeSourceFile(secondFile);

  await writeFile(path.join(workspaceRoot, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;
  await manager.resolveClosestContext(firstCode, firstFile);
  await manager.resolveClosestContext(secondCode, secondFile);
  const discoveryCache = (manager as unknown as { configExistsCache: Map<string, string | false> }).configExistsCache;

  expect(discoveryCache.has(path.dirname(firstFile))).toEqual(true);
  expect(discoveryCache.has(path.dirname(secondFile))).toEqual(true);

  manager.releaseDocument(firstFile);

  expect(discoveryCache.has(path.dirname(firstFile))).toEqual(false);
  expect(discoveryCache.has(path.dirname(secondFile))).toEqual(true);
});

it("searches past a framework marker without a CSS entry", async () => {
  const workspaceRoot = await createTempWorkspace();
  const nestedRoot = path.join(workspaceRoot, "packages", "app");
  const sourceFile = path.join(nestedRoot, "src", "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await writeFile(path.join(workspaceRoot, "index.css"), "@teacss;\n");
  await writeFile(path.join(nestedRoot, "vite.config.ts"), "export default {};\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;
  await manager.unloadContext(workspaceRoot);

  const context = await manager.resolveClosestContext(sourceCode, sourceFile);

  expect(context?.root).toEqual(workspaceRoot);
});

it("does not rediscover configuration under a root removed by setRoots", async () => {
  const tempDir = await createTempWorkspace();

  const initialRoot = path.join(tempDir, "workspace-a");
  const configuredRoot = path.join(tempDir, "workspace-b");
  const initialSourceFile = path.join(initialRoot, "src", "App.tsx");
  const sourceCode = await writeSourceFile(initialSourceFile);

  await writeFile(path.join(initialRoot, "index.css"), "@teacss;\n");
  await mkdir(configuredRoot, { recursive: true });
  await writeFile(path.join(configuredRoot, "index.css"), "@teacss;\n");

  const manager = new ContextManager(initialRoot, logger);
  await manager.ready;
  await manager.setRoots([configuredRoot]);

  await expect(manager.resolveClosestContext(sourceCode, initialSourceFile)).resolves.toBeUndefined();
});

it("discovers nested config inside a secondary workspace folder by default", async () => {
  const tempDir = await createTempWorkspace();

  const workspaceA = path.join(tempDir, "workspace-a");
  const workspaceB = path.join(tempDir, "workspace-b");
  const configDir = path.join(workspaceB, "packages", "app");
  const sourceFile = path.join(configDir, "src", "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);

  await mkdir(workspaceA, { recursive: true });
  await writeFile(path.join(configDir, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspaceA, logger, [workspaceA, workspaceB]);
  await manager.ready;

  await expect(manager.resolveClosestContext(sourceCode, sourceFile)).resolves.toBeTruthy();
});

it("keeps config sources synchronized across multiple roots and unloads", async () => {
  const tempDir = await createTempWorkspace();
  const workspaceA = path.join(tempDir, "workspace-a");
  const workspaceB = path.join(tempDir, "workspace-b");
  const entryA = path.join(workspaceA, "index.css");
  const entryB = path.join(workspaceB, "index.css");

  await mkdir(workspaceA, { recursive: true });
  await mkdir(workspaceB, { recursive: true });
  await writeFile(entryA, "@teacss;\n");
  await writeFile(entryB, "@teacss;\n");

  const manager = new ContextManager(workspaceA, logger, [workspaceA, workspaceB]);
  await manager.ready;

  expect([...manager.configSources].sort()).toEqual([entryA, entryB].sort());
  await manager.setRoots([workspaceB]);
  expect(manager.configSources).toEqual([entryB]);
});

it("keeps failed config sources so a missing local preset can trigger recovery", async () => {
  const workspaceRoot = await createTempWorkspace();
  const entry = path.join(workspaceRoot, "index.css");
  const missingPreset = path.join(workspaceRoot, "missing.mjs");
  await writeFile(entry, '@presets "./missing.mjs";\n@teacss;\n');

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;

  expect(manager.contexts).toEqual([]);
  expect([...manager.configSources].sort()).toEqual([entry, missingPreset].sort());

  await writeFile(missingPreset, 'export default { name: "recovered", rules: [] };\n');
  await manager.reload();

  expect(manager.contexts.length).toEqual(1);
  expect(manager.configSources.map((file) => path.basename(file)).sort()).toEqual(["index.css", "missing.mjs"]);
});

it("unloads every context when the workspace root list becomes empty", async () => {
  const workspaceRoot = await createTempWorkspace();
  const entry = path.join(workspaceRoot, "index.css");
  const sourceFile = path.join(workspaceRoot, "src", "App.tsx");
  const sourceCode = await writeSourceFile(sourceFile);
  await writeFile(entry, "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.ready;
  await manager.setRoots([]);

  expect(manager.contextsMap.size).toEqual(0);
  expect(manager.configSources).toEqual([]);
  await expect(manager.resolveClosestContext(sourceCode, sourceFile)).resolves.toEqual(undefined);
});

it("does not attach the initial root when roots are cleared during initialization", async () => {
  const workspaceRoot = await createTempWorkspace();
  const entry = path.join(workspaceRoot, "index.css");
  await writeFile(entry, "@teacss;\n");

  const manager = new ContextManager(workspaceRoot, logger);
  await manager.setRoots([]);
  await manager.ready;

  expect(manager.contextsMap.size).toEqual(0);
  expect(manager.configSources).toEqual([]);
});

it("does not restore an initial root replaced while initialization is in flight", async () => {
  const tempDir = await createTempWorkspace();
  const workspaceA = path.join(tempDir, "workspace-a");
  const workspaceB = path.join(tempDir, "workspace-b");
  const entryA = path.join(workspaceA, "index.css");
  const entryB = path.join(workspaceB, "index.css");

  await mkdir(workspaceA, { recursive: true });
  await mkdir(workspaceB, { recursive: true });
  await writeFile(entryA, "@teacss;\n");
  await writeFile(entryB, "@teacss;\n");

  const manager = new ContextManager(workspaceA, logger);
  await manager.setRoots([workspaceB]);
  await manager.ready;

  expect(Array.from(manager.contextsMap.keys())).toEqual([workspaceB]);
  expect(manager.configSources).toEqual([entryB]);
});

it("does not attach a discovered context after its workspace root is replaced", async () => {
  const tempDir = await createTempWorkspace();
  const initialRoot = path.join(tempDir, "workspace-a");
  const configuredRoot = path.join(tempDir, "workspace-b");
  const nestedConfig = path.join(initialRoot, "packages", "app");
  const sourceFile = path.join(nestedConfig, "src", "App.tsx");
  const configuredEntry = path.join(configuredRoot, "index.css");

  const sourceCode = await writeSourceFile(sourceFile);
  await writeFile(path.join(nestedConfig, "index.css"), "@teacss;\n");
  await mkdir(configuredRoot, { recursive: true });
  await writeFile(configuredEntry, "@teacss;\n");

  const manager = new ContextManager(initialRoot, logger);
  await manager.ready;

  const staleResolution = manager.resolveClosestContext(sourceCode, sourceFile);
  await manager.setRoots([configuredRoot]);

  await expect(staleResolution).resolves.toBeUndefined();
  expect(Array.from(manager.contextsMap.keys())).toEqual([configuredRoot]);
  expect(manager.configSources).toEqual([configuredEntry]);
  await expect(manager.resolveClosestContext(sourceCode, sourceFile)).resolves.toBeUndefined();
});

it("stops forwarding reloads from an unloaded context", async () => {
  const workspace = await createTempWorkspace();
  await writeFile(path.join(workspace, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspace, logger);
  await manager.ready;
  const context = manager.contexts[0];
  let reloads = 0;
  manager.events.on("contextReload", () => {
    reloads++;
  });

  await manager.unloadContext(workspace);
  await context.reloadConfig();

  expect(reloads).toEqual(0);
});

it("does not restore a context unloaded while it is still loading", async () => {
  const workspace = await createTempWorkspace();
  await writeFile(path.join(workspace, "index.css"), "@teacss;\n");

  const manager = new ContextManager(workspace, logger);
  await manager.unloadContext(workspace);
  await manager.ready;

  expect(manager.contextsMap.has(workspace)).toEqual(false);
  expect(manager.configSources).toEqual([]);
});

it("bounds resolved document contexts during long-running sessions", async () => {
  const workspace = await createTempWorkspace();
  await writeFile(path.join(workspace, "index.css"), "@teacss;\n");
  const manager = new ContextManager(workspace, logger);
  await manager.ready;
  const context = manager.contexts[0];
  const filter = context.filter;
  let filterCalls = 0;
  context.filter = (code, id) => {
    filterCalls++;
    return filter(code, id);
  };
  const sourceCode = '<div className="p:4" />\n';
  const oldestFile = path.join(workspace, "src", "oldest.tsx");

  await manager.resolveClosestContext(sourceCode, oldestFile);
  for (let index = 0; index < 100; index++) {
    await manager.resolveClosestContext(sourceCode, path.join(workspace, "src", `document-${index}.tsx`));
  }
  expect(filterCalls).toEqual(101);

  await manager.resolveClosestContext(sourceCode, oldestFile);
  expect(filterCalls).toEqual(102);
});

it("releases the cached context for a closed document", async () => {
  const workspace = await createTempWorkspace();
  await writeFile(path.join(workspace, "index.css"), "@teacss;\n");
  const manager = new ContextManager(workspace, logger);
  await manager.ready;
  const context = manager.contexts[0];
  const filter = context.filter;
  let filterCalls = 0;
  context.filter = (code, id) => {
    filterCalls++;
    return filter(code, id);
  };
  const sourceCode = '<div className="p:4" />\n';
  const sourceFile = path.join(workspace, "src", "App.tsx");

  await manager.resolveClosestContext(sourceCode, sourceFile);
  await manager.resolveClosestContext(sourceCode, sourceFile);
  expect(filterCalls).toEqual(1);

  manager.releaseDocument(sourceFile);
  await manager.resolveClosestContext(sourceCode, sourceFile);
  expect(filterCalls).toEqual(2);
});

it("bounds cached config discovery misses during long-running sessions", async () => {
  const workspace = await createTempWorkspace();
  const manager = new ContextManager(workspace, logger);
  await manager.ready;
  const discovery = manager as unknown as { hasConfigFiles(dir: string): Promise<boolean> };
  let checks = 0;
  discovery.hasConfigFiles = async () => {
    checks++;
    return false;
  };
  const sourceCode = '<div className="p:4" />\n';
  const oldestFile = path.join(workspace, "oldest", "App.tsx");

  await manager.resolveClosestContext(sourceCode, oldestFile);
  for (let index = 0; index < 100; index++) {
    await manager.resolveClosestContext(sourceCode, path.join(workspace, `directory-${index}`, "App.tsx"));
  }
  expect(checks).toEqual(102);

  await manager.resolveClosestContext(sourceCode, oldestFile);
  expect(checks).toEqual(103);
});

it("does not add an implicit preset to a CSS entry", async () => {
  const root = await createTempWorkspace();
  await writeFile(path.join(root, "index.css"), "@teacss;\n");

  const manager = new ContextManager(root, logger);
  await manager.ready;

  expect(manager.contexts[0].generator.config.presets).toEqual([]);
  expect(manager.contexts[0].generator.config.rulesSize).toEqual(0);
  expect(configWarnings.length).toEqual(2);
  expect(configWarnings[0]?.includes("declares no @presets")).toEqual(true);
  expect(configWarnings[1]?.includes("declares no @presets")).toEqual(true);
});

it("warns once when Yarn PnP setup fails across context reloads", async () => {
  const tempDir = await createTempWorkspace();
  const warnings: string[] = [];

  await writeFile(path.join(tempDir, ".pnp.cjs"), 'throw new Error("pnp setup failed");\n');

  const manager = new ContextManager(tempDir, {
    log: noop,
    warn(message) {
      warnings.push(message);
    },
  });
  await manager.ready;
  await manager.reload();

  expect(warnings).toEqual([`⚠️ Failed to setup Yarn PnP from ${path.join(tempDir, ".pnp.cjs")}: pnp setup failed`]);
});

it("keeps the language service on the TypeScript engine without TEACSS_ENGINE", async () => {
  const previous = process.env.TEACSS_ENGINE;
  delete process.env.TEACSS_ENGINE;
  const stats = ((globalThis as any)[Symbol.for("@teacss/engine/stats")] ??= { rust: 0, ts: 0, fallbacks: Object.create(null) }) as { rust: number; ts: number };
  const before = { rust: stats.rust, ts: stats.ts };
  try {
    const workspaceRoot = await createTempWorkspace();
    const sourceFile = path.join(workspaceRoot, "App.tsx");
    const sourceCode = await writeSourceFile(sourceFile);
    await mkdir(path.join(workspaceRoot, "src"), { recursive: true });
    await writeFile(path.join(workspaceRoot, "src", "index.css"), "@teacss;\n");

    const manager = new ContextManager(workspaceRoot, logger);
    await manager.ready;
    const context = await manager.resolveClosestContext(sourceCode, sourceFile);

    expect(context?.root).toEqual(workspaceRoot);
    expect(stats.rust).toEqual(before.rust);
    expect(stats.ts).toBeGreaterThan(before.ts);
  } finally {
    if (previous === undefined) delete process.env.TEACSS_ENGINE;
    else process.env.TEACSS_ENGINE = previous;
  }
});
