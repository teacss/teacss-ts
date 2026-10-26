import { afterEach, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ensureFreshBuild } from "../../../scripts/test-build-cache";

const repoRoot = join(import.meta.dir, "..", "..", "..");
const packageRoot = join(import.meta.dir, "..");
const bin = join(packageRoot, "bin", "teacss-cli.mjs");
const builtCli = join(packageRoot, "dist", "cli.mjs");
const temporaryDirectories: string[] = [];

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

function ensureCliBuilt() {
  ensureFreshBuild({
    command: ["bun", "run", "--filter", "@teacss/cli", "build"],
    cwd: repoRoot,
    output: builtCli,
    inputs: [
      join(repoRoot, "packages-integrations", "cli", "src"),
      join(repoRoot, "packages-integrations", "cli", "package.json"),
      join(repoRoot, "packages-integrations", "cli", "tsdown.config.mts"),
      join(repoRoot, "packages-integrations", "directives", "src"),
      join(repoRoot, "packages-engine", "config", "src"),
      join(repoRoot, "packages-engine", "core", "src"),
      join(repoRoot, "packages-engine", "runtime", "src"),
    ],
    missingMessage: "[bin.test] CLI build is missing after `bun run --filter @teacss/cli build`",
  });
  expect(existsSync(bin)).toEqual(true);
}

describe("teacss-cli executable", () => {
  it("runs the CLI through the teacss-cli executable", () => {
    ensureCliBuilt();

    const result = spawnSync("node", [bin, "--help"], { encoding: "utf8" });
    expect(result.status).toEqual(0);
    expect(result.stdout).toContain("Usage:");
    expect(result.stdout).toContain("--check");
  });

  it("generates CSS through the teacss-cli executable", () => {
    ensureCliBuilt();

    const directory = mkdtempSync(join(tmpdir(), "teacss-bin-"));
    temporaryDirectories.push(directory);
    writeFileSync(join(directory, "index.html"), '<div class="p:4"></div>\n');

    const result = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights", "--preset", "standard"], {
      cwd: directory,
      encoding: "utf8",
      env: { ...process.env, CI: "", NODE_ENV: "production" },
    });

    expect(result.status).toEqual(0);
    expect(result.stdout).toContain("padding");
    expect(result.stdout).not.toContain("TeaCSS for production");
    expect(existsSync(join(directory, "tea.css"))).toEqual(false);
  });

  it("runs the standalone README command in a fresh project without a CSS entry", () => {
    ensureCliBuilt();

    const directory = mkdtempSync(join(tmpdir(), "teacss-readme-cli-"));
    temporaryDirectories.push(directory);
    mkdirSync(join(directory, "src"));
    writeFileSync(join(directory, "src", "index.html"), '<div class="p:4"></div>\n');
    writeFileSync(join(directory, "src", "button.tsx"), 'export const button = <button className="d:flex" />;\n');
    writeFileSync(join(directory, "src", "styles.ts"), 'export const styles = "gap:5x";\n');
    const readme = readFileSync(join(packageRoot, "README.md"), "utf8");
    const command = readme.match(/^npx teacss-cli (.+--preset standard.*)$/m)?.[1];
    expect(command).toBeDefined();
    const args = [...command!.matchAll(/"([^"]*)"|(\S+)/g)].map((match) => match[1] ?? match[2]);

    const result = spawnSync("node", [bin, ...args], {
      cwd: directory,
      encoding: "utf8",
      env: { ...process.env, CI: "", NODE_ENV: "production" },
      timeout: 10_000,
    });

    expect(result.status).toEqual(0);
    const css = readFileSync(join(directory, "tea.css"), "utf8");
    expect(css).toContain("padding:calc(var(--spacing) * 4)");
    expect(css).toContain("display:flex");
    expect(css).toContain("gap:var(--spacing-5x)");
    expect(css).toContain("--spacing:");
    expect(existsSync(join(directory, "index.css"))).toEqual(false);
    expect(existsSync(join(directory, "src", "index.css"))).toEqual(false);
  });
});
