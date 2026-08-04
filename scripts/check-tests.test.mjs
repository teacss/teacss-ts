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
    writeFileSync(join(packageDir, "package.json"), '{ "name": "example" }\n');
    writeFileSync(join(packageDir, "example.test.ts"), 'import { expect, test } from "bun:test";\ntest.only.each([[1]])("value %s", (value) => expect(value).toEqual(1));\n');

    const result = spawnSync("node", [gatePath], { cwd: root, encoding: "utf8" });

    expect({ status: result.status, reportedOnly: `${result.stdout}${result.stderr}`.includes("example: committed .only") }).toEqual({ status: 1, reportedOnly: true });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("ignores stale package directories without a package manifest", () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-test-gate-"));

  try {
    const packageDir = join(root, "packages-engine", "example");
    mkdirSync(packageDir, { recursive: true });
    writeFileSync(join(packageDir, "package.json"), '{ "name": "example" }\n');
    writeFileSync(join(packageDir, "example.test.ts"), 'import { expect, test } from "bun:test";\ntest("value", () => expect(1).toEqual(1));\n');
    mkdirSync(join(root, "packages-engine", "stale-rename", "dist"), { recursive: true });

    const result = spawnSync("node", [gatePath], { cwd: root, encoding: "utf8" });

    expect({ status: result.status, mentionsStale: `${result.stdout}${result.stderr}`.includes("stale-rename") }).toEqual({ status: 0, mentionsStale: false });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
