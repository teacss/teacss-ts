import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, expect, it } from "bun:test";

// Built bin; the test exercises the shipped artifact. Run `bun run build` first.
const here = dirname(fileURLToPath(import.meta.url));
const bin = join(here, "..", "bin", "teacss.mjs");
const repoRoot = join(here, "..", "..", "..");
const ready = existsSync(bin);
const maybe = ready ? it : it.skip;

if (!ready) console.warn("[cli.test] dist bin missing — run `bun run build`; skipping cli smoke");

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

maybe("`teacss --help` prints usage and exits 0", () => {
  const res = spawnSync("node", [bin, "--help"], { encoding: "utf8" });
  expect(res.status).toBe(0);
  expect(res.stdout).toContain("Usage:");
});

maybe("`teacss <glob> --stdout` generates CSS from a config", () => {
  // Temp project under the repo so the config's `@teacss/preset-standard`
  // import resolves via the workspace node_modules.
  const dir = mkdtempSync(join(repoRoot, ".teacss-cli-test-"));
  dirs.push(dir);
  writeFileSync(join(dir, "teacss.config.mjs"), 'import { presetStandard } from "@teacss/preset-standard";\nexport default { presets: [presetStandard()] };\n');
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toBe(0);
  expect(res.stdout).toContain("padding");
});
