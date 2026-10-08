import { expect, test } from "bun:test";
import { createGenerator, mergeConfigs } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { configuredRolePalettes } from "../../../packages-presets/preset-standard/src/role-palettes";
import { resolveEntryConfig } from "./resolveEntryConfig";

const entry = (list = "") => resolveEntryConfig(`@presets "standard"; ${list}`, import.meta.dir);

test("CSS candidates travel outside theme across config merges and prepared commits", async () => {
  const red = (await entry('@primary "red,red";')).config;
  expect(Object.hasOwn(red.theme ?? {}, "rolePalettes")).toBe(false);
  const generator = await createGenerator(mergeConfigs([red, { theme: { spacing: { probe: "3px" } } }]));
  expect(configuredRolePalettes(generator.config)).toEqual([["primary", "red"]]);
  const blue = await generator.prepareConfig((await entry('@primary "blue";')).config);
  expect(configuredRolePalettes(generator.config)).toEqual([["primary", "red"]]);
  generator.commitConfig(blue);
  expect(configuredRolePalettes(generator.config)).toEqual([["primary", "blue"]]);
  await generator.setConfig((await entry()).config);
  expect(configuredRolePalettes(generator.config)).toEqual([]);
  const isolated = await createGenerator(red);
  expect(configuredRolePalettes(isolated.config)).toEqual([["primary", "red"]]);
});

test("legacy rolePalettes is rejected after hooks and on prepared commit", async () => {
  for (const theme of [{ rolePalettes: {} }, { modes: { dark: { rolePalettes: {} } } }]) {
    await expect(createGenerator({ presets: [presetStandard()], theme })).rejects.toThrow("rolePalettes was removed");
  }
  const config = (await entry('@primary "red";')).config;
  await expect(
    createGenerator({
      ...config,
      configResolved(config) {
        Object.assign(config.theme, { rolePalettes: {} });
      },
    }),
  ).rejects.toThrow("rolePalettes was removed");
  const generator = await createGenerator(config);
  const prepared = await generator.prepareConfig(config);
  Object.assign(prepared.config.theme, { rolePalettes: {} });
  expect(() => generator.commitConfig(prepared)).toThrow("rolePalettes was removed");
  expect(configuredRolePalettes(generator.config)).toEqual([["primary", "red"]]);
});

test("candidates use built-in identity and validate effective preflight references", async () => {
  const custom = [100, 150, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950].map((step) => `--color-brand-${step}:red;`).join("");
  await expect(entry(`@primary "brand"; @custom {${custom}}`)).rejects.toThrow("built-in physical palette");
  const config = (await entry('@primary "red";')).config;
  await expect(createGenerator({ ...config, theme: { preflightBase: { "--color-red-900": "var(--intermediate)", "--intermediate": "var(--unknown,var(--color-primary-900))" } } })).rejects.toThrow("references role variable");
  await expect(createGenerator({ ...config, theme: { defaultMode: "dark", modes: { dark: { colors: { red: { 900: "var(--color-primary-900)" } } } } } })).resolves.toBeDefined();
  await expect(createGenerator({ ...config, theme: { preflightBase: { "--color-red-900": "" } } })).rejects.toThrow("all 12");
  // `000` is optional, but a declared one may not cycle back through its role.
  await expect(createGenerator({ ...config, theme: { colors: { red: { "000": "var(--color-primary-000)" } } } })).rejects.toThrow("references role variable");
  await expect(createGenerator({ ...config, theme: { modes: { dark: { colors: { red: { "000": "var(--color-primary-000)" } } } } } })).rejects.toThrow("references role variable");
});

test("ink and gray are independent selectable palettes and lists do not replace defaults", async () => {
  const config = (await entry('@primary "gray,ink"; @neutral "sage,gray";')).config;
  const generator = await createGenerator(config);
  expect(configuredRolePalettes(generator.config)).toEqual([
    ["primary", "gray"],
    ["primary", "ink"],
    ["neutral", "gray"],
    ["neutral", "sage"],
  ]);
  const { css } = await generator.generate("bg-color:primary-800 text-color:neutral-950");
  const base = css.match(/:where\(html\)\{([^}]*)\}/)?.[1];
  expect(base).toContain("--color-primary-800:var(--color-ink-800)");
  expect(base).toContain("--color-neutral-950:var(--color-gray-950)");
  expect(css).toContain(':where(html[data-css-primary="gray"]){--color-primary-800:var(--color-gray-800)');
  expect(css).toContain(':where(html[data-css-primary="ink"]){--color-primary-800:var(--color-ink-800)');
  expect(css).toContain(':where(html[data-css-neutral="sage"]){--color-neutral-950:var(--color-sage-950)');
  await expect(entry('@primary "black";')).rejects.toThrow("built-in physical palette");
});

test("ink candidates require complete physical steps without role references in either mode", async () => {
  const config = (await entry('@primary "ink";')).config;
  await expect(createGenerator({ ...config, theme: { preflightBase: { "--color-ink-800": "" } } })).rejects.toThrow("all 12");
  await expect(createGenerator({ ...config, theme: { modes: { dark: { colors: { ink: { 850: "initial" } } } } } })).rejects.toThrow("all 12");
  await expect(createGenerator({ ...config, theme: { modes: { dark: { colors: { ink: { 800: "var(--color-primary-800)" } } } } } })).rejects.toThrow("references role variable");
});

test("candidate validation resolves escaped intermediate custom-property names", async () => {
  const config = (await entry('@primary "blue";')).config;
  await expect(createGenerator({ ...config, theme: { preflightBase: { "--color-blue-900": String.raw`var(--bridge\.tone)`, [String.raw`--bridge\.tone`]: "var(--color-primary-900)" } } })).rejects.toThrow("references role variable");
});

test("candidate validation follows the emitted private variable prefix", async () => {
  const config = (await entry('@primary "blue";')).config;
  await expect(createGenerator({ ...config, presets: [presetStandard({ variablePrefix: "app-" }), ...config.presets!], theme: { preflightBase: { "--color-blue-900": "var(--T-bridge)", "--app-bridge": "var(--color-primary-900)" } } })).rejects.toThrow("references role variable");
});

test("mode patches override escaped base spellings before candidate validation", async () => {
  const config = (await entry('@primary "blue";')).config;
  await expect(createGenerator({ ...config, theme: { preflightBase: { [String.raw`--\63 olor-blue-900`]: "blue" }, modes: { dark: { colors: { blue: { 900: "var(--color-primary-900)" } } } } } })).rejects.toThrow("references role variable");
});

test("programmatic reloads replace complete entry snapshots while reusing unrelated options", async () => {
  const red = (await entry('@primary "red"; @custom { --spacing-probe:3px; }')).config;
  const blue = (await entry('@primary "blue";')).config;
  const cleared = (await entry()).config;
  const extensions = { safelist: ["p:4"] };
  const generator = await createGenerator(mergeConfigs([red, extensions]));
  for (const [snapshot, palette] of [
    [blue, "blue"],
    [cleared, undefined],
    [red, "red"],
  ] as const) {
    // An entry is a complete replacement, not an overlay on its predecessor.
    await generator.setConfig(mergeConfigs([{ ...snapshot }, extensions]));
    const result = await generator.generate(["bg-color:primary-900", "p:$spacing-probe"]);
    expect(result.matched.has("p:4")).toBe(true);
    expect(result.css.includes('[data-css-primary="red"]')).toBe(palette === "red");
    expect(result.css.includes('[data-css-primary="blue"]')).toBe(palette === "blue");
    expect(result.css.includes("--spacing-probe:3px")).toBe(palette === "red");
  }
  const independent = await createGenerator(blue);
  expect(configuredRolePalettes(independent.config)).toEqual([["primary", "blue"]]);
  expect(configuredRolePalettes(generator.config)).toEqual([["primary", "red"]]);
});
