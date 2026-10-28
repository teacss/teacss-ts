import { expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import MagicString from "magic-string";
import { transformDirectives } from "./transform";

const nestedFallbacks = (depth: number) => `.x{color:${"theme('x', ".repeat(depth)}red${")".repeat(depth)}}`;

it("bounds theme() fallback nesting with an error instead of a stack overflow", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>] });
  const shallow = new MagicString(nestedFallbacks(512));
  await transformDirectives(shallow, generator, {}, "test.css");
  expect(shallow.toString()).toBe(".x{color:red}");

  await expect(transformDirectives(new MagicString(nestedFallbacks(4_000)), generator, {}, "test.css")).rejects.toThrow("theme() fallbacks nest too deeply");
}, 30_000);
