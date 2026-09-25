import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "./index";

describe("DOM context regions", () => {
  test("built-in contexts emit only namespaced markers across preflight settings", async () => {
    for (const preflight of [true, "on-demand", false] as const) {
      const generator = await createGenerator({
        presets: [presetStandard({ preflight })],
        theme: { themes: { ocean: { semanticColors: { probe: "blue" } } } },
      });
      const result = await generator.generate("text-color:$color-probe opacity:40@dark opacity:80@light d:block@group-hover d:block@peer-checked");
      expect(result.css).toContain('[data-css-mode="dark"]');
      expect(result.css).toContain('[data-css-mode="light"]');
      expect(result.css).toContain("[data-css-theme]");
      expect(result.css).toContain("[data-css-group]:hover");
      expect(result.css).toContain("[data-css-peer]:checked");
      expect(result.css).not.toMatch(/\[data-(?:theme|mode|group|peer)(?:[\]~\s=])/);
      if (preflight) expect(result.css).toContain('[data-css-theme="ocean"]');
    }
  });

  test("shortcut and leaf mode requirements share one scope and specificity", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      shortcuts: {
        probe: "opacity:20@dark",
        nested: "probe@dark",
        mixed: "opacity:20@light",
      },
    });
    const repeated = await generator.generate("nested@dark");
    expect(repeated.css.match(/@scope/g)).toHaveLength(1);
    expect(repeated.css.match(/:is\(:scope,\*\)/g)).toHaveLength(1);
    const mixed = await generator.generate("mixed@dark");
    expect(mixed.css).toBe("");
  });
  test("mode conditions use regions even without preflight", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })] });
    const result = await generator.generate(["opacity:80@dark", "opacity:80@dark@dark", "opacity:80@dark@light", "opacity:80@!dark"]);
    expect(result.css).toContain("@scope");
    expect(result.css).toContain("[data-css-theme]");
    expect(result.css).toContain('[data-css-mode="dark"]');
    expect(result.css).toContain(":is(:scope,*)");
    expect(result.matched.has("opacity:80@!dark")).toBe(false);
    expect(result.css).not.toContain("@scope not");
  });

  test("preflight uses attributes and resets keys missing from a selected region", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: {
        semanticColors: { foreground: "black" },
        themes: { ocean: { semanticColors: { only: "blue" } }, forest: { radius: { md: "9px" } } },
      },
    });
    const result = await generator.generate("text-color:$color-foreground");
    expect(result.css).toContain('[data-css-theme="forest"]');
    expect(result.css).toContain("--color-only:initial;");
    expect(result.css).not.toContain(".theme-forest");
  });

  test("invalid names injected after preset hooks reject configuration", async () => {
    await expect(
      createGenerator({
        presets: [presetStandard()],
        configResolved(config) {
          config.theme = { themes: { "": {} } };
        },
      }),
    ).rejects.toThrow(TypeError);
  });

  test("prepared invalid names fail without replacing the active configuration", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const previous = generator.config;
    const prepared = await generator.prepareConfig({ presets: [presetStandard()] });
    prepared.config.theme = { modes: { "\u0000": {} } };
    expect(() => generator.commitConfig(prepared)).toThrow(TypeError);
    expect(generator.config).toBe(previous);
  });

  test("empty and non-round-tripping names fail at reload and live consumption", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    for (const theme of [{ defaultMode: "" }, { themes: { "": {} } }, { modes: { "": {} } }, { themes: { valid: { modes: { "": {} } } } }, { themes: { "\ud800": {} } }, { modes: { "\udc00": {} } }, { themes: { "bad\u0000name": {} } }]) {
      const previous = generator.config;
      await expect(
        generator.setConfig({
          presets: [presetStandard()],
          configResolved(config) {
            config.theme = theme;
          },
        }),
      ).rejects.toThrow(TypeError);
      expect(generator.config).toBe(previous);
    }
    generator.config.theme.themes = { "\ud800": {} };
    await expect(generator.generate("p:4")).rejects.toThrow(TypeError);
  });

  test("literal context names survive CSS serialization with custom variable prefixes", async () => {
    const name = ' ocean "blue" \\61 😀 ';
    for (const preflight of [true, "on-demand"] as const) {
      const generator = await createGenerator({
        presets: [presetStandard({ preflight, variablePrefix: "my-" })],
        configResolved(config) {
          config.theme = {
            preflightBase: { [String.raw`--T-color\\61`]: "red" },
            themes: { [name]: { semanticColors: { primary: "blue" }, modes: { [name]: { semanticColors: { primary: "green" } } } } },
          };
        },
      });
      const result = await generator.generate(["text-color:$color-primary", String.raw`outline-color:[var(--T-color\\61)]`], { minify: true });
      expect(result.css).toContain('[data-css-theme=" ocean \\"blue\\" \\\\61 😀 "]');
      expect(result.css).toContain('[data-css-mode=" ocean \\"blue\\" \\\\61 😀 "]');
      expect(result.css).toContain(String.raw`--my-color\\61:red;`);
      expect(result.css).toContain(String.raw`var(--my-color\\61)`);
    }
  });
});
