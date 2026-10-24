// Run by engine-hook.test.ts in its own `bun test` process: Bun keeps `mock.module` for the
// rest of a process, so these facade stubs would leak into every later test file.
import { afterEach, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { consola } from "consola";

const ORIGINAL_ENV = { ...process.env };
const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
afterEach(() => {
  for (const k of Object.keys(process.env)) if (!(k in ORIGINAL_ENV)) delete process.env[k];
  Object.assign(process.env, ORIGINAL_ENV);
  mock.restore();
});

beforeEach(async () => {
  // A query-string import does not give a fresh module under bun test, so the
  // facade and report caches are cleared explicitly.
  (await import("@teacss/core")).__resetEngineHookForTests();
});

async function freshCore() {
  return import("@teacss/core");
}

it("does not import @teacss/engine when TEACSS_ENGINE=ts", async () => {
  process.env.TEACSS_ENGINE = "ts";
  let loaded = false;
  mock.module("@teacss/engine/facade", () => {
    loaded = true;
    return {};
  });
  const { createGenerator } = await freshCore();
  const generator = await createGenerator({ rules: [["a:test", { color: "red" }]], engine: "rust" });
  expect(loaded).toBe(false);
  expect((await generator.generate(["a:test"], { preflights: false })).css).toContain("color:red");
});

it("throws for TEACSS_ENGINE=rust even after an option-level auto cached the missing package", async () => {
  delete process.env.TEACSS_ENGINE;
  mock.module("@teacss/engine/facade", () => {
    throw new Error("Cannot find package '@teacss/engine'");
  });
  spyOn(consola, "info").mockImplementation(ignoreLog);
  const { createGenerator } = await freshCore();
  await createGenerator({}, { engine: "auto" });
  process.env.TEACSS_ENGINE = "rust";
  await expect(createGenerator({})).rejects.toThrow(/^\[teacss\] engine: engine "rust" was requested \(config, defaults or TEACSS_ENGINE\) but @teacss\/engine is not available: /);
});

it("falls back once with consola.info when TEACSS_ENGINE=auto and @teacss/engine is missing", async () => {
  process.env.TEACSS_ENGINE = "auto";
  mock.module("@teacss/engine/facade", () => {
    throw new Error("Cannot find package '@teacss/engine'");
  });
  const info = spyOn(consola, "info").mockImplementation(ignoreLog);
  const { createGenerator } = await freshCore();
  await createGenerator({ rules: [["a:test", { color: "red" }]] }, { engine: "auto" });
  await createGenerator({ rules: [["a:test", { color: "red" }]] }, { engine: "auto" });
  expect(info.mock.calls).toEqual([["[teacss] engine: falling back to the TypeScript engine (engine-unavailable at @teacss/engine)"]]);
  const stats = (globalThis as any)[Symbol.for("@teacss/engine/stats")];
  expect(stats.fallbacks["engine-unavailable"]).toBeGreaterThanOrEqual(1);
});

it("throws when TEACSS_ENGINE=rust and @teacss/engine is missing", async () => {
  process.env.TEACSS_ENGINE = "rust";
  mock.module("@teacss/engine/facade", () => {
    throw new Error("Cannot find package '@teacss/engine'");
  });
  const { createGenerator } = await freshCore();
  await expect(createGenerator({})).rejects.toThrow(/^\[teacss\] engine: engine "rust" was requested \(config, defaults or TEACSS_ENGINE\) but @teacss\/engine is not available: /);
});

it("warns once about an invalid TEACSS_ENGINE value and uses the option", async () => {
  process.env.TEACSS_ENGINE = "bogus";
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  const { createGenerator } = await freshCore();
  await createGenerator({}, { engine: "ts" });
  await createGenerator({}, { engine: "ts" });
  expect(warn.mock.calls.filter((c) => c.join(" ").includes('ignoring TEACSS_ENGINE="bogus"')).length).toBe(1);
});

it("delegates to the facade and reports unsupported configs with the facade's reason", async () => {
  process.env.TEACSS_ENGINE = "auto";
  const calls: unknown[] = [];
  mock.module("@teacss/engine/facade", () => ({
    selectEngineRequest: () => ({ engine: "rust", mode: "auto", source: "env" }),
    createGenerator: async (config: any, _d: any, host: any) => {
      calls.push(host);
      return config.rules ? { ok: false, reason: "rules", path: "rules" } : { ok: true, generator: { fake: true } };
    },
  }));
  const info = spyOn(consola, "info").mockImplementation(ignoreLog);
  const { createGenerator } = await freshCore();
  expect(await createGenerator({})).toEqual({ fake: true } as any);
  expect(typeof (calls[0] as any).core.createGenerator).toBe("function");
  expect(typeof (calls[0] as any).report).toBe("function");
  const ts = await createGenerator({ rules: [["a:test", { color: "red" }]] });
  expect(typeof ts.generate).toBe("function");
  expect(info.mock.calls).toEqual([["[teacss] engine: falling back to the TypeScript engine (rules at rules)"]]);
});

it("gives the facade a TypeScript constructor that TEACSS_ENGINE cannot redirect", async () => {
  process.env.TEACSS_ENGINE = "rust";
  const calls: any[] = [];
  mock.module("@teacss/engine/facade", () => ({
    selectEngineRequest: () => ({ engine: "rust" }),
    createGenerator: async (_config: any, _d: any, host: any) => {
      calls.push(host);
      return { ok: true, generator: { fake: true } };
    },
  }));
  const { createGenerator } = await freshCore();
  await createGenerator({});
  const ts = await calls[0].core.createTsGenerator({ shortcuts: [["btn", "p:4"]] }, { engine: "ts" });
  expect(ts.fake).toBeUndefined();
  expect(typeof ts.generate).toBe("function");
  expect(calls.length).toBe(1);
});

it("TEACSS_ENGINE_STRICT=1 with rust turns an unsupported config into an error", async () => {
  process.env.TEACSS_ENGINE = "rust";
  process.env.TEACSS_ENGINE_STRICT = "1";
  mock.module("@teacss/engine/facade", () => ({ selectEngineRequest: () => ({ engine: "rust" }), createGenerator: async () => ({ ok: false, reason: "rules", path: "rules" }) }));
  const { createGenerator } = await freshCore();
  await expect(createGenerator({ rules: [] })).rejects.toThrow("[teacss] engine: unsupported configuration for the Rust engine (rules at rules)");
});

function mockPreflightsUnsupported(calls: unknown[] = []) {
  mock.module("@teacss/engine/facade", () => ({
    selectEngineRequest: () => ({ engine: "rust" }),
    createGenerator: async (config: any) => {
      calls.push(config);
      return config.preflights ? { ok: false, reason: "preflights", path: "preflights" } : { ok: true, generator: { fake: true } };
    },
  }));
}
const withPreflights = { preflights: [{ getCSS: () => ".x{color:red}" }] };
const fallbacksFor = (reason: string): number => (globalThis as any)[Symbol.for("@teacss/engine/stats")]?.fallbacks[reason] ?? 0;

it("keeps an explicit engine:ts on TypeScript under TEACSS_ENGINE=rust without calling the facade", async () => {
  process.env.TEACSS_ENGINE = "rust";
  process.env.TEACSS_ENGINE_STRICT = "1";
  const calls: unknown[] = [];
  mockPreflightsUnsupported(calls);
  const warn = spyOn(consola, "warn").mockImplementation(ignoreLog);
  const { createGenerator } = await freshCore();
  const before = fallbacksFor("preflights");
  for (const generator of [await createGenerator(withPreflights, { engine: "ts" }), await createGenerator({ ...withPreflights, engine: "ts" })]) {
    expect((generator as any).fake).toBeUndefined();
    expect((await generator.generate([], { preflights: true })).css).toContain(".x{color:red}");
  }
  expect(calls).toEqual([]);
  expect(fallbacksFor("preflights")).toBe(before);
  expect(warn.mock.calls).toEqual([]);
});

it("still sends unset and engine:auto configs to the facade under TEACSS_ENGINE=rust", async () => {
  process.env.TEACSS_ENGINE = "rust";
  const calls: unknown[] = [];
  mockPreflightsUnsupported(calls);
  const warn = spyOn(consola, "warn").mockImplementation(ignoreLog);
  const { createGenerator } = await freshCore();
  expect(await createGenerator({})).toEqual({ fake: true } as any);
  await createGenerator(withPreflights, { engine: "auto" });
  expect(calls.length).toBe(2);
  expect(warn.mock.calls).toEqual([["[teacss] engine: falling back to the TypeScript engine (preflights at preflights)"]]);
});

function recordingFacade(seen: unknown[]) {
  mock.module("@teacss/engine/facade", () => ({
    selectEngineRequest: (request: { option: unknown }) => {
      seen.push(request.option);
      return { engine: "ts", mode: "auto", source: "option", resolvedBy: "opt-in" };
    },
    createGenerator: async () => ({ ok: false, reason: "unused", path: "unused" }),
  }));
}

it("lets an explicit engine:ts in config beat a host's engine:auto default", async () => {
  delete process.env.TEACSS_ENGINE;
  const seen: unknown[] = [];
  recordingFacade(seen);
  const { createGenerator } = await freshCore();
  await createGenerator({ engine: "ts" }, { engine: "auto" });
  expect(seen).toEqual([]);
});

it("lets an explicit engine:rust in config beat a host's engine:auto default", async () => {
  delete process.env.TEACSS_ENGINE;
  const seen: unknown[] = [];
  recordingFacade(seen);
  const { createGenerator } = await freshCore();
  await createGenerator({ engine: "rust" }, { engine: "auto" });
  expect(seen).toEqual(["rust"]);
});

it("keeps a tool's engine:ts default over a config's engine:rust", async () => {
  delete process.env.TEACSS_ENGINE;
  const seen: unknown[] = [];
  recordingFacade(seen);
  const { createGenerator } = await freshCore();
  await createGenerator({ engine: "rust" }, { engine: "ts" });
  expect(seen).toEqual([]);
});

it("asks the facade with engine:auto when neither side sets an engine and the engine defaults to Rust", async () => {
  delete process.env.TEACSS_ENGINE;
  pinDefaultMode("auto");
  const seen: unknown[] = [];
  recordingFacade(seen);
  const { createGenerator } = await freshCore();
  await createGenerator({});
  expect(seen).toEqual(["auto"]);
});

function pinDefaultMode(defaultMode: "auto" | "opt-in") {
  const pkg = { engineCompat: { defaultMode } };
  mock.module("@teacss/engine/package.json", () => ({ default: pkg, ...pkg }));
}

it("does not load @teacss/engine for an option-level engine:auto while the engine is opt-in", async () => {
  delete process.env.TEACSS_ENGINE;
  delete process.env.TEACSS_ENGINE_DEBUG;
  pinDefaultMode("opt-in");
  const seen: unknown[] = [];
  recordingFacade(seen);
  const info = spyOn(consola, "info").mockImplementation(ignoreLog);
  const { createGenerator } = await freshCore();
  const generator = await createGenerator({ rules: [["a:test", { color: "red" }]] }, { engine: "auto" });
  expect((await generator.generate(["a:test"], { preflights: false })).css).toContain("color:red");
  expect(seen).toEqual([]);
  expect(info.mock.calls).toEqual([]);
});

it("prints a facade's silent fallback report only with TEACSS_ENGINE_DEBUG=1", async () => {
  process.env.TEACSS_ENGINE = "auto";
  mock.module("@teacss/engine/facade", () => ({
    selectEngineRequest: () => ({ engine: "rust", mode: "auto", source: "env" }),
    createGenerator: async (_config: unknown, _defaults: unknown, host: { report: (reason: string, path: string, level: string) => void }) => {
      host.report("quiet-reason", "quiet.path", "silent");
      return { ok: true, generator: { fake: true } };
    },
  }));
  const info = spyOn(consola, "info").mockImplementation(ignoreLog);
  const { createGenerator } = await freshCore();
  delete process.env.TEACSS_ENGINE_DEBUG;
  await createGenerator({});
  expect(info.mock.calls).toEqual([]);
  process.env.TEACSS_ENGINE_DEBUG = "1";
  await createGenerator({});
  await createGenerator({});
  expect(info.mock.calls).toEqual([["[teacss] engine: falling back to the TypeScript engine (quiet-reason at quiet.path)"]]);
});

it("lets a config engine:auto beat a host's engine:rust default", async () => {
  delete process.env.TEACSS_ENGINE;
  pinDefaultMode("auto");
  const seen: unknown[] = [];
  recordingFacade(seen);
  const { createGenerator } = await freshCore();
  await createGenerator({ engine: "auto" }, { engine: "rust" });
  expect(seen).toEqual(["auto"]);
});
