import { expect, test } from "bun:test";
import tables from "../_vocab/tables.generated.json";
import type { LearningTokenRow } from "./propertyLearning";
import { learningIntroForProperty } from "./propertyLearning";

const propertyTables = tables as Record<string, Record<string, LearningTokenRow[]>>;

test("learningIntroForProperty explains min-width in beginner terms", () => {
  const intro = learningIntroForProperty("sizing", "min-width", [{ class: "min-w:1x", css: "min-width:var(--spacing-1x);" }]);

  expect(intro).toContain("Sets the smallest width an element may shrink to");
  expect(intro).toContain("TeaCSS exposes it through min-w:.");
  expect(intro).toContain("Hover any token to inspect the exact CSS it emits.");
});

test("learningIntroForProperty keeps long prefix lists readable", () => {
  const intro = learningIntroForProperty("borders", "border-width", [
    { class: "border-width:1", css: "border-width:1px;" },
    { class: "border-t-width:1", css: "border-top-width:1px;" },
    { class: "border-r-width:1", css: "border-right-width:1px;" },
    { class: "border-b-width:1", css: "border-bottom-width:1px;" },
    { class: "border-l-width:1", css: "border-left-width:1px;" },
  ]);

  expect(intro).toContain("Sets the thickness of the border line.");
  expect(intro).toContain("TeaCSS exposes it through prefixes such as border-width:, border-t-width:, and border-r-width:.");
  expect(intro).not.toContain("and border-b-width: and related prefixes");
});

test("learningIntroForProperty gives common reference-only pages concrete beginner explanations", () => {
  const cases = [
    ["spacing", "space", "Adds space between sibling children on one axis"],
    ["sizing", "square", "Sets width and height together"],
    ["positioning", "box-sizing", "Chooses whether width and height include padding and border"],
    ["flexbox", "gap", "Sets gutters between grid or flex items"],
    ["typography", "line-clamp", "Limits text to a fixed number of lines"],
    ["backgrounds", "bg-linear", "Builds a linear-gradient background"],
    ["filters", "blur", "Applies a blur filter"],
    ["transforms", "translate", "Moves an element visually"],
  ] as const;

  for (const [category, property, expected] of cases) {
    const rows = propertyTables[category]?.[property] ?? [];
    const intro = learningIntroForProperty(category, property, rows);

    expect(intro).toContain(expected);
    expect(intro).not.toStartWith("Controls CSS ");
  }
});

test("learningIntroForProperty avoids generic fallback copy for every generated property page", () => {
  const generic: string[] = [];

  for (const [category, properties] of Object.entries(propertyTables)) {
    for (const [property, rows] of Object.entries(properties)) {
      const intro = learningIntroForProperty(category, property, rows);
      if (intro.startsWith("Controls CSS ")) generic.push(`${category}/${property}`);
    }
  }

  expect(generic).toEqual([]);
});
