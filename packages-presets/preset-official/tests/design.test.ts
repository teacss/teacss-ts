import { expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

test("Official installs design defaults without requiring a component class", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as never, presetOfficial()] });
  const css = (await generator.generate("")).getLayers();
  expect(css.includes("--color-neutral:var(--color-gray-300)")).toEqual(true);
  expect(css.includes("--color-success-background:var(--color-jade-150)")).toEqual(true);
  expect(css.includes("--duration-1x:150ms")).toEqual(true);
  expect(css.includes("--radius-md:")).toEqual(false);
  expect(css.includes("@media (min-width:768px)")).toEqual(true);
});

test("Standard alone does not install Official roles", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as never] });
  expect((await generator.generate("")).getLayers().includes("--color-neutral:")).toEqual(false);
});

test("on-demand preflight retains design palette dependencies and custom mode selectors", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: "on-demand", modeSelectors: { dark: ".night" } }) as never, presetOfficial()] });
  const css = (await generator.generate("bg-color:$color-neutral h:$size-control-2x")).getLayers();
  expect(css.includes("--color-neutral:var(--color-gray-300)")).toEqual(true);
  expect(css.includes("--color-gray-300:")).toEqual(true);
  expect(css.includes("--spacing:")).toEqual(true);
  expect(css.includes(".night")).toEqual(true);
  expect(css.includes("--color-success-background:")).toEqual(false);
});

test("custom roles and control sizes override defaults across modes and density", async () => {
  const generator = await createGenerator<Theme>({
    presets: [presetStandard() as never, presetOfficial()],
    theme: { semanticColors: { neutral: "var(--color-sage-300)" }, breakpoint: { sm: "900px" }, preflightBase: { "--size-control-2x": "44px" } },
  });
  const css = (await generator.generate("")).getLayers();
  expect(css.includes("--color-neutral:var(--color-gray-300)")).toEqual(false);
  expect(css.includes("--color-neutral:var(--color-sage-300)")).toEqual(true);
  expect(css.includes("@media (min-width:900px)")).toEqual(true);
  expect(css.includes("--size-control-2x:44px")).toEqual(true);
  expect(css.includes("--size-control-2x:calc(var(--spacing) * 8)")).toEqual(false);
});
