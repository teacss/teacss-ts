import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

const generatorPromise = createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

function declarations(css: string, selector: string, property: string) {
  const values: string[] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      if (
        !generate(rule.prelude)
          .split(",")
          .map((entry) => entry.trim())
          .includes(selector)
      )
        return;
      rule.block.children.forEach((entry) => {
        if (entry.type === "Declaration" && entry.property === property) values.push(generate(entry.value));
      });
    },
  });
  return values;
}

describe("Commons output", () => {
  it("emits paired logical media size and complete inline display", async () => {
    const generator = await generatorPromise;
    const { css } = await generator.generate("media-cover media-contain stack-row-inline center-flex-inline", { preflights: false });
    for (const name of ["media-cover", "media-contain"]) {
      expect(declarations(css, `.${name}`, "inline-size")).toEqual(["100%"]);
      expect(declarations(css, `.${name}`, "block-size")).toEqual(["100%"]);
    }
    expect(declarations(css, ".stack-row-inline", "display")).toEqual(["inline-flex"]);
    expect(declarations(css, ".center-flex-inline", "display")).toEqual(["inline-flex"]);
  });

  it("composes role surfaces without setting foreground ink", async () => {
    const generator = await generatorPromise;
    const { css } = await generator.generate("material-surface material-surface material-menu material-dialog", { preflights: false });
    for (const name of ["material-surface", "material-surface", "material-menu", "material-dialog"]) {
      expect(declarations(css, `.${name}`, "border-width")).toEqual(["1px"]);
      expect(declarations(css, `.${name}`, "background-color")).toEqual(["var(--color-neutral-100)"]);
      expect(declarations(css, `.${name}`, "color")).toEqual([]);
    }
    expect(declarations(css, ".material-menu", "box-shadow").length).toBeGreaterThan(0);
    expect(declarations(css, ".material-dialog", "box-shadow").length).toBeGreaterThan(0);
  });
  it("gives a skeleton one radius regardless of its sibling position", async () => {
    const generator = await generatorPromise;
    const { css } = await generator.generate("skeleton rd:4x", { preflights: false });

    expect(declarations(css, ".skeleton", "border-radius")).toEqual(["var(--radius-1x)"]);
    expect(declarations(css, ".rd\\:4x", "border-radius")).toEqual(["var(--radius-4x)"]);
    expect(css).not.toMatch(/\.skeleton[^{}]*:(?:first-child|nth-last-child)[^{}]*\{[^{}]*radius/u);
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(declarations(css, ".skeleton", "animation")).toContain("none");
  });

  it("keeps all four chevrons' distinct angles and shared reduced-motion behavior", async () => {
    const generator = await generatorPromise;
    const { css, matched } = await generator.generate("chevron-up chevron-down chevron-left chevron-right", { preflights: false });

    expect(matched).toEqual(new Set(["chevron-up", "chevron-down", "chevron-left", "chevron-right"]));
    for (const [direction, angle] of [
      ["up", 225],
      ["down", 45],
      ["left", 135],
      ["right", 315],
    ] as const) {
      const selector = `.chevron-${direction}::after`;
      expect(declarations(css, selector, "rotate")).toEqual([`${angle}deg`]);
      expect(declarations(css, selector, "border-right-width")).toEqual(["2px"]);
      expect(declarations(css, selector, "transition")).toContain("none");
    }
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
