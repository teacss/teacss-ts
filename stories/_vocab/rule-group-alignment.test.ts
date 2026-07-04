import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { categories } from "./categories";

type RuleGroup = {
  id: string;
  rules: string[];
};

const taxonomy = readCanonicalRuleGroupsFromCategories();
const canonicalGroupIds = taxonomy.map((group) => group.id);
const categoryEntries = Object.entries(categories);
const categoryIds = categoryEntries.map(([id]) => id);

function readCanonicalRuleGroupsFromCategories(): RuleGroup[] {
  return Object.entries(categories).map(([id]) => ({ id, rules: uniquePropertiesFor(id) }));
}

function uniquePropertiesFor(groupId: string) {
  const seen = new Set<string>();
  const properties: string[] = [];
  for (const group of categories[groupId] ?? []) {
    if (seen.has(group.property)) continue;
    seen.add(group.property);
    properties.push(group.property);
  }
  return properties;
}

function storyFileFor(groupId: string) {
  return `stories/${groupId}/${groupId}.stories.tsx`;
}

function previewStandardOrder() {
  const source = readFileSync(".storybook/preview.tsx", "utf8");
  const standardBlock = source.match(/"standard",\s*\[([\s\S]*?)\]\s*,\s*"shortcuts"/)?.[1];
  if (!standardBlock) throw new Error("Could not find standard storySort order in .storybook/preview.tsx");
  return [...standardBlock.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
}

function previewStartsWithConceptWithoutStarted() {
  const source = readFileSync(".storybook/preview.tsx", "utf8");
  return /order:\s*\[\s*"concept",/.test(source) && !/order:\s*\[[\s\S]*"started"/.test(source);
}

function rulesIndexOrder() {
  const source = readFileSync("packages-presets/preset-standard/src/rules/index.ts", "utf8");
  const rulesBlock = source.match(/export const rules:[\s\S]*?=\s*\[([\s\S]*?)\]\.flat\(1\);/)?.[1];
  if (!rulesBlock) throw new Error("Could not find rules aggregation in preset-standard rules/index.ts");
  return [...rulesBlock.matchAll(/\b([a-z][a-z0-9]*)\b,?/g)].map((match) => match[1]).filter((id) => !["export", "const", "rules"].includes(id));
}

function vocabularyGroupHeadings() {
  const source = readFileSync("docs/knowledge/vocabulary.md", "utf8");
  return [...source.matchAll(/^## ([a-z][a-z0-9-]*)$/gm)].map((match) => match[1]);
}

describe("canonical rule group alignment", () => {
  test("vocabulary categories use canonical group ids in canonical order", () => {
    expect(categoryIds).toEqual(canonicalGroupIds);
  });

  test("vocabulary property pages match canonical rule order", () => {
    const mismatches = taxonomy.flatMap((group) => {
      const actual = uniquePropertiesFor(group.id);
      const expected = group.id === "bases" ? group.rules.filter((rule) => rule !== "condition" && rule !== "responsive") : group.rules;
      return actual.join("\n") === expected.join("\n") ? [] : [`${group.id}\nexpected: ${expected.join(", ")}\nactual:   ${actual.join(", ")}`];
    });

    expect(mismatches).toEqual([]);
  });

  test("each canonical vocabulary group has a matching Storybook section", () => {
    const missing = canonicalGroupIds.filter((groupId) => !existsSync(storyFileFor(groupId)));
    expect(missing).toEqual([]);
  });

  test("Storybook standard sort order is canonical", () => {
    expect(previewStandardOrder()).toEqual(canonicalGroupIds);
  });

  test("Storybook top-level sort starts with concept and has no started group", () => {
    expect(previewStartsWithConceptWithoutStarted()).toBe(true);
  });

  test("vocabulary docs use canonical group headings in canonical order", () => {
    expect(vocabularyGroupHeadings()).toEqual(canonicalGroupIds);
  });

  test("presetStandard aggregates canonical rule exports in canonical order", () => {
    expect(rulesIndexOrder()).toEqual(canonicalGroupIds);
  });
});
