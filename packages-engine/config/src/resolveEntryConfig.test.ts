import { describe, expect, test } from "bun:test";
import { resolveEntryConfig } from "./resolveEntryConfig";

const here = import.meta.dir;

const ENTRY = `
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@source "!./src/**/*.stories.tsx";
@custom {
  --color-brand-500: #7c3aed;
  --totally-random: 1;
}
@recipe btn { @apply inline-flex p:4; }
@teacss;
`;

describe("resolveEntryConfig", () => {
  test("entry → UserConfig (presets, content, theme, shortcuts) + diagnostics", async () => {
    const { config, unknown, hasTeacss } = await resolveEntryConfig(ENTRY, here);

    expect(config.presets?.length).toBe(1);
    expect(config.content?.filesystem).toEqual(["./src/**/*.{ts,tsx}", "!./src/**/*.stories.tsx"]);
    expect((config.theme as any).colors.brand["500"]).toBe("#7c3aed"); // @custom registered
    expect(config.shortcuts).toEqual({ btn: "inline-flex p:4" }); // @recipe → shortcut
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

  test("no @preset → no implicit default; resolves to zero presets", async () => {
    const { config } = await resolveEntryConfig("@teacss;", here);
    expect(config.presets?.length ?? 0).toBe(0);
    const { createGenerator } = await import("@teacss/core");
    const gen = await createGenerator(config);
    expect((await gen.generate("flex", { preflights: false })).matched.size).toBe(0);
  });
});
