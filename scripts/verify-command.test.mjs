import { describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("verify command", () => {
  it("typechecks both workspace sources and the Inspector browser client", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.scripts.typecheck).toEqual("bunx tsc -p tsconfig.json --noEmit && bunx tsc -p packages-integrations/inspector/client/tsconfig.json --noEmit");
  });

  it("runs the full test command once without preparation side work and keeps rule tests as a focused shortcut", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const verifySteps = manifest.scripts.verify.split(" && ");

    expect(verifySteps.filter((step) => step === "bun run test")).toEqual(["bun run test"]);
    expect(verifySteps.includes("bun run test:rules")).toEqual(false);
    expect(manifest.scripts.test).toEqual("node scripts/check-tests.mjs && bun run check:generated && bun run scripts/check-demo-classes.mjs && bun test --only-failures");
    expect(manifest.scripts["test:prepare"]).toEqual(undefined);
    expect(manifest.scripts["test:rules"]).toEqual("bun test --only-failures packages-presets/preset-standard");
  });

  it("keeps assertion diagnostics when the compact reporter sees a failure", () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-test-reporter-"));
    const testFile = join(directory, "failure.test.ts");
    writeFileSync(testFile, 'import { expect, test } from "bun:test";\ntest("keeps assertion details", () => expect(1).toEqual(2));\n');

    try {
      const result = spawnSync("bun", ["test", "--only-failures"], { cwd: directory, encoding: "utf8" });
      const output = `${result.stdout}${result.stderr}`;

      expect(result.status).toEqual(1);
      expect(output.includes("(fail) keeps assertion details")).toEqual(true);
      expect(output.includes("Expected: 2")).toEqual(true);
      expect(output.includes("Received: 1")).toEqual(true);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
