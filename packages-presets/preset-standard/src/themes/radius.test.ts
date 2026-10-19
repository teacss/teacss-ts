import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("radius scale", () => {
  assertRule("rd:7x", ".rd\\:7x{border-radius:var(--radius-7x);}");
  assertRule("rd:8x", ".rd\\:8x{border-radius:var(--radius-8x);}");
  assertRule("rd:9x", ".rd\\:9x{border-radius:var(--radius-9x);}");

  for (const preflight of [true, "on-demand"] as const) {
    test(`emits the fixed nine-step radius table with ${preflight} preflight`, async () => {
      const generator = await createGenerator({ presets: [presetStandard({ preflight })] });
      const { css } = await generator.generate("rd:1x rd:2x rd:3x rd:4x rd:5x rd:6x rd:7x rd:8x rd:9x");
      expect(css).toContain("--radius-1x:calc(0.1875rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-2x:calc(0.25rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-3x:calc(0.375rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-4x:calc(0.5rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-5x:calc(0.75rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-6x:calc(1rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-7x:calc(1.5rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-8x:calc(2rem * var(--T-radius-factor,1));");
      expect(css).toContain("--radius-9x:calc(3rem * var(--T-radius-factor,1));");
    });
  }
});
