import { afterEach, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");
const bin = join(here, "..", "bin", "teacss.mjs");

function buildBin() {
  const result = spawnSync("bun", ["run", "--filter", "@teacss/cli", "build"], { cwd: repoRoot, stdio: "inherit" });
  if (result.status !== 0 || !existsSync(bin)) throw new Error("[cli.test] dist bin missing after `bun run --filter @teacss/cli build`");
}

buildBin();

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("`teacss --help` prints usage and exits 0", () => {
  const res = spawnSync("node", [bin, "--help"], { encoding: "utf8" });
  expect(res.status).toBe(0);
  expect(res.stdout).toContain("Usage:");
  expect(res.stdout).toContain("CSS entry file or project root");
  expect(res.stdout).not.toContain("sort [...patterns]");
  expect(res.stdout).not.toContain("Sort TeaCSS class names");
});

it("`teacss <glob> --stdout --preset standard` generates CSS with no config", () => {
  // No teacss.config — the --preset standard fallback applies presetStandard
  // (and the directives transformer, whose @iconify/utils data must resolve).
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--preset", "standard", "--no-preflights"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toBe(0);
  expect(res.stdout).toContain("padding");
});
