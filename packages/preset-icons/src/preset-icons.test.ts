import { createGenerator } from "@teacss/core";
import { expect, it } from "bun:test";
import presetIcons from "./index";

const SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v16H4z"/></svg>';

it("generates an icon utility from an inline custom collection (offline)", async () => {
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: { test: { tea: SVG } },
      }),
    ],
  });

  const { css } = await generator.generate("i-test-tea", { preflights: false });

  expect(css).toContain("i-test-tea");
  // A currentColor SVG resolves in "mask" mode → mask + currentColor.
  expect(css.toLowerCase()).toContain("mask");
  expect(css).toContain("currentColor");
});
