import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it } from "bun:test";
import { createRecoveryConfigLoader, loadConfig } from "./index";

const dirs: string[] = [];

function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), "teacss-config-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("loads teacss.config and merges defaults", async () => {
  const dir = tempDir();
  writeFileSync(join(dir, "teacss.config.mjs"), "export default { theme: { colors: { brand: '#fff' } } }\n");

  const result = await loadConfig(dir, dir, [], { details: true } as any);
  const config = result.config as any;

  expect(result.sources.length).toBe(1);
  expect(result.sources[0]).toContain("teacss.config");
  expect(config.theme?.colors?.brand).toBe("#fff");
  // value present only via defaults survives the merge
  expect(config.details).toBe(true);
});

it("recovery loader returns the last good config when a reload throws", async () => {
  const dir = tempDir();
  writeFileSync(join(dir, "teacss.config.mjs"), "export default { theme: { colors: { brand: 'ok' } } }\n");

  const load = createRecoveryConfigLoader();
  const good = await load(dir, dir);
  expect((good.config as any).theme?.colors?.brand).toBe("ok");

  // A missing custom .ts path makes loadConfig throw; the recovery loader
  // should fall back to the last successfully loaded config.
  const recovered = await load(dir, join(dir, "missing.config.ts"));
  expect((recovered.config as any).theme?.colors?.brand).toBe("ok");
});
