import { expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { declsOf } from "./declsOf";
import tables from "./tables.generated.json";

// Gallery ↔ generator parity: every class shown in the Storybook reference
// gallery (`tables.generated.json`) must still generate exactly the CSS the
// gallery displays. This covers all gallery classes in one data-driven pass —
// the same set a viewer sees — so the rendered reference can never silently
// drift from what the preset actually emits. The generator + reduction here
// mirror `scripts/gen-vocab.mjs` exactly (default `generate`, shared `declsOf`).

const data = tables as Record<string, Record<string, { class: string; css: string }[]>>;

// One generator, reused across every row (matches gen-vocab's single instance).
const gen = await createGenerator({ presets: [presetStandard()] });

test("every gallery class generates exactly the CSS shown", async () => {
  const mismatches: string[] = [];
  let checked = 0;
  for (const [category, pages] of Object.entries(data)) {
    for (const [property, rows] of Object.entries(pages)) {
      for (const row of rows) {
        const { css } = await gen.generate(row.class);
        const got = declsOf(css);
        checked++;
        if (got !== row.css) mismatches.push(`${category}/${property} · ${row.class}\n  shown:     ${row.css}\n  generated: ${got}`);
      }
    }
  }
  // Sanity: the gallery isn't empty (guards against an import/shape regression).
  expect(checked).toBeGreaterThan(13000);
  expect(mismatches).toEqual([]);
}, 120_000); // ~14k generations; well above the default 5s per-test timeout
