import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import tables from "./tables.generated.json";

// Guards the per-property gallery against silent drift: every property page must
// be non-empty, and each category's story exports must name the data's property
// keys. A renamed/added property in categories.ts that isn't reflected in the
// story file would otherwise yield a missing or empty page with no error.

const data = tables as Record<string, Record<string, { class: string; css: string }[]>>;
const extraStoryNamesByCategory: Record<string, string[]> = {
  bases: ["condition", "responsive"],
};

const storyFile = (category: string) => `stories/${category}/${category}.stories.tsx`;

describe("vocab gallery data ↔ stories", () => {
  test("no empty property pages", () => {
    const empty = Object.entries(data).flatMap(([c, pages]) =>
      Object.entries(pages)
        .filter(([, rows]) => rows.length === 0)
        .map(([p]) => `${c}/${p}`),
    );
    expect(empty).toEqual([]);
  });

  for (const [category, pages] of Object.entries(data)) {
    test(`${category}: story exports match property keys`, () => {
      const src = readFileSync(storyFile(category), "utf8");
      const names = new Set([...src.matchAll(/name:\s*"([^"]+)"/g)].map((m) => m[1]));
      names.delete("demo");
      expect([...names].sort()).toEqual([...Object.keys(pages), ...(extraStoryNamesByCategory[category] ?? [])].sort());
    });
  }
});
