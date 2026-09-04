#!/usr/bin/env node
// Test gate orchestrator: runs the repo-consistency checks and the bun test
// suite concurrently instead of serially. The checks are independent read-only
// gates (each exits non-zero on drift), so the gate's wall clock is the longest
// single member — in practice `bun test --parallel` — rather than the sum.
//
// Output policy: bun test streams live (it is the long pole developers watch);
// each check is buffered and printed only if it fails, plus a one-line status
// row at the end. Every member runs to completion even when another fails, so
// one gate run reports the full picture.
import { spawn } from "node:child_process";

export const TEST_GATE_COMMANDS = [
  { name: "check-tests", command: ["node", "scripts/check-tests.mjs"] },
  { name: "gen-vocab --check", command: ["bun", "run", "scripts/gen-vocab.mjs", "--check"] },
  { name: "gen-syntax --check", command: ["bun", "run", "scripts/gen-syntax.mjs", "--check"] },
  { name: "gen-skill --check", command: ["bun", "run", "scripts/gen-teacss-skill-references.mjs", "--check"] },
  { name: "gen-shortcuts --check", command: ["bun", "run", "scripts/gen-preset-shortcuts.mjs", "--check"] },
  { name: "check-demo-classes", command: ["bun", "run", "scripts/check-demo-classes.mjs"] },
  { name: "bun test", command: ["bun", "test", "--parallel", "--only-failures"], stream: true, forwardArguments: true },
];

export function runGateCommand({ name, command, stream = false }) {
  return new Promise((resolvePromise) => {
    const child = spawn(command[0], command.slice(1), {
      stdio: ["ignore", stream ? "inherit" : "pipe", stream ? "inherit" : "pipe"],
      env: process.env,
    });
    let output = "";
    child.stdout?.on("data", (chunk) => {
      output += chunk;
    });
    child.stderr?.on("data", (chunk) => {
      output += chunk;
    });
    child.on("error", (error) => {
      resolvePromise({ name, exitCode: 1, output: `${output}${error.message}\n` });
    });
    child.on("close", (exitCode) => {
      resolvePromise({ name, exitCode: exitCode ?? 1, output });
    });
  });
}

export async function runGate(commands, extraArguments = [], log = console.error) {
  const results = await Promise.all(
    commands.map((entry) =>
      runGateCommand({
        ...entry,
        command: entry.forwardArguments ? [...entry.command, ...extraArguments] : entry.command,
      }),
    ),
  );

  for (const result of results) {
    if (result.exitCode !== 0 && result.output) log(`\n--- ${result.name} (exit ${result.exitCode}) ---\n${result.output.trimEnd()}`);
  }
  for (const result of results) {
    log(`${result.exitCode === 0 ? "✓" : "✗"} ${result.name}`);
  }
  return results.every((result) => result.exitCode === 0) ? 0 : 1;
}

async function main() {
  process.exitCode = await runGate(TEST_GATE_COMMANDS, process.argv.slice(2));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) await main();
