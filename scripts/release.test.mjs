import { describe, expect, it } from "bun:test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseReleaseArguments, releaseWorkspace } from "./release.mjs";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const npmRegistry = "https://registry.npmjs.org/";

describe("workspace release", () => {
  it("publishes the VS Code extension after the npm packages", () => {
    const events = [];
    const environment = { PATH: "/test/bin", VSCE_PAT: "test-only" };

    releaseWorkspace({
      environment,
      releaseExtension(options) {
        events.push({ type: "extension", options });
      },
      runCommand(command, args, options) {
        events.push({ type: "command", command, args, cwd: options.cwd, environment: options.env });
      },
    });

    expect(events).toEqual([
      {
        type: "command",
        command: "npm",
        args: ["whoami", `--registry=${npmRegistry}`],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin" },
      },
      {
        type: "command",
        command: "bun",
        args: ["run", "prepare:release"],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin" },
      },
      {
        type: "command",
        command: "bun",
        args: ["run", "verify"],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin" },
      },
      {
        type: "command",
        command: "bunx",
        args: ["nx", "release", "publish"],
        cwd: workspaceRoot,
        environment: { PATH: "/test/bin", NX_DAEMON: "false" },
      },
      {
        type: "extension",
        options: { dryRun: false, environment },
      },
    ]);
  });

  it("applies dry-run mode to both release channels", () => {
    const events = [];

    releaseWorkspace({
      dryRun: true,
      environment: { PATH: "/test/bin" },
      releaseExtension(options) {
        events.push({ type: "extension", options });
      },
      runCommand(command, args) {
        events.push({ type: "command", command, args });
      },
    });

    expect(events).toEqual([
      { type: "command", command: "npm", args: ["whoami", `--registry=${npmRegistry}`] },
      { type: "command", command: "bun", args: ["run", "prepare:release"] },
      { type: "command", command: "bun", args: ["run", "verify"] },
      { type: "command", command: "bunx", args: ["nx", "release", "publish", "--dry-run"] },
      { type: "extension", options: { dryRun: true, environment: { PATH: "/test/bin" } } },
    ]);
  });

  it("does not publish the VS Code extension when npm publishing fails", () => {
    const commands = [];
    let extensionPublished = false;

    expect(() =>
      releaseWorkspace({
        environment: { PATH: "/test/bin" },
        releaseExtension() {
          extensionPublished = true;
        },
        runCommand(command, args) {
          commands.push({ command, args });
          if (command === "bunx") throw new Error("npm publishing failed");
        },
      }),
    ).toThrow("npm publishing failed");

    expect(commands).toEqual([
      { command: "npm", args: ["whoami", `--registry=${npmRegistry}`] },
      { command: "bun", args: ["run", "prepare:release"] },
      { command: "bun", args: ["run", "verify"] },
      { command: "bunx", args: ["nx", "release", "publish"] },
    ]);
    expect(extensionPublished).toEqual(false);
  });

  it("accepts only the dry-run option", () => {
    expect(parseReleaseArguments([])).toEqual({ dryRun: false });
    expect(parseReleaseArguments(["--dry-run"])).toEqual({ dryRun: true });
    expect(() => parseReleaseArguments(["--projects=@teacss/core"])).toThrow("Unknown option: --projects=@teacss/core");
  });
});
