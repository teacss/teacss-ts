import { describe, expect, test } from "bun:test";
import { generateEntry } from "./generateEntry";

const here = import.meta.dir;
// Resolve preset-standard via its source (no dependency on a built dist/).
const PRESET = "../../../packages-presets/preset-standard/src/index.ts";

const ENTRY = `
@preset "${PRESET}";
@custom {
  --color-brand-500: #7c3aed;
  --spacing: 0.5rem;
}
@custom dark { --color-slate-500: #94a3b8; }
@teacss;
`;

describe("generateEntry (e2e)", () => {
  test("@custom registers a new color → utility resolves to var, :root emits the value", async () => {
    const { layers, matched, hasTeacss } = await generateEntry(ENTRY, { base: here, contents: ["bg-color:brand-500"] });
    expect(hasTeacss).toBe(true);
    expect(layers).toContain("var(--color-brand-500)"); // utility uses the registered var
    expect(layers).toContain("--color-brand-500:#7c3aed"); // preflight :root emits the value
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

  test("implicit default preset when no @preset", async () => {
    const { matched } = await generateEntry(`@teacss;`, { base: here, contents: ["flex"], defaultPreset: PRESET });
    expect(matched).toBeGreaterThan(0); // preset injected → `flex` resolves
  });

  test("@recipe → named class compiled, emitted on-demand when used", async () => {
    const entry = `@preset "${PRESET}";\n@recipe btn { @apply inline-flex p:4 rounded:md; }\n@teacss;`;
    const { layers } = await generateEntry(entry, { base: here, contents: [`<button class="btn">`] });
    expect(layers).toContain(".btn"); // shortcut compiled to a same-named class
    expect(layers).toContain("padding:"); // p:4 expanded inside it
  });

  test("@recipe not referenced in content → not emitted (on-demand)", async () => {
    const entry = `@preset "${PRESET}";\n@recipe btn { @apply p:4; }\n@teacss;`;
    const { layers } = await generateEntry(entry, { base: here, contents: ["flex"] });
    expect(layers).not.toContain(".btn");
  });

  test("unknown @custom var → reported, not registered", async () => {
    const { unknown } = await generateEntry(`@preset "${PRESET}"; @custom { --totally-random: 1 } @teacss;`, { base: here, contents: [] });
    expect(unknown).toEqual(["--totally-random"]);
  });
});
