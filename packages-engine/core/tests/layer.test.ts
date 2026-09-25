import { describe, expect, it } from "bun:test";
import { createGenerator, DEFAULT_LAYERS, LAYER_PRIMITIVES, LAYER_SHORTCUTS, LAYER_UTILITIES } from "../src";

describe("layers", () => {
  it("does not read disabled preflights during generation", async () => {
    let reads = 0;
    let calls = 0;
    const preflights = [
      {
        getCSS() {
          calls++;
          return "body{margin:0;}";
        },
      },
    ];
    const generator = await createGenerator({
      rules: [["plain:test", { color: "red" }]],
      configResolved(config) {
        Object.defineProperty(config, "preflights", {
          get() {
            reads++;
            return preflights;
          },
          configurable: true,
          enumerable: true,
        });
      },
    });

    const disabled = await generator.generate(["plain:test"], { preflights: false, minify: true });
    expect(disabled.css).toEqual(".plain\\:test{color:red;}");
    expect(reads).toEqual(0);
    expect(calls).toEqual(0);

    const enabled = await generator.generate(["plain:test"], { minify: true });
    expect(enabled.css).toEqual("body{margin:0;}.plain\\:test{color:red;}");
    expect(reads).toEqual(1);
    expect(calls).toEqual(1);
  });

  it("allLayers declares used custom layers in the same order as their CSS blocks", async () => {
    const gen = await createGenerator({
      outputToCssLayers: { allLayers: true },
      rules: [
        ["base:test", { color: "red" }, { layer: "components" }],
        ["top:test", { color: "blue" }],
      ],
    });
    const result = await gen.generate(["base:test", "top:test"], { minify: true, preflights: false });
    expect(result.css).toEqual("@layer imports, properties, preflights, shortcuts, primitives, components, utilities;@layer components{.base\\:test{color:red;}}@layer utilities{.top\\:test{color:blue;}}");
    expect(result.getLayers(["components"])).toEqual("@layer imports, properties, preflights, shortcuts, primitives, components, utilities;@layer components{.base\\:test{color:red;}}");
  });

  it("allLayers includes custom preflight layers while retaining unused configured layers", async () => {
    const gen = await createGenerator({
      outputToCssLayers: { allLayers: true },
      layers: { reserved: -1 },
      preflights: [{ layer: "base", getCSS: () => "body{margin:0}" }],
    });
    const result = await gen.generate([], { minify: true });
    expect(result.css).toEqual("@layer imports, properties, preflights, shortcuts, primitives, reserved, base, utilities;@layer base{body{margin:0}}");
  });

  it("allLayers maps custom aliases and honors layers that opt out", async () => {
    const gen = await createGenerator({
      outputToCssLayers: {
        allLayers: true,
        cssLayerName: (layer) => (layer === "components" ? "kit" : layer === "omitted" ? null : layer),
      },
      rules: [
        ["base:test", { color: "red" }, { layer: "components" }],
        ["plain:test", { display: "block" }, { layer: "omitted" }],
      ],
    });
    const result = await gen.generate(["base:test", "plain:test"], { minify: true, preflights: false });
    expect(result.css).toEqual("@layer imports, properties, preflights, shortcuts, primitives, kit, utilities;@layer kit{.base\\:test{color:red;}}.plain\\:test{display:block;}");
  });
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

  it("does not let callers mutate the canonical default layer order", async () => {
    expect(Object.isFrozen(DEFAULT_LAYERS)).toEqual(true);
    expect(Reflect.set(DEFAULT_LAYERS, LAYER_UTILITIES, -1_000)).toEqual(false);

    const gen = await createGenerator({
      rules: [
        ["shortcut:test", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["utility:test", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate(["shortcut:test", "utility:test"], { preflights: false, minify: true });

    expect(css.indexOf(".shortcut\\:test")).toBeLessThan(css.indexOf(".utility\\:test"));
  });

  it("emits layers in ascending order; a later layer wins by source position", async () => {
    const gen = await createGenerator({
      rules: [
        ["base:test", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["top:test", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("base:test top:test", { preflights: false, minify: true });
    // shortcuts (-50) come before utilities (0)
    expect(css.indexOf(".base\\:test")).toBeLessThan(css.indexOf(".top\\:test"));
  });

  it("a utilities-layer utility is emitted after a lower layer (can override it)", async () => {
    const gen = await createGenerator({
      rules: [
        ["prim:test", { color: "red" }, { layer: LAYER_PRIMITIVES }],
        ["util:test", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("prim:test util:test", { preflights: false, minify: true });
    expect(css.indexOf(".prim\\:test")).toBeLessThan(css.indexOf(".util\\:test"));
  });

  it("within a layer, the later-defined rule wins (source order)", async () => {
    const gen = await createGenerator({
      rules: [
        ["a:test", { color: "red" }],
        ["a:test", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("a:test", { preflights: false, minify: true });
    // later rule with the same selector takes precedence
    expect(css).toContain("color:blue");
  });

  it("getLayer returns a single layer's CSS", async () => {
    const gen = await createGenerator({
      rules: [
        ["sc:test", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["df:test", { color: "blue" }],
      ],
    });
    const res = await gen.generate("sc:test df:test", { preflights: false, minify: true });
    expect(res.getLayer(LAYER_SHORTCUTS)).toContain(".sc\\:test");
    expect(res.getLayer(LAYER_SHORTCUTS)).not.toContain(".df\\:test");
    expect(res.getLayer(LAYER_UTILITIES)).toContain(".df\\:test");
  });

  it("getLayers ignores inherited values in sparse include and exclude arrays", async () => {
    const gen = await createGenerator({ rules: [["plain:test", { color: "red" }]] });
    const result = await gen.generate("plain:test", { preflights: false, minify: true });
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let included = "";
    let excluded = "";

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        value: LAYER_UTILITIES,
        writable: true,
      });
      included = result.getLayers(new Array<string>(1));
      excluded = result.getLayers(undefined, new Array<string>(1));
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "0", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
    }

    expect(included).toEqual("");
    expect(excluded).toEqual(".plain\\:test{color:red;}");
  });

  it("setLayer can replace a populated layer with empty content", async () => {
    const gen = await createGenerator({ rules: [["plain:test", { color: "red" }]] });
    const result = await gen.generate("plain:test", { preflights: false, minify: true });

    await result.setLayer(LAYER_UTILITIES, async () => "");

    expect(result.getLayer(LAYER_UTILITIES)).toEqual("");
    expect(result.css).toEqual("");
  });

  it("preflights ignore optional layers inherited from Object.prototype", async () => {
    const previous = Object.getOwnPropertyDescriptor(Object.prototype, "layer");
    Object.defineProperty(Object.prototype, "layer", {
      configurable: true,
      value: "injected",
    });

    try {
      const gen = await createGenerator({
        preflights: [{ getCSS: () => "body{margin:0}" }],
      });

      const result = await gen.generate([], { minify: true });

      expect(result.getLayer("preflights")).toEqual("body{margin:0}");
      expect(result.getLayer("injected")).toEqual("");
    } finally {
      if (previous) Object.defineProperty(Object.prototype, "layer", previous);
      else delete (Object.prototype as { layer?: unknown }).layer;
    }
  });

  it("preflights retain class prototype fields", async () => {
    class ClassPreflight {
      get layer() {
        return "class-layer";
      }

      getCSS() {
        return "body{margin:0}";
      }
    }

    const gen = await createGenerator({
      preflights: [new ClassPreflight()],
    });

    const result = await gen.generate([], { minify: true });

    expect(result.getLayer("class-layer")).toEqual("body{margin:0}");
  });

  it("outputToCssLayers wraps each layer in a native @layer block, in cascade order", async () => {
    const gen = await createGenerator({
      rules: [
        ["sc:test", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["df:test", { color: "blue" }],
      ],
      outputToCssLayers: true,
    });
    const { css } = await gen.generate("sc:test df:test", { preflights: false, minify: true });
    // each used layer is wrapped in its own native @layer block
    expect(css).toMatch(/@layer\s+shortcuts\s*\{/);
    expect(css).toMatch(/@layer\s+utilities\s*\{/);
    // blocks appear in ascending layer order (shortcuts -50 before utilities 0),
    // which establishes the native cascade precedence (utilities wins)
    expect(css.indexOf("@layer shortcuts")).toBeLessThan(css.indexOf("@layer utilities"));
  });

  it("omits the native layer prelude when every internal layer opts out", async () => {
    const gen = await createGenerator({
      rules: [["plain:test", { color: "red" }]],
      outputToCssLayers: { cssLayerName: () => null },
    });

    const { css } = await gen.generate("plain:test", { preflights: false, minify: true });

    expect(css).toEqual(".plain\\:test{color:red;}");
  });

  it("ignores inherited outputToCssLayers options", async () => {
    const outputToCssLayers = Object.create({
      allLayers: true,
      cssLayerName: () => null,
    });
    const gen = await createGenerator({
      rules: [["plain:test", { color: "red" }]],
      outputToCssLayers,
    });

    const { css } = await gen.generate("plain:test", { preflights: false, minify: true });

    expect(css).toEqual("@layer utilities;@layer utilities{.plain\\:test{color:red;}}");
  });

  it("deduplicates native layer names shared by multiple internal layers", async () => {
    const gen = await createGenerator({
      rules: [
        ["shortcut:test", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["utility:test", { color: "blue" }],
      ],
      outputToCssLayers: { cssLayerName: () => "shared" },
    });

    const { css } = await gen.generate("shortcut:test utility:test", { preflights: false, minify: true });

    expect(css.startsWith("@layer shared;")).toEqual(true);
    expect(css.includes("@layer shared, shared;")).toEqual(false);
  });

  it("without outputToCssLayers, no native @layer blocks are emitted", async () => {
    const gen = await createGenerator({
      rules: [
        ["sc:test", { color: "red" }, { layer: LAYER_SHORTCUTS }],
        ["df:test", { color: "blue" }],
      ],
    });
    const { css } = await gen.generate("sc:test df:test", { preflights: false, minify: true });
    expect(css).not.toContain("@layer");
    // ordering is still cascade-correct via emission order
    expect(css.indexOf(".sc\\:test")).toBeLessThan(css.indexOf(".df\\:test"));
  });

  it("custom layers map overrides default ordering", async () => {
    const gen = await createGenerator({
      layers: { late: 50, early: -50, [LAYER_UTILITIES]: 0 },
      rules: [
        ["e:test", { color: "red" }, { layer: "early" }],
        ["l:test", { color: "blue" }, { layer: "late" }],
      ],
    });
    const { css } = await gen.generate("e:test l:test", { preflights: false, minify: true });
    expect(css.indexOf(".e\\:test")).toBeLessThan(css.indexOf(".l\\:test"));
  });

  it("supports a custom layer whose name overlaps an Object prototype key", async () => {
    const gen = await createGenerator({
      rules: [["special:test", { color: "red" }, { layer: "toString" }]],
    });

    const result = await gen.generate(new Set(["special:test"]), { preflights: false, minify: true });

    expect(result.getLayer("toString")).toContain(".special\\:test{color:red;}");
    expect(result.css).toContain(".special\\:test{color:red;}");
  });

  it("!important is preserved in output (preset-independent sanity)", async () => {
    const gen = await createGenerator({
      rules: [["imp:test", { color: "red !important" }]],
    });
    const { css } = await gen.generate("imp:test", { preflights: false, minify: true });
    expect(css).toContain("color:red !important");
  });
});
