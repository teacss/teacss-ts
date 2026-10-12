import { expect, it, spyOn } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { consola } from "consola";
import { captureLogs } from "../../../scripts/test-logs";
import { createAcceptedConfigLoader } from "./recovery";
import { planSourceWatches, sourceDeclarationStateOf, sourceDeclarationWatchTargets } from "./source-scan";
import * as scanner from "./source-scan-impl";

it("keeps accepted A until explicit acceptance and resets reporting on resolution", async () => {
  let value = "a";
  let failed = false;
  const inline = {
    get safelist() {
      if (failed) throw "failure";
      return [value];
    },
  };
  const load = createAcceptedConfigLoader();
  const report = spyOn(consola, "error").mockImplementation(Object.assign(() => {}, { raw: () => {} }));
  try {
    const a = await load("/fixture", inline);
    load.accept(a);
    failed = true;
    expect((await load("/fixture", inline)).config.safelist).toEqual(["a"]);
    await load("/fixture", inline);
    expect(report).toHaveBeenCalledTimes(1);
    failed = false;
    value = "b";
    await load("/fixture", inline);
    failed = true;
    const recovered = await load("/fixture", inline);
    expect(recovered.config.safelist).toEqual(["a"]);
    expect(report).toHaveBeenCalledTimes(2);
    load.accept(recovered, { config: { safelist: ["invalid"] }, sources: [] });
    expect((await load("/fixture", inline)).config.safelist).toEqual(["a"]);
  } finally {
    report.mockRestore();
  }
});

it("rejects superseded acceptance and accepts the actual committed copy once", async () => {
  const logs = captureLogs();
  const inline = { safelist: ["a"] };
  const load = createAcceptedConfigLoader();
  const a = await load("/fixture", inline);
  inline.safelist = ["b"];
  const b = await load("/fixture", inline);
  load.accept(b, { config: { safelist: ["committed"] }, sources: ["/committed.css"] });
  load.accept(a);
  load.accept(b, { config: { safelist: ["duplicate"] }, sources: [] });
  Object.defineProperty(inline, "safelist", {
    get() {
      throw null;
    },
  });
  const recovered = await load("/fixture", inline);
  expect(recovered.config.safelist).toEqual(["committed"]);
  expect(recovered.sources).toEqual(["/committed.css"]);
  logs.check(null);
});

it.each([undefined, null, "primitive", Object.freeze(new Error("frozen"))])("preserves initial thrown identity without an accepted candidate (%p)", async (cause) => {
  const inline = {
    get safelist(): string[] {
      throw cause;
    },
  };
  const load = createAcceptedConfigLoader();
  const request = load("/fixture", inline);
  const result = await Promise.allSettled([request]);
  expect(sourceDeclarationStateOf(request)).toEqual({ consumed: undefined, attempted: undefined, recovered: false });
  expect(result[0].status).toBe("rejected");
  if (result[0].status === "rejected") expect(result[0].reason).toBe(cause);
});

it.each(["read", "enumerate"] as const)("carries an initial %s failure on its exact request and recovers after repair", async (operation) => {
  const logs = captureLogs();
  const root = fs.mkdtempSync(join(tmpdir(), "teacss-request-"));
  const entry = join(root, "index.css");
  const physical = join(root, "physical");
  fs.mkdirSync(physical);
  const source = join(physical, "defs.css");
  const alias = join(root, "alias.css");
  fs.writeFileSync(source, '@shortcut probe "w:1";');
  fs.symlinkSync(source, alias);
  fs.writeFileSync(entry, '@source "./alias.css"; @teacss;');
  const cause = Object.freeze(Object.assign(new Error("denied"), { code: "EACCES" }));
  const read = fs.readFileSync;
  const realpath = fs.realpath;
  const intercepted =
    operation === "read"
      ? spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
          if (args[0] === alias) throw cause;
          return read(...args);
        }) as typeof fs.readFileSync)
      : spyOn(fs, "realpath").mockImplementation(((...args: Parameters<typeof fs.realpath>) => {
          if (args[0] === root) throw cause;
          return realpath(...args);
        }) as typeof fs.realpath);
  const load = createAcceptedConfigLoader();
  try {
    const request = load(root, entry);
    await expect(request).rejects.toBe(cause);
    const state = sourceDeclarationStateOf(request);
    expect(state?.consumed).toBeUndefined();
    expect(state?.recovered).toBe(false);
    expect(state?.attempted).toMatchObject({ status: "failed", operation, cause, patterns: ["./alias.css"] });
    if (operation === "read") {
      expect(state?.attempted).toMatchObject({ path: alias });
      expect(planSourceWatches(sourceDeclarationWatchTargets(state)).plans).toContainEqual(expect.objectContaining({ directory: physical, recursive: false, children: ["defs.css"] }));
    }
    intercepted.mockRestore();
    const repaired = load(root, entry);
    const result = await repaired;
    expect(result.config.shortcuts).toEqual({ probe: "w:1" });
    expect(sourceDeclarationStateOf(repaired)).toBe(sourceDeclarationStateOf(result));
    logs.check();
  } finally {
    intercepted.mockRestore();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

it.each([true, false])("follows the latest request observation when superseded failure settles (latest rejects %p)", async (rejectLatest) => {
  const logs = captureLogs();
  const root = fs.mkdtempSync(join(tmpdir(), "teacss-request-order-"));
  const entry = join(root, "index.css");
  fs.writeFileSync(entry, '@source "./old.css"; @teacss;');
  let rejectOld!: (cause: unknown) => void;
  let entered!: () => void;
  const started = new Promise<void>((done) => {
    entered = done;
  });
  const scan = scanner.observeSourceFiles;
  const intercepted = spyOn(scanner, "observeSourceFiles").mockImplementation((patterns, ...args) => {
    if (patterns.includes("./old.css")) {
      entered();
      return new Promise((_done, fail) => {
        rejectOld = fail;
      });
    }
    return rejectLatest ? Promise.reject("new cause") : scan(patterns, ...args);
  });
  const load = createAcceptedConfigLoader();
  try {
    const old = load(root, entry);
    await started;
    fs.writeFileSync(entry, '@source "./new.css"; @teacss;');
    const latest = load(root, entry);
    const latestSettlement = await Promise.allSettled([latest]);
    rejectOld("old cause");
    expect(await Promise.allSettled([old])).toEqual(latestSettlement);
    expect(sourceDeclarationStateOf(old)).toBe(sourceDeclarationStateOf(latest));
    expect(sourceDeclarationStateOf(old)?.attempted?.patterns).toEqual(["./new.css"]);
    logs.check();
  } finally {
    intercepted.mockRestore();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

it("keeps successful declaration reads unconsumed when the initial preset rejects", async () => {
  const root = fs.mkdtempSync(join(tmpdir(), "teacss-request-preset-"));
  const entry = join(root, "index.css");
  fs.writeFileSync(join(root, "defs.css"), '@shortcut probe "w:1";');
  fs.writeFileSync(join(root, "preset.mjs"), 'export default () => { throw "preset failed"; };');
  fs.writeFileSync(entry, '@presets "./preset.mjs"; @source "./defs.css"; @teacss;');
  try {
    const request = createAcceptedConfigLoader()(root, entry);
    await expect(request).rejects.toBe("preset failed");
    expect(sourceDeclarationStateOf(request)).toMatchObject({ consumed: undefined, recovered: false, attempted: { status: "read", patterns: ["./defs.css"], members: [{ path: join(root, "defs.css"), contents: '@shortcut probe "w:1";' }] } });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
