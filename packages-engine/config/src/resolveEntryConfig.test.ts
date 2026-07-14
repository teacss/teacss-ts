import { describe, expect, test } from "bun:test";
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

  test("no @preset → no implicit default; resolves to zero presets", async () => {
    const { config } = await resolveEntryConfig("@teacss;", here);
    expect(config.presets?.length ?? 0).toBe(0);
    const { createGenerator } = await import("@teacss/core");
    const gen = await createGenerator(config);
    expect((await gen.generate("flex", { preflights: false })).matched.size).toBe(0);
  });
});
