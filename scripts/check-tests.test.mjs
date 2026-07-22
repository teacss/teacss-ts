import { expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const gatePath = resolve("scripts/check-tests.mjs");

it("rejects parameterized tests marked with .only", () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-test-gate-"));

  try {
    const packageDir = join(root, "packages-engine", "example");
    mkdirSync(packageDir, { recursive: true });
    writeFileSync(join(packageDir, "example.test.ts"), 'import { expect, test } from "bun:test";\ntest.only.each([[1]])("value %s", (value) => expect(value).toEqual(1));\n');

    const result = spawnSync("node", [gatePath], { cwd: root, encoding: "utf8" });

    expect({ status: result.status, reportedOnly: `${result.stdout}${result.stderr}`.includes("example: committed .only") }).toEqual({ status: 1, reportedOnly: true });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("lets the native Cargo workspace rely on Rust tests", () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-test-gate-"));

  try {
    const packageDir = join(root, "packages-engine", "native");
    mkdirSync(packageDir, { recursive: true });
    writeFileSync(join(packageDir, "Cargo.toml"), '[package]\nname = "teacss-native-node"\nversion = "0.3.0"\n');
    writeFileSync(join(packageDir, "package.json"), '{"name":"@teacss/native","private":true}\n');

    const result = spawnSync("node", [gatePath], { cwd: root, encoding: "utf8" });

    expect({ status: result.status, output: `${result.stdout}${result.stderr}` }).toEqual({
      status: 0,
      output: "✓ all 0 TypeScript packages have real, asserting tests\n",
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
