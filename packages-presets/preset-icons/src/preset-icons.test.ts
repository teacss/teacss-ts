import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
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

const BG_SVG = '<svg viewBox="0 0 24 24"><path fill="#f00" d="M4 4h16v16H4z"/></svg>'; // no currentColor

it("uses background mode for a non-currentColor icon", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { box: BG_SVG } } })],
  });

  const { css } = await generator.generate("i-test-box", { preflights: false });

  expect(css).toContain("background:");
  expect(css).toContain("data:image/svg+xml");
  expect(css.toLowerCase()).not.toContain("-webkit-mask");
});

it("honors a custom prefix option", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ prefix: "icon-", collections: { test: { box: BG_SVG } } })],
  });

  const { css, matched } = await generator.generate("icon-test-box", { preflights: false });

  expect([...matched]).toContain("icon-test-box");
  expect(css).toContain("icon-test-box");
});
