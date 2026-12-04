import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("tree branches use logical indentation and a panel-edge line", async () => {
  const { css, matched } = await generator.generate("tree tree-branch tree-item tree-row tree-label tree-spacer tree-icon", { preflights: false });
  expect(matched.size).toEqual(7);
  expect(css.includes("margin-inline-start:")).toEqual(true);
  expect(css.includes("padding-inline-start:")).toEqual(true);
  expect(css.includes("border-inline-start-width:1px")).toEqual(true);
  expect(css.includes("overflow-wrap:anywhere")).toEqual(true);
  expect(css.includes(".tree-branch{border-color:var(--color-neutral-500);}")).toEqual(true);
});

test("tree disclosure and chevron read only their direct owner", async () => {
  const { css, matched } = await generator.generate("tree-disclosure tree-summary tree-chevron", { preflights: false });
  expect(matched.size).toEqual(3);
  expect(css.includes(".tree-disclosure:not([open]) > *:not(summary)")).toEqual(true);
  expect(css.includes("details[open] > summary.tree-summary > .tree-chevron")).toEqual(true);
  expect(css.includes("details:not([open]) > summary.tree-summary > .tree-chevron:dir(rtl)")).toEqual(true);
  expect(css.includes("prefers-reduced-motion: no-preference")).toEqual(true);
  expect(css.includes("outline-style:solid")).toEqual(true);
});
