import { describe, expect, it, setDefaultTimeout } from "bun:test";
import { runGate, runGateCommand, TEST_GATE_COMMANDS } from "./test-runner.mjs";

// These tests spawn real processes while the full suite runs in parallel.
setDefaultTimeout(20_000);
const javascriptRuntime = process.execPath;

describe("test-runner gate", () => {
  it("declares every serial check from the previous test script plus the parallel suite", () => {
    const names = TEST_GATE_COMMANDS.map((entry) => entry.name);
    expect(names).toEqual(["check-tests", "gen-vocab --check", "gen-syntax --check", "gen-skill --check", "check-demo-classes", "bun test"]);

    const suite = TEST_GATE_COMMANDS.at(-1);
    expect(suite.command).toEqual(["bun", "test", "--parallel", "--only-failures"]);
    expect(suite.stream).toEqual(true);
    expect(suite.forwardArguments).toEqual(true);
  });

  it("captures a passing command with its buffered output", async () => {
    const result = await runGateCommand({ name: "ok", command: [javascriptRuntime, "-e", "console.log('fine')"] });
    expect(result.exitCode).toEqual(0);
    expect(result.output).toContain("fine");
  });

  it("captures a failing command's exit code and stderr", async () => {
    const result = await runGateCommand({ name: "bad", command: [javascriptRuntime, "-e", "console.error('broken'); process.exit(3)"] });
    expect(result.exitCode).toEqual(3);
    expect(result.output).toContain("broken");
  });

  it("reports a spawn failure as a non-zero result instead of throwing", async () => {
    const result = await runGateCommand({ name: "missing", command: ["definitely-not-a-real-binary-xyz"] });
    expect(result.exitCode).toEqual(1);
    expect(result.output.length).toBeGreaterThan(0);
  });

  it("runs every member even when one fails and aggregates to exit 1", async () => {
    const lines = [];
    const exitCode = await runGate(
      [
        { name: "pass", command: [javascriptRuntime, "-e", "process.exit(0)"] },
        { name: "fail", command: [javascriptRuntime, "-e", "console.error('detail'); process.exit(1)"] },
        { name: "also-pass", command: [javascriptRuntime, "-e", "process.exit(0)"] },
      ],
      [],
      (line) => lines.push(line),
    );

    expect(exitCode).toEqual(1);
    const joined = lines.join("\n");
    expect(joined).toContain("✓ pass");
    expect(joined).toContain("✗ fail");
    expect(joined).toContain("✓ also-pass");
    expect(joined).toContain("detail");
  });

  it("aggregates to exit 0 when every member passes and prints no failure blocks", async () => {
    const lines = [];
    const exitCode = await runGate(
      [
        { name: "one", command: [javascriptRuntime, "-e", "console.log('quiet')"] },
        { name: "two", command: [javascriptRuntime, "-e", "process.exit(0)"] },
      ],
      [],
      (line) => lines.push(line),
    );

    expect(exitCode).toEqual(0);
    const joined = lines.join("\n");
    expect(joined).toContain("✓ one");
    expect(joined).toContain("✓ two");
    expect(joined).not.toContain("quiet");
  });

  it("forwards extra arguments only to commands that opt in", async () => {
    const lines = [];
    const exitCode = await runGate(
      [
        { name: "fixed", command: [javascriptRuntime, "-e", "console.error(JSON.stringify(process.argv.slice(1))); process.exit(1)", "--"] },
        { name: "forwarded", command: [javascriptRuntime, "-e", "console.error(JSON.stringify(process.argv.slice(1))); process.exit(1)", "--", "--base"], forwardArguments: true },
      ],
      ["--extra"],
      (line) => lines.push(line),
    );

    expect(exitCode).toEqual(1);
    const fixedBlock = lines.find((line) => line.includes("--- fixed"));
    const forwardedBlock = lines.find((line) => line.includes("--- forwarded"));
    expect(fixedBlock).not.toContain("--extra");
    expect(forwardedBlock).toContain("--base");
    expect(forwardedBlock).toContain("--extra");
  });
});
