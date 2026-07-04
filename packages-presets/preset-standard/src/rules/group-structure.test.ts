import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const rulesDir = "packages-presets/preset-standard/src/rules";
const allowedSupportFiles = new Set(["group-structure.test.ts", "index.ts", "tw4-gaps.test.ts"]);

function canonicalGroups() {
  const source = readFileSync("docs/knowledge/rule-groups.md", "utf8");
  const tree = source.match(/```txt\n([\s\S]*?)```/)?.[1];
  if (!tree) throw new Error("Could not find rule group tree in docs/knowledge/rule-groups.md");
  return tree
    .split("\n")
    .map((line) => line.match(/^([a-z][a-z0-9-]*)\/\s*(?:#.*)?$/)?.[1])
    .filter((group): group is string => Boolean(group));
}

function ruleFiles() {
  return readdirSync(rulesDir)
    .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts") && file !== "index.ts")
    .map((file) => file.replace(/\.ts$/, ""))
    .sort();
}

function ruleTestFiles() {
  return readdirSync(rulesDir)
    .filter((file) => file.endsWith(".test.ts") && !allowedSupportFiles.has(file))
    .map((file) => file.replace(/\.test\.ts$/, ""))
    .sort();
}

function rulesIndexImports() {
  const source = readFileSync(`${rulesDir}/index.ts`, "utf8");
  return [...source.matchAll(/from "\.\/([^"]+)"/g)].map((match) => match[1]).sort();
}

describe("rule file structure", () => {
  const groups = canonicalGroups().sort();

  test("rule modules are named after canonical Storybook groups", () => {
    expect(ruleFiles()).toEqual(groups);
  });

  test("rule tests are named after canonical Storybook groups", () => {
    expect(ruleTestFiles()).toEqual(groups);
  });

  test("rules/index.ts imports canonical group modules only", () => {
    expect(rulesIndexImports()).toEqual(groups);
  });

  test("every canonical rule module exports its matching group", () => {
    const missingExports = canonicalGroups().filter((group) => {
      const file = `${rulesDir}/${group}.ts`;
      if (!existsSync(file)) return true;
      return !readFileSync(file, "utf8").includes(`export const ${group}: Rule<Theme>[]`);
    });

    expect(missingExports).toEqual([]);
  });
});
