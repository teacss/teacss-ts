import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("tab groups bound their column so overflowing tab strips can scroll", async () => {
  const { css } = await generator.generate("tab-group tab-list tab-content", { preflights: false });
  expect(css).toMatch(/\.tab-group\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
  expect(css).toMatch(/\.tab-list\{[^}]*overflow-x:auto/);
});

test("conditional tab groups retain the same bounded track", async () => {
  const { css } = await generator.generate("tab-group@sm", { preflights: false });
  expect(css).toMatch(/@media \(min-width: 768px\)/);
  expect(css).toMatch(/\.tab-group\\@sm\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
});
