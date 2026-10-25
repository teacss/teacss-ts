import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "./index";

describe("html color context", () => {
  test("conditions use root appearance selectors without retired attributes or invalidation helpers", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })] });
    const result = await generator.generate("opacity:40@dark opacity:80@light");
    expect(result.css).toContain('html[data-css-appearance="dark"]');
    expect(result.css).toContain('html[data-css-appearance="light"]');
    expect(result.css).not.toContain("data-css-scheme");
    expect(result.css).not.toContain("data-css-mode");
    expect(result.css).not.toContain("@scope");
    expect(result.css).not.toContain("--T-context-");
  });

  test("shortcut and leaf root modes deduplicate or reject contradictions", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      shortcuts: { probe: "opacity:20@dark", nested: "probe@dark", mixed: "opacity:20@light" },
    });
    const repeated = await generator.generate("nested@dark");
    expect(repeated.css.match(/:root:where/g)).toHaveLength(1);
    expect(repeated.css).not.toContain("@scope");
    expect((await generator.generate("mixed@dark")).css).toBe("");
    expect((await generator.generate("opacity:20@!dark")).matched.size).toBe(0);
  });

  test("root aliases defer to the new canonical attribute only", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false, modeSelectors: { dark: ".night", light: ".day" } })] });
    const { css } = await generator.generate("opacity:20@dark");
    expect(css).toContain(":not([data-css-appearance]):is(.night):not(.day)");
    expect(css).not.toContain("data-css-scheme");
    expect(css).not.toContain("data-css-mode");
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

  // Some cases write to a resolved config after validation; on the Rust engine
  // `config` is a read-only view whose writes never reach generation.
  test("prepared invalid names fail without replacing the active configuration", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] }, { engine: "ts" });
    const previous = generator.config;
    const prepared = await generator.prepareConfig({ presets: [presetStandard()] });
    prepared.config.theme = { modes: { "\u0000": {} } };
    expect(() => generator.commitConfig(prepared)).toThrow(TypeError);
    expect(generator.config).toBe(previous);
  });

  test("empty and non-round-tripping names fail at reload and live consumption", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] }, { engine: "ts" });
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

  test("live preflight consumption rejects a retired public role list injected after setup", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] }, { engine: "ts" });
    Object.assign(generator.config.theme, { rolePalettes: { primary: ["red"] } });
    await expect(generator.generate("bg-color:primary-900")).rejects.toThrow("rolePalettes was removed");
  });

  test("literal context names survive CSS serialization with custom variable prefixes", async () => {
    const name = ' ocean "blue" \\61 😀 ';
    for (const preflight of [true, "on-demand"] as const) {
      const generator = await createGenerator({
        presets: [presetStandard({ preflight, variablePrefix: "my-" })],
        configResolved(config) {
          config.theme = {
            preflightBase: { [String.raw`--T-color\\61`]: "red" },
            semanticColors: { primary: "blue" },
            modes: { [name]: { semanticColors: { primary: "green" } } },
          };
        },
      });
      const result = await generator.generate(["text-color:$color-primary", String.raw`outline-color:[var(--T-color\\61)]`], { minify: true });
      expect(result.css).toContain('[data-css-appearance=" ocean \\"blue\\" \\\\61 😀 "]');
      expect(result.css).toContain(String.raw`--my-color\\61:red;`);
      expect(result.css).toContain(String.raw`var(--my-color\\61)`);
    }
  });
});
