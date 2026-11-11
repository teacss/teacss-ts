import { expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const gatePath = resolve("scripts/check-tests.mjs");

function checkFixture(source, filename = "example.test.ts", extraFiles = {}) {
  const root = mkdtempSync(join(tmpdir(), "teacss-test-gate-"));
  try {
    const packageDir = join(root, "packages-engine", "example");
    mkdirSync(packageDir, { recursive: true });
    writeFileSync(join(packageDir, "package.json"), '{ "name": "example" }\n');
    writeFileSync(join(packageDir, filename), source);
    for (const [path, text] of Object.entries(extraFiles)) {
      mkdirSync(join(root, path, ".."), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    const result = spawnSync("node", [gatePath], { cwd: root, encoding: "utf8" });
    return { status: result.status, output: `${result.stdout}${result.stderr}` };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

it.each(['test.skip("value", () => expect(1).toEqual(1));', 'describe.skip("suite", () => { test("value", () => expect(1).toEqual(1)); });', 'describe.todo("suite", () => { assertRule("p:4", "css"); });'])("rejects skipped-only coverage: %s", (source) => {
  expect(checkFixture(source).status).toEqual(1);
});

it("does not count assertions in comments, strings, or skipped tests as live coverage", () => {
  const result = checkFixture(`
    // expect(1).toEqual(1);
    const example = 'assertRule("p:4", "css")';
    test("empty", () => {});
    test.skip("old", () => expect(1).toEqual(1));
  `);
  expect(result.status).toEqual(1);
  expect(result.output).toContain("no assertions");
});

it("ignores focus syntax inside fixture strings and comments", () => {
  expect(
    checkFixture(`
    // test.only("example", () => {});
    const source = 'describe.only("example", () => {})';
    test.each([1])("value", (value) => expect (value).toEqual(1));
  `).status,
  ).toEqual(0);
});

it("follows renamed and namespace Bun test imports", () => {
  expect(checkFixture('import { test as check, expect as verify } from "bun:test"; check.only("value", () => verify(1).toEqual(1));').status).toEqual(1);
  expect(checkFixture('import { test as check, expect as verify } from "bun:test"; check("value", () => verify(1).toEqual(1));').status).toEqual(0);
  expect(checkFixture('import * as suite from "bun:test"; suite.test["only"]("value", () => suite.expect(1).toEqual(1));').status).toEqual(1);
  expect(checkFixture('import * as suite from "bun:test"; suite.test("value", () => suite.expect(1).toEqual(1));').status).toEqual(0);
}, 30_000);

it("requires a test declaration as well as an assertion", () => {
  expect(checkFixture("expect(1).toEqual(1);").status).toEqual(1);
});

it("preserves direct assertion helpers and mixed live/skipped suites", () => {
  expect(checkFixture('describe("rules", () => { assertRule("p:4", "css"); });').status).toEqual(0);
  expect(checkFixture('test.skip("old", () => {}); test("current", () => expect(1).toEqual(1));').status).toEqual(0);
});

it.each(["example.test.mjs", "example.spec.ts", "example_test.jsx"])("checks executable Bun test filename %s", (filename) => {
  expect(checkFixture('test.only("focused", () => expect(1).toEqual(1));', filename).output).toContain("committed .only");
  expect(checkFixture('test("value", () => expect(1).toEqual(1));', filename).status).toEqual(0);
});

it("rejects focused tests in scripts and stories outside packages", () => {
  const result = checkFixture('test("value", () => expect(1).toEqual(1));', undefined, {
    "scripts/gate.test.mjs": 'test.only("focused", () => expect(1).toEqual(1));',
    "stories/page.test.tsx": 'describe.only.each([1])("focused", () => {});',
  });
  expect(result.status).toEqual(1);
  expect(result.output).toContain("scripts/gate.test.mjs: committed .only");
  expect(result.output).toContain("stories/page.test.tsx: committed .only");
});

it("checks build-named directories that Bun also discovers", () => {
  const source = 'test.only("focused", () => expect(1).toEqual(1));';
  const result = checkFixture('test("value", () => expect(1).toEqual(1));', undefined, Object.fromEntries(["build", "dist", "output", "storybook-static"].map((directory) => [`${directory}/example.test.js`, source])));
  expect(result.status).toEqual(1);
  for (const directory of ["build", "dist", "output", "storybook-static"]) expect(result.output).toContain(`${directory}/example.test.js: committed .only`);
});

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
