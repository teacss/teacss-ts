import { describe, expect, it } from "bun:test";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseReleaseArguments, releaseVscode } from "./release-vscode.mjs";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const vsixPath = join(workspaceRoot, "packages-integrations", "vscode", "teacss.vsix");
const vsceCliPath = join(workspaceRoot, "packages-integrations", "vscode", "node_modules", "@vscode", "vsce", "vsce");

describe("VS Code Marketplace release", () => {
  it("packages the extension and publishes the exact VSIX", () => {
    const commands = [];

    releaseVscode({
      artifactExists: (path) => path === vsixPath,
      environment: { PATH: "/test/bin", VSCE_PAT: "test-only" },
      log: () => {},
      runCommand(command, args, options) {
        commands.push({ command, args, cwd: options.cwd, environment: options.env });
      },
    });

    expect(commands).toEqual([
      {
        command: "bun",
        args: ["run", "--filter", "@teacss/vscode", "package"],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin" },
      },
      {
        command: process.execPath,
        args: [vsceCliPath, "publish", "--packagePath", vsixPath],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin", VSCE_PAT: "test-only" },
      },
    ]);
  });

  it("supports a local dry run without authenticating or publishing", () => {
    const commands = [];
    const messages = [];

    releaseVscode({
      artifactExists: (path) => path === vsixPath,
      dryRun: true,
      environment: { PATH: "/test/bin", VSCE_PAT: "test-only" },
      log: (message) => messages.push(message),
      runCommand(command, args, options) {
        commands.push({ command, args, cwd: options.cwd, environment: options.env });
      },
    });

    expect(commands).toEqual([
      {
        command: "bun",
        args: ["run", "--filter", "@teacss/vscode", "package"],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin" },
      },
    ]);
    expect(messages).toEqual([`[release:vscode] Dry run complete: ${vsixPath}`]);
  });

  it("does not publish when packaging did not create the VSIX", () => {
    const commands = [];

    expect(() =>
      releaseVscode({
        artifactExists: () => false,
        environment: { PATH: "/test/bin", VSCE_PAT: "test-only" },
        log: () => {},
        runCommand(command, args, options) {
          commands.push({ command, args, cwd: options.cwd, environment: options.env });
        },
      }),
    ).toThrow(`VSIX was not created at ${vsixPath}`);

    expect(commands).toEqual([
      {
        command: "bun",
        args: ["run", "--filter", "@teacss/vscode", "package"],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin" },
      },
    ]);
  });

  it("uploads a saved release artifact without rebuilding it", () => {
    const commands = [];
    const artifactPath = "/release-snapshot/teacss.vsix";
    const environment = { PATH: "/test/bin", VSCE_PAT: "test-only" };
    releaseVscode({
      artifactPath,
      artifactExists: (path) => path === artifactPath,
      environment,
      runCommand(command, args, options) {
        commands.push({ command, args, options });
      },
    });
    expect(commands).toEqual([
      {
        command: process.execPath,
        args: [vsceCliPath, "publish", "--packagePath", artifactPath],
        options: { cwd: workspaceRoot, env: environment },
      },
    ]);
  });

  it("accepts only the dry-run option", () => {
    expect(parseReleaseArguments([])).toEqual({ dryRun: false });
    expect(parseReleaseArguments(["--dry-run"])).toEqual({ dryRun: true });
    expect(() => parseReleaseArguments(["--pre-release"])).toThrow("Unknown option: --pre-release");
  });
});
