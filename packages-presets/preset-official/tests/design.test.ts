import { expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";
import { designColors } from "../src/design";

test("Official installs design defaults without requiring a component class", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as never, presetOfficial()] });
  const css = (await generator.generate("")).getLayers();
  expect(css.includes("--color-neutral:var(--color-neutral-900)")).toEqual(true);
  expect(css.includes("--color-success-background:var(--color-success-150)")).toEqual(true);
  expect(css.includes("--duration-1x:")).toEqual(false);
  expect(css.includes("--size-control-2x:")).toEqual(false);
  expect(css.includes("--focus-width:")).toEqual(false);
  expect(presetOfficial().theme?.preflightBase).toEqual(undefined);
  expect(presetOfficial().preflights).toEqual(undefined);
  expect(css.includes("--radius-md:")).toEqual(false);
  expect(css.includes("@media (min-width:768px)")).toEqual(false);
});

test("Standard alone does not install Official roles", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as never] });
  expect((await generator.generate("")).getLayers().includes("--color-neutral:")).toEqual(false);
});

test("on-demand preflight retains design palette dependencies and custom mode selectors", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: "on-demand", modeSelectors: { dark: ".night" } }) as never, presetOfficial()] });
  const css = (await generator.generate("bg-color:$color-neutral")).getLayers();
  expect(css.includes("--color-neutral:var(--color-neutral-900)")).toEqual(true);
  expect(css.includes("--color-sage-900:")).toEqual(true);
  expect(css.includes(".night")).toEqual(true);
  expect(css.includes("--color-success-background:")).toEqual(false);
});

test("custom semantic colors override defaults across modes", async () => {
  const generator = await createGenerator<Theme>({
    presets: [presetStandard() as never, presetOfficial()],
    theme: { semanticColors: { neutral: "var(--color-sage-300)" } },
  });
  const css = (await generator.generate("")).getLayers();
  expect(css.includes("--color-neutral:var(--color-neutral-900)")).toEqual(false);
  expect(css.includes("--color-neutral:var(--color-sage-300)")).toEqual(true);
});

test("Official owns exactly forty semantic uses and keeps role defaults independent", async () => {
  expect(Object.keys(designColors)).toHaveLength(40);
  for (const [name, value] of Object.entries(designColors)) {
    if (name !== "backdrop") expect(value).toMatch(/^var\(--color-(primary|neutral|success|warning|failure|general)-[0-9]+\)$/);
  }
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as never, presetOfficial()] });
  expect((generator.config.theme as Theme).colors?.primary?.["150"]).toBe("var(--color-gold-150)");
  expect((generator.config.theme as Theme).colors?.neutral?.["150"]).toBe("var(--color-sage-150)");
});
