import { expect, it, spyOn } from "bun:test";
import * as fs from "node:fs";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRecoveryConfigLoader } from "@teacss/config";
import { attachSourceDeclarations, observeSourceDeclarations, sourceDeclarationSnapshot, sourceDeclarationStateOf } from "@teacss/config/internal/source-scan";
import { captureLogs } from "../../../scripts/test-logs";
import { createDeclarationWatcher } from "./source-watcher";

it("retires inside a failed refresh callback and drains only during external close", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-reentrant-watch-"));
  const file = join(root, "defs.css");
  writeFileSync(file, '@safelist "p:1";');
  const read = await observeSourceDeclarations(sourceDeclarationSnapshot(root, [file], [], []));
  if (read.status === "failed") throw read.cause;
  const state = sourceDeclarationStateOf(attachSourceDeclarations({}, read));
  let fail = false;
  let returned = false;
  const errors: unknown[] = [];
  const watcher = createDeclarationWatcher(
    () => {
      if (fail) throw new Error("injected reconcile failure");
      return state;
    },
    async () => {
      fail = true;
      try {
        watcher.resolved();
      } catch (error) {
        errors.push(error);
        watcher.retire();
      }
      returned = true;
    },
    (error) => errors.push(error),
  );
  try {
    watcher.resolved();
    writeFileSync(file, '@safelist "p:2";');
    for (let poll = 0; poll < 50 && !returned; poll++) await Bun.sleep(20);
    expect(returned).toBe(true);
    expect(errors.map(String)).toEqual(["Error: injected reconcile failure"]);
    await watcher.close();
  } finally {
    watcher.retire();
    await watcher.close();
    rmSync(root, { recursive: true, force: true });
  }
});

it.each(["directory", "file"])("recovers on a physical edit after discovering a %s alias whose first member read fails", async (kind) => {
  const logs = captureLogs();
  const root = fs.realpathSync(mkdtempSync(join(tmpdir(), "teacss-failed-route-")));
  const lexical = join(root, "lexical");
  const physical = join(root, "physical");
  const alias = join(lexical, kind === "file" ? "defs.css" : "alias");
  const member = kind === "file" ? alias : join(alias, "defs.css");
  const entry = join(root, "index.css");
  fs.mkdirSync(lexical);
  fs.mkdirSync(physical);
  writeFileSync(entry, `@source "${lexical}/**/*.css"; @teacss;`);
  const load = createRecoveryConfigLoader();
  const defaults = { presets: [{ name: "fixture" }] };
  let result = await load(root, entry, defaults);
  let recovered = false;
  const errors: unknown[] = [];
  const watcher = createDeclarationWatcher(
    () => sourceDeclarationStateOf(result),
    async () => {
      result = await load(root, entry, defaults);
      watcher.resolved();
      const shortcuts = result.config.shortcuts;
      recovered = shortcuts !== undefined && !Array.isArray(shortcuts) && shortcuts.probe === "w:2";
    },
    (error) => errors.push(error),
  );
  const read = fs.readFileSync;
  let denied = true;
  const intercepted = spyOn(fs, "readFileSync").mockImplementation(((...args: Parameters<typeof fs.readFileSync>) => {
    if (denied && args[0] === member) throw Object.assign(new Error("fixture denied"), { code: "EACCES" });
    return read(...args);
  }) as typeof fs.readFileSync);
  try {
    fs.symlinkSync(kind === "file" ? join(physical, "defs.css") : physical, alias);
    writeFileSync(join(physical, "defs.css"), '@shortcut probe "w:1";');
    result = await load(root, entry, defaults);
    expect(sourceDeclarationStateOf(result)?.attempted?.status).toBe("failed");
    watcher.resolved();
    await Bun.sleep(80);
    denied = false;
    writeFileSync(join(physical, "defs.css"), '@shortcut probe "w:2";');
    for (let poll = 0; poll < 100 && !recovered; poll++) await Bun.sleep(20);
    expect(recovered).toBe(true);
    expect(errors).toEqual([]);
    expect(fs.readFileSync(entry, "utf8")).toBe(`@source "${lexical}/**/*.css"; @teacss;`);
    logs.check("fixture denied");
  } finally {
    intercepted.mockRestore();
    await watcher.close();
    rmSync(root, { recursive: true, force: true });
  }
});
