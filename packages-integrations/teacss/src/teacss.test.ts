import { afterEach, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, checkProject, initializeConfig } from "@teacss/cli";
import * as standardConstants from "@teacss/preset-standard/constants";
import { ensureFreshBuild } from "../../../scripts/test-build-cache";
import * as cliEntry from "./cli";
import * as coreEntry from "./core";
import { createGenerator } from "./core";
import * as defaultEntry from "./index";
import { presetIcons } from "./preset-icons";
import presetOfficialDefault, { presetOfficial } from "./preset-official";
import * as standardPresetEntry from "./preset-standard";
import { defineConfig, presetStandard } from "./preset-standard";

const repoRoot = join(import.meta.dir, "..", "..", "..");
const packageRoot = join(import.meta.dir, "..");
const bin = join(packageRoot, "bin", "teacss.mjs");
const builtCli = join(repoRoot, "packages-integrations", "cli", "dist", "cli.mjs");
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
    missingMessage: "[teacss.test] CLI build is missing after `bun run --filter @teacss/cli build`",
  });
  expect(existsSync(bin)).toEqual(true);
}

describe("teacss development package", () => {
  it("keeps runtime classes out of the root entry and package dependencies", () => {
    const manifest = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));

    expect(defaultEntry).toEqual(standardConstants);
    expect("cn" in defaultEntry).toEqual(false);
    expect("recipe" in defaultEntry).toEqual(false);
    expect("omitAttributes" in defaultEntry).toEqual(false);
    expect(manifest.dependencies["@teacss/classes"]).toEqual(undefined);
    expect(manifest.dependencies["@teacss/cli"]).toEqual("workspace:*");
    expect(manifest.bin).toEqual({ teacss: "./bin/teacss.mjs" });
  });

  it("re-exports the CLI programmatic API on teacss/cli", () => {
    const manifest = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));

    expect(manifest.exports["./cli"]).toEqual("./dist/cli.js");
    expect(cliEntry.build).toBe(build);
    expect(cliEntry.checkProject).toBe(checkProject);
    expect(cliEntry.initializeConfig).toBe(initializeConfig);
  });

  it("runs the shared CLI through teacss's own executable", () => {
    ensureCliBuilt();

    const result = spawnSync("node", [bin, "--help"], { encoding: "utf8" });
    expect(result.status).toEqual(0);
    expect(result.stdout).toContain("Usage:");
    expect(result.stdout).toContain("--check");
  });

  it("generates CSS through teacss's own executable", () => {
    ensureCliBuilt();

    const directory = mkdtempSync(join(tmpdir(), "teacss-meta-cli-"));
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
    const command = readme.match(/^npx teacss (.+)$/m)?.[1];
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

  it("teacss/core exposes the engine API but no merger API", () => {
    expect(typeof createGenerator).toEqual("function");
    expect("cn" in coreEntry).toEqual(false);
    expect("recipe" in coreEntry).toEqual(false);
    expect("createMerger" in coreEntry).toEqual(false);
  });

  it("teacss/preset-standard re-exports the standard preset and config API", () => {
    expect(typeof presetStandard).toEqual("function");
    expect(typeof defineConfig).toEqual("function");
    expect(presetStandard().name).toEqual("@teacss/preset-standard");
    expect("conflicts" in standardPresetEntry).toEqual(false);
  });

  it("generates CSS through the engine and Standard preset facades", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const css = (await generator.generate("p:4 bg-color:red-500", { preflights: false })).css;
    expect(css).toContain("padding");
    expect(css).toContain("background-color");
  });

  it("teacss/preset-icons re-exports presetIcons", () => {
    expect(typeof presetIcons).toEqual("function");
  });

  it("teacss/preset-official re-exports its preset", () => {
    expect(presetOfficialDefault).toBe(presetOfficial);
    expect(presetOfficial().name).toEqual("@teacss/preset-official");
  });
});
