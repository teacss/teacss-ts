import { describe, expect, it } from "bun:test";
import { EventEmitter } from "node:events";
import { runGate, runGateCommand, TEST_GATE_COMMANDS } from "./test-runner.mjs";

// The gate itself exercises real processes; these unit tests control their
// events so an unrelated child runtime cannot stall the parallel test suite.
function spawnFixture(resolveResult) {
  return (command, args) => {
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();

    queueMicrotask(() => {
      const { stdout = [], stderr = [], exitCode = 0, error } = resolveResult(command, args);
      if (error) {
        child.emit("error", new Error(error));
        return;
      }
      for (const chunk of stdout) child.stdout.emit("data", Buffer.from(chunk));
      for (const chunk of stderr) child.stderr.emit("data", Buffer.from(chunk));
      child.emit("close", exitCode);
    });

    return child;
  };
}

describe("test-runner gate", () => {
  it("declares every serial check from the previous test script plus the parallel suite", () => {
    const names = TEST_GATE_COMMANDS.map((entry) => entry.name);
    expect(names).toEqual(["check-tests", "gen-vocab --check", "gen-syntax --check", "check-demo-classes", "check-rust-parity", "bun test"]);

    const suite = TEST_GATE_COMMANDS.at(-1);
    expect(suite.command).toEqual(["bun", "test", "--parallel", "--only-failures"]);
    expect(suite.stream).toEqual(true);
    expect(suite.forwardArguments).toEqual(true);
  });

  it("captures a passing command with its buffered output", async () => {
    const result = await runGateCommand({
      name: "ok",
      command: ["ok"],
      spawnCommand: spawnFixture(() => ({ stdout: ["fi", "ne\n"] })),
    });
    expect(result.exitCode).toEqual(0);
    expect(result.output).toEqual("fine\n");
  });

  it("captures a failing command's exit code and stderr", async () => {
    const result = await runGateCommand({
      name: "bad",
      command: ["bad"],
      spawnCommand: spawnFixture(() => ({ exitCode: 3, stderr: ["broken\n"] })),
    });
    expect(result.exitCode).toEqual(3);
    expect(result.output).toContain("broken");
  });

  it("reports a spawn failure as a non-zero result instead of throwing", async () => {
    const result = await runGateCommand({
      name: "missing",
      command: ["missing"],
      spawnCommand: spawnFixture(() => ({ error: "not found" })),
    });
    expect(result.exitCode).toEqual(1);
    expect(result.output).toContain("not found");
  });

  it("runs every member even when one fails and aggregates to exit 1", async () => {
    const lines = [];
    const exitCode = await runGate(
      [
        { name: "pass", command: ["pass"] },
        { name: "fail", command: ["fail"] },
        { name: "also-pass", command: ["also-pass"] },
      ],
      [],
      (line) => lines.push(line),
      spawnFixture((command) => (command === "fail" ? { exitCode: 1, stderr: ["detail\n"] } : {})),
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
        { name: "one", command: ["one"] },
        { name: "two", command: ["two"] },
      ],
      [],
      (line) => lines.push(line),
      spawnFixture((command) => (command === "one" ? { stdout: ["quiet\n"] } : {})),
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
        { name: "fixed", command: ["fixed"] },
        { name: "forwarded", command: ["forwarded", "--base"], forwardArguments: true },
      ],
      ["--extra"],
      (line) => lines.push(line),
      spawnFixture((_command, args) => ({ exitCode: 1, stderr: [JSON.stringify(args)] })),
    );

    expect(exitCode).toEqual(1);
    const fixedBlock = lines.find((line) => line.includes("--- fixed"));
    const forwardedBlock = lines.find((line) => line.includes("--- forwarded"));
    expect(fixedBlock).not.toContain("--extra");
    expect(forwardedBlock).toContain("--base");
    expect(forwardedBlock).toContain("--extra");
  });
});
