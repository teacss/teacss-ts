import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { ruleGroups } from ".";

const rulesDir = "packages-presets/preset-standard/src/rules";
const allowedSupportFiles = new Set(["group-structure.test.ts", "index.ts"]);

function canonicalGroups() {
  return ruleGroups.map(([name]) => name);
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

function constructedRegExpViolations(file: string) {
  const source = readFileSync(`${rulesDir}/${file}.ts`, "utf8");
  return /\bnew\s+RegExp\s*\(/.test(source) ? [`${file}.ts`] : [];
}

describe("rule file structure", () => {
  const groups = canonicalGroups().sort();

  test("keeps the cascade-sensitive rule-group order", () => {
    expect(canonicalGroups()).toEqual([
      "bases",
      "spacing",
      "sizing",
      "layouts",
      "flexbox",
      "grids",
      "alignments",
      "gutters",
      "containments",
      "tables",
      "publishing",
      "wrapping",
      "overflows",
      "scrolling",
      "scrollbars",
      "fonts",
      "typography",
      "decorations",
      "contents",
      "speech",
      "gradients",
      "backgrounds",
      "borders",
      "outlines",
      "dividers",
      "shadows",
      "graphics",
      "svgs",
      "filters",
      "compositing",
      "masking",
      "transforms",
      "motions",
      "transitions",
      "animations",
      "adjustments",
      "navigations",
    ]);
  });

  test("rule modules match the ordered rule-group manifest", () => {
    expect(ruleFiles()).toEqual(groups);
  });

  test("rule tests match the ordered rule-group manifest", () => {
    expect(ruleTestFiles()).toEqual(groups);
  });

  test("rules/index.ts imports manifest group modules only", () => {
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

  test("rule modules use regex literals instead of constructed regex matchers", () => {
    expect(ruleFiles().flatMap(constructedRegExpViolations)).toEqual([]);
  });
});
