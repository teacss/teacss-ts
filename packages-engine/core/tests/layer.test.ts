import { describe, expect, it } from "bun:test";
import { createGenerator, DEFAULT_LAYERS, LAYER_PRIMITIVES, LAYER_SHORTCUTS, LAYER_UTILITIES } from "../src";

describe("layers (#17)", () => {
  it("DEFAULT_LAYERS matches the proposal order", () => {
    expect(DEFAULT_LAYERS).toEqual({
      imports: -200,
      properties: -150,
      preflights: -100,
      shortcuts: -50,
      primitives: -10,
      utilities: 0,
    });
    // ascending order => utilities emitted last (highest precedence)
    const ordered = Object.entries(DEFAULT_LAYERS)
      .sort((a, b) => a[1] - b[1])
      .map(([k]) => k);
    expect(ordered[ordered.length - 1]).toBe(LAYER_UTILITIES);
  });

  it("emits layers in ascending order; a later layer wins by source position", async () => {
    const gen = await createGenerator({
      rules: [
        ["base", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["top", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("base top", { preflights: false, minify: true });
    // shortcuts (-50) come before utilities (0)
    expect(css.indexOf(".base")).toBeLessThan(css.indexOf(".top"));
  });

  it("a utilities-layer utility is emitted after a lower layer (can override it)", async () => {
    const gen = await createGenerator({
      rules: [
        ["prim", { color: "red" }, { layer: LAYER_PRIMITIVES }],
        ["util", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("prim util", { preflights: false, minify: true });
    expect(css.indexOf(".prim")).toBeLessThan(css.indexOf(".util"));
  });

  it("within a layer, the later-defined rule wins (source order)", async () => {
    const gen = await createGenerator({
      rules: [
        ["a", { color: "red" }],
        ["a", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("a", { preflights: false, minify: true });
    // later rule with the same selector takes precedence
    expect(css).toContain("color:blue");
  });

  it("getLayer returns a single layer's CSS", async () => {
    const gen = await createGenerator({
      rules: [
        ["sc", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["df", { color: "blue" }],
      ],
    });
    const res = await gen.generate("sc df", { preflights: false, minify: true });
    expect(res.getLayer(LAYER_SHORTCUTS)).toContain(".sc");
    expect(res.getLayer(LAYER_SHORTCUTS)).not.toContain(".df");
    expect(res.getLayer(LAYER_UTILITIES)).toContain(".df");
  });

  it("outputToCssLayers wraps each layer in a native @layer block, in cascade order", async () => {
    const gen = await createGenerator({
      rules: [
        ["sc", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["df", { color: "blue" }],
      ],
      outputToCssLayers: true,
    });
    const { css } = await gen.generate("sc df", { preflights: false, minify: true });
    // each used layer is wrapped in its own native @layer block
    expect(css).toMatch(/@layer\s+shortcuts\s*\{/);
    expect(css).toMatch(/@layer\s+utilities\s*\{/);
    // blocks appear in ascending layer order (shortcuts -50 before utilities 0),
    // which establishes the native cascade precedence (utilities wins)
    expect(css.indexOf("@layer shortcuts")).toBeLessThan(css.indexOf("@layer utilities"));
  });

  it("without outputToCssLayers, no native @layer blocks are emitted", async () => {
    const gen = await createGenerator({
      rules: [
        ["sc", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["df", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("sc df", { preflights: false, minify: true });
    expect(css).not.toContain("@layer");
    // ordering is still cascade-correct via emission order
    expect(css.indexOf(".sc")).toBeLessThan(css.indexOf(".df"));
  });

  it("custom layers map overrides default ordering", async () => {
    const gen = await createGenerator({
      layers: { late: 50, early: -50, [LAYER_UTILITIES]: 0 },
      rules: [
        ["e", { color: "red" }, { layer: "early" }],
        ["l", { color: "blue" }, { layer: "late" }],
      ],
    });
    const { css } = await gen.generate("e l", { preflights: false, minify: true });
    expect(css.indexOf(".e")).toBeLessThan(css.indexOf(".l"));
  });

  it("supports a custom layer whose name overlaps an Object prototype key", async () => {
    const gen = await createGenerator({
      rules: [["special", { color: "red" }, { layer: "toString" }]],
    });

    const result = await gen.generate(new Set(["special"]), { preflights: false, minify: true });

    expect(result.getLayer("toString")).toContain(".special{color:red;}");
    expect(result.css).toContain(".special{color:red;}");
  });

  it("!important is preserved in output (preset-independent sanity)", async () => {
    const gen = await createGenerator({
      rules: [["imp", { color: "red !important" }]],
    });
    const { css } = await gen.generate("imp", { preflights: false, minify: true });
    expect(css).toContain("color:red !important");
  });
});
