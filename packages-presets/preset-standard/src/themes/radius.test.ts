import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertRule } from "../../tests/testers";
import { presetStandard } from "../index";
import { RADIUS_SCALES, radius } from "./radius";

const KEYS = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"];

describe("radius scale", () => {
  assertRule("rd:7x", ".rd\\:7x{border-radius:var(--radius-7x);}");
  assertRule("rd:8x", ".rd\\:8x{border-radius:var(--radius-8x);}");
  assertRule("rd:9x", ".rd\\:9x{border-radius:var(--radius-9x);}");

  test("each @radius step writes base × factor as a rem literal", () => {
    const table = {
      none: Array(9).fill("0rem"),
      small: ["0.09375rem", "0.125rem", "0.1875rem", "0.25rem", "0.375rem", "0.5rem", "0.75rem", "1rem", "1.5rem"],
      medium: ["0.1875rem", "0.25rem", "0.375rem", "0.5rem", "0.75rem", "1rem", "1.5rem", "2rem", "3rem"],
      large: ["0.28125rem", "0.375rem", "0.5625rem", "0.75rem", "1.125rem", "1.5rem", "2.25rem", "3rem", "4.5rem"],
    };
    for (const [step, values] of Object.entries(table)) expect(Object.entries(RADIUS_SCALES[step as keyof typeof RADIUS_SCALES])).toEqual(KEYS.map((key, index) => [key, values[index]]));
    expect(radius).toEqual(RADIUS_SCALES.medium);
  });

  for (const preflight of [true, "on-demand"] as const) {
    test(`emits the medium scale with ${preflight} preflight and no radius factor`, async () => {
      const generator = await createGenerator({ presets: [presetStandard({ preflight })] });
      const { css } = await generator.generate("rd:1x rd:2x rd:3x rd:4x rd:5x rd:6x rd:7x rd:8x rd:9x");
      for (const [key, value] of Object.entries(RADIUS_SCALES.medium)) expect(css).toContain(`--radius-${key}:${value};`);
      expect(css).not.toContain("radius-factor");
    });
  }
});
