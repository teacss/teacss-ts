import { describe, expect, test } from "bun:test";
import { generateEntry } from "./generateEntry";

const here = import.meta.dir;
const PRESET = "standard";

const ENTRY = `
@presets "${PRESET}";
@custom {
  --color-brand-500: #0f766e;
  --spacing: 0.5rem;
}
@custom dark { --color-slate-500: #94a3b8; }
@teacss;
`;

describe("generateEntry (e2e)", () => {
  test("loads Official patterns through the CSS entry for plain HTML without a runtime Classes dependency", async () => {
    const entry = '@presets "standard,official";\n@teacss;';
    const { layers, hasPreset, matched } = await generateEntry(entry, {
      base: here,
      contents: ['<div class="bg-pattern-graph-paper $bg-pattern-primary-color:$color-primary-700 bg-size:[24px_24px]"></div>', '<div class="bg-pattern-dot-grid@md"></div>'],
    });
    expect(hasPreset).toBe(true);
    expect(matched).toBe(4);
    expect(layers).toContain("background-image:linear-gradient(to right,transparent 50%,var(--bg-pattern-primary-color,currentColor) 50% calc(50% + 1px),transparent calc(50% + 1px)),linear-gradient(to bottom,transparent 50%,var(--bg-pattern-primary-color,currentColor) 50% calc(50% + 1px),transparent calc(50% + 1px))");
    expect(layers).toContain("background-size:20px 20px");
    expect(layers).toContain("background-size:24px 24px");
    expect(layers).toContain("background-size:16px 16px");
    expect(layers).toContain("@media (min-width: 1024px)");
    expect(layers).toContain("--bg-pattern-primary-color:var(--color-primary-700)");
  });

  test("@custom registers a new color → utility resolves to var, :root emits the value", async () => {
    const { layers, matched, hasTeacss } = await generateEntry(ENTRY, { base: here, contents: ["bg-color:brand-500"] });
    expect(hasTeacss).toBe(true);
    expect(layers).toContain("var(--color-brand-500)"); // utility uses the registered var
    expect(layers).toContain("--color-brand-500:#0f766e"); // preflight :root emits the value
    expect(matched).toBeGreaterThan(0);
  });

  test("@custom dark → .dark override value emitted", async () => {
    const { layers } = await generateEntry(ENTRY, { base: here, contents: ["bg-color:slate-500"] });
    expect(layers).toContain("--color-slate-500:#94a3b8");
  });

  test("--spacing override flows into scale utilities", async () => {
    const { layers } = await generateEntry(ENTRY, { base: here, contents: ["p:4"] });
    expect(layers).toContain("--spacing:0.5rem");
  });

  test("no @presets → no implicit default; nothing generated, hasPreset:false", async () => {
    const { matched, hasPreset } = await generateEntry(`@teacss;`, { base: here, contents: ["flex"] });
    expect(hasPreset).toBe(false); // entry declared no preset — caller warns
    expect(matched).toBe(0); // no preset → `flex` resolves to nothing
  });

  test("@recipe is no longer compiled into a named class", async () => {
    const entry = `@presets "${PRESET}";\n@recipe btn { @apply d:inline-flex p:4 rd:2x; }\n@teacss;`;
    const { layers, matched } = await generateEntry(entry, { base: here, contents: [`<button class="btn">`] });
    expect(layers).not.toContain(".btn");
    expect(matched).toBe(0);
  });

  test("unknown @custom var → reported, not registered", async () => {
    const { unknown } = await generateEntry(`@presets "${PRESET}"; @custom { --totally-random: 1 } @teacss;`, { base: here, contents: [] });
    expect(unknown).toEqual(["--totally-random"]);
  });

  test("passes scanned file ids to custom extractors", async () => {
    const entry = '@presets "./__fixtures__/id-extractor-preset.ts";\n@teacss;';
    const readSources = async () => ({ files: ["/content/component.tea"], sources: [""] });

    const { layers } = await generateEntry(entry, { base: here, readSources });

    expect(layers.includes(".source\\:matched")).toEqual(true);
  });

  test("passes entry source includes and excludes to the scanner", async () => {
    const entry = `@source "./src/**";\n@source "!./src/generated/**";\n@teacss;`;
    let receivedIncludes: string[] = [];
    let receivedExcludes: string[] = [];
    const readSources = async (includes: string[], excludes: string[]) => {
      receivedIncludes = includes;
      receivedExcludes = excludes;
      return { files: [], sources: [] };
    };

    await generateEntry(entry, { base: here, readSources });

    expect(receivedIncludes).toEqual(["./src/**"]);
    expect(receivedExcludes).toEqual(["./src/generated/**"]);
  });
});
