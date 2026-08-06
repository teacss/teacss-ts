import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveEntryConfig } from "./resolveEntryConfig";

const here = import.meta.dir;

const ENTRY = `
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@source "!./src/**/*.stories.tsx";
@custom {
  --color-brand-500: #0f766e;
  --totally-random: 1;
}
@recipe btn { @apply d:inline-flex p:4; }
@teacss;
`;

describe("resolveEntryConfig", () => {
  test("entry → UserConfig (presets, content, theme) + diagnostics", async () => {
    const { config, unknown, hasTeacss } = await resolveEntryConfig(ENTRY, here);

    expect(config.presets?.length).toBe(1);
    expect(config.content?.filesystem).toEqual(["./src/**/*.{ts,tsx}", "!./src/**/*.stories.tsx"]);
    expect((config.theme as any).colors.brand["500"]).toBe("#0f766e"); // @custom registered
    expect(config.shortcuts).toBeUndefined();
    expect(unknown).toEqual(["--totally-random"]); // unregistered var surfaced
    expect(hasTeacss).toBe(true);
  });

  test("the resolved config drives a generator: bg-color:brand-500 resolves to the registered var", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(ENTRY, here);
    const gen = await createGenerator(config);
    const css = (await gen.generate("bg-color:brand-500", { preflights: false, minify: true })).css;
    expect(css).toContain("var(--color-brand-500)");
  });

  test("the resolved config supports an @custom inset-shadow theme value", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(
      `
@preset "@teacss/preset-standard";
@custom { --inset-shadow-soft: inset 0 2px 4px #0003; }
@teacss;
`,
      here,
    );
    const gen = await createGenerator(config);
    const result = await gen.generate("inset-shadow:soft", { preflights: false, minify: true });

    expect(result.getLayer("utilities")).toEqual(".inset-shadow\\:soft{--T-inset-shadow:inset 0 2px 4px var(--T-inset-shadow-color, #0003);box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);}");
  });

  test("@shortcut registers a scoped-fragment shortcut that composes under conditions", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(
      `
@preset "@teacss/preset-standard";
@shortcut popup-surface "p:1 bg-color:gray-200@hover";
@teacss;
`,
      here,
    );

    expect(config.shortcuts).toEqual({ "popup-surface": "p:1 bg-color:gray-200@hover" });

    const gen = await createGenerator(config);
    const css = String((await gen.generate(["popup-surface@[&::picker(select)]"], { preflights: false, minify: true })).css);
    expect(css).toContain("::picker(select){padding:calc(var(--spacing) * 1);}");
    expect(css).toContain(":hover::picker(select){background-color:var(--color-gray-200);}");
  });

  test("later @shortcut declarations of the same name win", async () => {
    const { config } = await resolveEntryConfig(`@shortcut a "p:1";\n@shortcut a "p:2";\n@teacss;`, here);
    expect(config.shortcuts).toEqual({ a: "p:2" });
  });

  test("@safelist splits quoted token lists and expands group syntax", async () => {
    const { config } = await resolveEntryConfig(
      `
@preset "@teacss/preset-standard";
@safelist "bg-color:red-500 p:4@hover";
@safelist "{m:2;text-color:white}@md";
@teacss;
`,
      here,
    );
    expect(config.safelist).toEqual(["bg-color:red-500", "p:4@hover", "m:2@md", "text-color:white@md"]);
  });

  test("@safelist collapses duplicate tokens across directives", async () => {
    const { config } = await resolveEntryConfig(`@safelist "p:1 p:1";\n@safelist "p:1 m:2";\n@teacss;`, here);
    expect(config.safelist).toEqual(["p:1", "m:2"]);
  });

  test("an entry without @safelist leaves the safelist undeclared", async () => {
    const { config } = await resolveEntryConfig(`@preset "@teacss/preset-standard";\n@teacss;`, here);
    expect(config.safelist).toEqual(undefined);
  });

  test("safelisted tokens generate CSS without appearing in any scanned content", async () => {
    const { createGenerator } = await import("@teacss/core");
    const { config } = await resolveEntryConfig(
      `
@preset "@teacss/preset-standard";
@safelist "{bg-color:brand-500;p:4}@hover";
@custom { --color-brand-500: #0f766e; }
@teacss;
`,
      here,
    );
    const gen = await createGenerator(config);
    const result = await gen.generate("", { preflights: false, minify: true });

    expect(result.matched.has("bg-color:brand-500@hover")).toBe(true);
    expect(result.matched.has("p:4@hover")).toBe(true);
    expect(result.css).toContain("var(--color-brand-500)");
  });

  test("an entry without @source leaves content undeclared so default-glob discovery applies", async () => {
    const { config } = await resolveEntryConfig(`@preset "@teacss/preset-standard";\n@teacss;`, here);
    expect(config.content).toEqual(undefined);
  });

  test("no @preset → no implicit default; resolves to zero presets", async () => {
    const { config } = await resolveEntryConfig("@teacss;", here);
    expect(config.presets?.length ?? 0).toBe(0);
    const { createGenerator } = await import("@teacss/core");
    const gen = await createGenerator(config);
    expect((await gen.generate("flex", { preflights: false })).matched.size).toBe(0);
  });

  test("runs preset theme and config hooks with and without @custom", async () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-config-hooks-"));
    const preset = join(directory, "preset.mjs");
    const events: string[] = [];
    (globalThis as any).__teacssConfigHookEvents = events;

    try {
      writeFileSync(
        preset,
        `export default {
  name: "config-hook-probe",
  extendTheme(theme) {
    globalThis.__teacssConfigHookEvents.push("extendTheme");
    return { ...theme, spacing: { base: "1rem" } };
  },
  configResolved() {
    globalThis.__teacssConfigHookEvents.push("configResolved");
  },
};\n`,
      );

      await resolveEntryConfig(`@preset "./preset.mjs"; @teacss;`, directory);
      const withCustom = await resolveEntryConfig(`@preset "./preset.mjs"; @custom { --spacing-card: 2rem; } @teacss;`, directory);

      expect(events).toEqual(["extendTheme", "configResolved", "extendTheme", "configResolved"]);
      expect((withCustom.config.theme as any).spacing.card).toEqual("2rem");
    } finally {
      delete (globalThis as any).__teacssConfigHookEvents;
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
