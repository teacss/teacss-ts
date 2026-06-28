import { afterEach, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Built bin; the test exercises the shipped artifact. Run `bun run build` first.
const here = dirname(fileURLToPath(import.meta.url));
const bin = join(here, "..", "bin", "teacss.mjs");
const ready = existsSync(bin);
const maybe = ready ? it : it.skip;

if (!ready && process.env.CI) throw new Error("[cli.test] dist bin missing in CI — `bun run build` must run before tests");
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

maybe("`teacss sort --write` reorders class names into stylesheet order", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  const file = join(dir, "index.html");
  writeFileSync(file, '<div class="flex p:4 m:2"></div>\n');

  const res = spawnSync("node", [bin, "sort", "index.html", "--write", "--preset", "standard"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toBe(0);
  expect(readFileSync(file, "utf8")).toBe('<div class="p:4 m:2 flex"></div>\n');
});

maybe("`teacss sort` (check mode) exits non-zero when a file would change", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  const file = join(dir, "index.html");
  writeFileSync(file, '<div class="flex p:4"></div>\n');

  const res = spawnSync("node", [bin, "sort", "index.html", "--preset", "standard"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toBe(1);
  // check mode must not touch the file
  expect(readFileSync(file, "utf8")).toBe('<div class="flex p:4"></div>\n');
});

maybe("`teacss <glob> --stdout --preset standard` generates CSS with no config", () => {
  // No teacss.config — the --preset standard fallback applies presetStandard
  // (and the directives transformer, whose @iconify/utils data must resolve).
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--preset", "standard", "--no-preflights"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toBe(0);
  expect(res.stdout).toContain("padding");
});
