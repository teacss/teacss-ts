import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import presetIcons from "@teacss/preset-icons";
import { presetStandard } from "@teacss/preset-standard";
import MagicString from "magic-string";
import { transformDirectives } from "./transform";

const ICON_SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v16H4z"/></svg>';

it("expands @apply into the utilities' declarations", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".btn{ @apply p:4 bg-color:red-500; }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("padding:");
  expect(out).toContain("background-color:");
  expect(out).not.toContain("@apply");
});

it("rewrites @screen into a min-width media query from the theme breakpoints", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen md { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (min-width: 1024px)"); // md = 1024px in preset-standard
  expect(out).not.toContain("@screen");
});

it("rewrites @screen lt-<bp> into a max-width query", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen lt-md { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (max-width: 1023.9px)"); // just under md (1024px)
  expect(out).not.toContain("@screen");
});

it("rewrites @screen at-<bp> into a bounded min/max range", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen at-md { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  // md (1024px) up to just under the next breakpoint lg (1280px)
  expect(out).toContain("@media (min-width: 1024px) and (max-width: 1279.9px)");
});

it("rewrites @screen at-<largest> with only a min-width (no next breakpoint)", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen at-xl { color: red; } }");

  await transformDirectives(code, generator, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("@media (min-width: 1640px)");
  expect(out).not.toContain("max-width");
});

it("throws on an unknown @screen breakpoint", async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  const code = new MagicString(".a{ @screen nope { color: red; } }");

  await expect(transformDirectives(code, generator, {}, "test.css")).rejects.toThrow(/breakpoint nope not found/);
});

it("resolves the icon() function from a preset-icons collection", async () => {
  const generator = await createGenerator({ presets: [presetIcons({ collections: { test: { tea: ICON_SVG } } })] });
  const code = new MagicString(".a{ background-image: icon('i-test-tea'); }");

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("data:image/svg+xml");
  expect(out).not.toContain("icon(");
});

it("applies a color argument to icon()", async () => {
  const generator = await createGenerator({ presets: [presetIcons({ collections: { test: { tea: ICON_SVG } } })] });
  const code = new MagicString(".a{ background-image: icon('i-test-tea', 'red'); }");

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString().toLowerCase();

  expect(out).toContain("data:image/svg+xml");
  expect(out).toContain("red"); // currentColor replaced with the color arg
  expect(out).not.toContain("currentcolor");
});

it("resolves the theme() function from the config theme", async () => {
  const generator = await createGenerator({ theme: { colors: { brand: "#abcdef" } } });
  const code = new MagicString(".x{ color: theme('colors.brand'); }");

  await transformDirectives(code, generator as any, {}, "test.css");
  const out = code.toString();

  expect(out).toContain("#abcdef");
  expect(out).not.toContain("theme(");
});
