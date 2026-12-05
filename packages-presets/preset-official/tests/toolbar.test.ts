import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("toolbar confines horizontal overflow on its panel surface and leaves focus to consumers", async () => {
  const { css, matched } = await generator.generate("toolbar", { preflights: false });
  expect(matched.has("toolbar")).toEqual(true);
  expect(css.includes("display:flex")).toEqual(true);
  expect(css.includes("flex-direction:row")).toEqual(true);
  expect(css.includes("min-inline-size:0;")).toEqual(true);
  expect(css.includes("overflow-x:auto")).toEqual(true);
  expect(css.includes("scroll-padding:calc(var(--spacing) * 1)")).toEqual(true);
  expect(css).toContain("border-color:var(--color-neutral-500)");
  expect(css).toContain("background-color:var(--color-neutral-100)");
  expect(css.includes("outline:none")).toEqual(false);
});

test("toolbar groups keep their intrinsic control widths", async () => {
  const { css, matched } = await generator.generate("toolbar-group", { preflights: false });
  expect(matched.has("toolbar-group")).toEqual(true);
  expect(css.includes("display:flex")).toEqual(true);
  expect(css.includes("flex-shrink:0")).toEqual(true);
  expect(css.includes("gap:calc(var(--spacing) * 0.5)")).toEqual(true);
});

test("vertical toolbar requires its base and does not reverse DOM order", async () => {
  const { css, matched } = await generator.generate("toolbar--vertical", { preflights: false });
  expect(matched.has("toolbar--vertical")).toEqual(true);
  expect(css.includes(".toolbar.toolbar--vertical{")).toEqual(true);
  expect(css.includes("flex-direction:column")).toEqual(true);
  expect(css.includes("align-items:stretch")).toEqual(true);
  expect(css.includes("overflow-x:visible")).toEqual(true);
  expect(css.includes("reverse")).toEqual(false);
});

test("toolbar separators change logical border axes only for their direct owner", async () => {
  const { css, matched } = await generator.generate("toolbar-separator toolbar--vertical", { preflights: false });
  expect(matched.has("toolbar-separator")).toEqual(true);
  expect(css.includes("border-inline-start-width:1px")).toEqual(true);
  expect(css.includes(":where(.toolbar--vertical)>.toolbar-separator{")).toEqual(true);
  expect(css.includes("border-inline-start-width:0px")).toEqual(true);
  expect(css.includes("border-block-start-width:1px")).toEqual(true);
  expect(css.includes(".toolbar.toolbar--vertical .toolbar-separator")).toEqual(false);
  expect(css.includes("flex-basis:1px")).toEqual(true);
  expect(css.includes("pointer-events:none")).toEqual(true);
  expect(css.includes(".toolbar-separator{border-color:var(--color-neutral-500);")).toEqual(true);
});

test("toolbar specimen owns focus scrolling and keeps native control semantics", () => {
  const story = readFileSync(new URL("../../../stories/official/components/toolbar.stories.tsx", import.meta.url), "utf8");
  expect(story.includes("<fieldset")).toEqual(true);
  expect(story.includes("onFocusCapture=")).toEqual(true);
  expect(story.includes('scrollIntoView({ block: "nearest", inline: "nearest" })')).toEqual(true);
  expect(story.includes('role="toolbar"')).toEqual(false);
});

test("edge modifiers square a docked toolbar and keep only the line toward the content (teacss-rs #929)", async () => {
  const kept = { "block-start": "block-end", "block-end": "block-start", "inline-start": "inline-end", "inline-end": "inline-start" } as const;
  for (const [edge, line] of Object.entries(kept)) {
    const others = ["block-start", "block-end", "inline-start", "inline-end"].filter((side) => side !== line);
    const { css } = await generator.generate(`toolbar--${edge}`, { preflights: false, minify: true });
    expect(css).toEqual(`.toolbar--${edge}{border-${line}-width:1px;${others.map((side) => `border-${side}-width:0px;`).join("")}border-radius:0;}`);
  }
});

test("edge modifiers come after the toolbar's own border width and radius, in any input order", async () => {
  for (const edge of ["block-start", "block-end", "inline-start", "inline-end"]) {
    const { css } = await generator.generate(`toolbar--${edge} toolbar`, { preflights: false, minify: true });
    const base = { width: css.search(/\.toolbar\{[^}]*border-width:1px/u), radius: css.search(/\.toolbar\{[^}]*border-radius:var\(--radius-4x\)/u) };
    const docked = { width: css.indexOf(`.toolbar--${edge}{`), radius: css.search(new RegExp(`\\.toolbar--${edge}\\{[^}]*border-radius:0`, "u")) };
    expect(Math.min(base.width, base.radius, docked.width, docked.radius)).toBeGreaterThan(-1);
    expect(docked.width).toBeGreaterThan(base.width);
    expect(docked.radius).toBeGreaterThan(base.radius);
  }
});
