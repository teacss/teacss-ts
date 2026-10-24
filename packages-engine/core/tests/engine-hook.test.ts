import { expect, it } from "bun:test";
import { join } from "node:path";

// The engine-hook cases stub `@teacss/engine/facade` with `mock.module`, which Bun keeps for the
// whole process; a child process keeps the stubs away from the other core test files.
for (const file of ["engine-hook.isolated.ts", "engine-default-auto.isolated.ts"]) {
  it(`passes ${file} in an isolated bun test process`, () => {
    const result = Bun.spawnSync([process.execPath, "test", join(import.meta.dir, file)], { stdout: "pipe", stderr: "pipe" });
    const output = `${result.stdout.toString()}${result.stderr.toString()}`;
    expect({ exitCode: result.exitCode, output }).toEqual({ exitCode: 0, output: expect.stringMatching(/\b[1-9]\d* pass\b[\s\S]*\b0 fail\b/) });
  }, 60_000);
}
