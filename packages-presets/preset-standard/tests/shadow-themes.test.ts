import { describe, expect, it } from "bun:test";
import { presetStandard } from "../src/index";
import type { PresetStandardOptions, Theme } from "../src/types";
import { createTester } from "./tester";

const theme: Theme = {
  shadow: { card: ["0 0 2px red"], variable: ["0 0 2px rgb(var(--color-shadow))"] },
  insetShadow: { card: ["inset 0 0 3px red"] },
  textShadow: { card: ["0 0 4px red"] },
  semanticColors: { shadow: "1 2 3", unused: "4 5 6" },
  themes: {
    ocean: {
      shadow: { card: ["0 0 20px blue", "0 0 30px green"], variable: ["0 0 20px rgb(var(--color-shadow))"] },
      insetShadow: { card: ["inset 0 0 21px blue"] },
      textShadow: { card: ["0 0 22px blue"] },
    },
    partial: { radius: { md: "4px" } },
  },
};

function themeTester(options: PresetStandardOptions = {}) {
  return createTester({ config: { presets: [presetStandard(options)], theme, shortcuts: { card: "shadow:card!@data-active" } }, generate: { minify: true } });
}

describe("named shadow theme regions", () => {
  it("selects complete local templates for all three shadow families", async () => {
    const tester = await themeTester();
    await tester.assertMatched(["shadow:card", "inset-shadow:card", "text-shadow:card"], ["shadow:card", "inset-shadow:card", "text-shadow:card"]);
    const css = await tester.rule(["shadow:card", "inset-shadow:card", "text-shadow:card"]);
    expect(css).toContain("0 0 20px var(--T-shadow-color, blue),0 0 30px var(--T-shadow-color, green)");
    expect(css).toContain("inset 0 0 21px var(--T-inset-shadow-color, blue)");
    expect(css).toContain("0 0 22px var(--T-text-shadow-color, blue)");
    expect(css).toContain("@scope ");
  });

  it("does not scope families without named shadow overrides", async () => {
    const tester = await createTester({ config: { presets: [presetStandard()], theme: { themes: { ocean: { shadow: { px: ["0 0 4px blue"] } } } } }, generate: { minify: true } });
    await tester.assertRule("text-shadow:[0_0_4px_blue]", ".text-shadow\\:\\[0_0_4px_blue\\]{text-shadow:0 0 4px blue;}");
    expect(await tester.rule("shadow:px")).toContain("@scope ");
  });

  it("uses the same zero-specificity partitions for named, raw, variable, none and text globals", async () => {
    const tester = await themeTester();
    const parents = async (token: string) => (await tester.rule(token))!.match(/@scope [^{]+/g);
    const scopes = await parents("shadow:card");
    for (const token of ["shadow:[0_0_7px_green]", "shadow:$shadow-card", "shadow:none", "text-shadow:inherit"]) expect(await parents(token)).toEqual(scopes);
    const css = (await tester.rule("shadow:$shadow-card"))!;
    expect(css).toContain(":where(:scope,*){--T-shadow:var(--shadow-card);}");
    expect(css).not.toContain("var(--T-shadow-color,");
    expect(css.indexOf("box-shadow:")).toBeLessThan(css.indexOf("@scope "));
    expect((css.match(/box-shadow:/g) ?? []).length).toBe(1);
  });

  it("emits unconditional context dependencies for plain and conditional shortcuts with preflight disabled", async () => {
    const tester = await themeTester({ preflight: false, variablePrefix: "app-", modeSelectors: { dark: ".night", light: ".day" } });
    const plain = (await tester.preflights("shadow:card"))!;
    const conditional = (await tester.preflights("card@md"))!;
    expect(conditional).toBe(plain);
    expect(plain).toContain(':where([data-css-theme="ocean"])');
    expect(plain).toContain("--app-context-alias-dark-root:initial;");
    expect(plain).not.toContain("!important");
    expect(plain).not.toContain("@media");
    expect(plain).not.toContain("@scope");
    expect(plain).not.toContain("--shadow-card:");
    const css = await tester.css("shadow:card");
    expect(css).toContain('@property --app-shadow{syntax:"*";inherits:false;}');
    expect(css).toContain("var(--app-shadow-color, blue)");
  });

  it("retains only referenced theme variables in on-demand output, including cache hits", async () => {
    const tester = await themeTester({ preflight: "on-demand" });
    const first = await tester.css("shadow:variable", { preflights: true });
    await tester.css("shadow:card", { preflights: true });
    const cached = await tester.css("shadow:variable", { preflights: true });
    expect(cached).toBe(first);
    expect(first).toContain("--color-shadow:1 2 3;");
    expect(first).not.toContain("--color-unused:");
    expect(first).not.toContain("--shadow-card:");
    expect(first).not.toContain("0 0 30px");
    expect(first).toContain("0 0 20px var(--T-shadow-color, rgb(var(--color-shadow)))");
  });

  it("recognizes color functions whose variables expand to multiple channels", async () => {
    const tester = await createTester({ config: { presets: [presetStandard()], theme: { shadow: { channels: ["0 0 2px rgb(var(--channels))", "0 0 3px color(srgb var(--channels))"] } } }, generate: { minify: true } });
    const css = (await tester.rule("shadow:channels"))!;
    expect(css).toContain("0 0 2px var(--T-shadow-color, rgb(var(--channels))),0 0 3px var(--T-shadow-color, color(srgb var(--channels)))");
  });

  it("continues requiring base keys and rejecting CSS-wide composed slots", async () => {
    const tester = await createTester({ config: { presets: [presetStandard()], theme: { themes: { ocean: { shadow: { only: ["0 0 4px blue"] } } } } } });
    await tester.assertMatched(["shadow:only", "shadow:inherit", "shadow:[initial]", "inset-shadow:unset"], []);
  });

  it("rebuilds partitions after live theme, key and mode mutations", async () => {
    const tester = await createTester({ config: { presets: [presetStandard()], theme: { shadow: { card: ["0 0 2px red"] } } }, generate: { minify: true } });
    await tester.generator.setConfig(tester.generator.userConfig);
    const live = tester.generator.config.theme as Theme;
    expect(await tester.rule("shadow:card")).not.toContain("@scope ");
    live.themes = { ocean: { shadow: { card: ["0 0 20px blue"] } } };
    const themed = (await tester.rule("shadow:card"))!;
    expect(themed).toContain("0 0 20px var(--T-shadow-color, blue)");
    expect(themed).toContain("@scope ");
    live.themes.ocean.modes = { sepia: { semanticColors: { shadow: "1 2 3" } } };
    live.themes.forest = { shadow: { card: ["0 0 30px green"] } };
    const updated = await tester.css("shadow:card");
    expect(updated).toContain('[data-css-mode="sepia"]');
    expect(updated).toContain("--T-context-mode-sepia-root:initial;");
    expect(updated).toContain("0 0 30px var(--T-shadow-color, green)");
    delete live.themes;
    expect(await tester.rule("shadow:card")).not.toContain("@scope ");
  });
});
