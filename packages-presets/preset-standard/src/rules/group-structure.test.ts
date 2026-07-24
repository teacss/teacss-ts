import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { categories } from "../../../../stories/_vocab/categories";

const rulesDir = "packages-presets/preset-standard/src/rules";
const allowedSupportFiles = new Set(["group-structure.test.ts", "index.ts"]);

function canonicalGroups() {
  return Object.keys(categories);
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

function isDynamicRuleLine(line: string) {
  return /^\[\s*(?:\/|[A-Za-z_$][\w$]*RE\b)/.test(line);
}

function isStaticRuleLine(line: string) {
  return (
    line.includes("makeStaticRules(") ||
    line.includes("makeGlobalStaticRules(") ||
    /^\[\s*["'`]/.test(line) ||
    /^\.{3}\s*constants\.[\w.]+\.map\(/.test(line) ||
    /^\.{3}\s*percentDefaultFilterNames\.flatMap\(percentDefaultFilterRules\)/.test(line) ||
    /^\.{3}\s*MASK_GRADIENTS\.map\(/.test(line) ||
    /^\.{3}\s*(?:\(|\[)/.test(line)
  );
}

function constructedRegExpViolations(file: string) {
  const source = readFileSync(`${rulesDir}/${file}.ts`, "utf8");
  return /\bnew\s+RegExp\s*\(/.test(source) ? [`${file}.ts`] : [];
}

function staticRuleOrderViolations(file: string) {
  const source = readFileSync(`${rulesDir}/${file}.ts`, "utf8");
  const start = source.indexOf(`export const ${file}: Rule<Theme>[] = [`);
  const end = source.indexOf("\n];", start);
  const ruleArraySource = source.slice(start, end === -1 ? source.indexOf(";", start) : end);
  const startLine = source.slice(0, start).split("\n").length;
  const violations: string[] = [];
  let sawDynamicRule = false;
  let openArrayRule = false;

  for (const [index, line] of ruleArraySource.split("\n").entries()) {
    const trimmed = line.trim();
    if (openArrayRule && /^(?:\/|[A-Za-z_$][\w$]*RE\b)/.test(trimmed)) sawDynamicRule = true;
    if (isDynamicRuleLine(trimmed)) sawDynamicRule = true;
    if (sawDynamicRule && isStaticRuleLine(trimmed)) violations.push(`${file}.ts:${startLine + index}`);
    openArrayRule = trimmed === "[";
  }

  return violations;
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

  test("static rules are listed before dynamic fallbacks", () => {
    expect(ruleFiles().flatMap(staticRuleOrderViolations)).toEqual([]);
  });

  test("rule modules use regex literals instead of constructed regex matchers", () => {
    expect(ruleFiles().flatMap(constructedRegExpViolations)).toEqual([]);
  });
});
