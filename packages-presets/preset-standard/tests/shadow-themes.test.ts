import { describe, expect, it } from "bun:test";
import { presetStandard } from "../src/index";
import type { PresetStandardOptions, Theme } from "../src/types";
import { createTester } from "./tester";

const theme: Theme = {
  shadow: { card: ["0 0 2px red"], variable: ["0 0 2px rgb(var(--color-shadow))"] },
  insetShadow: { card: ["inset 0 0 3px red"] },
  textShadow: { card: ["0 0 4px red"] },
  semanticColors: { shadow: "1 2 3", unused: "4 5 6" },
};

function themeTester(options: PresetStandardOptions = {}) {
  return createTester({ config: { presets: [presetStandard(options)], theme, shortcuts: { card: "shadow:card!@data-active" } }, generate: { minify: true } });
}

describe("global shadow templates", () => {
  it("uses global templates regardless of role selection", async () => {
    const tester = await themeTester();
    const css = (await tester.rule(["shadow:card", "inset-shadow:card", "text-shadow:card"]))!;
    expect(css).toContain("0 0 2px var(--T-shadow-color, var(--shadow-ambient, red))");
    expect(css).toContain("inset 0 0 3px var(--T-inset-shadow-color, red)");
    expect(css).toContain("0 0 4px var(--T-text-shadow-color, red)");
    expect(css).not.toContain("@scope ");
    await tester.assertMatched(["shadow:missing", "shadow:inherit", "shadow:[initial]", "inset-shadow:unset"], []);
  });

  it("preserves raw variable ownership and conditional shortcuts without preflight", async () => {
    const tester = await themeTester({ preflight: false, variablePrefix: "app-" });
    expect(await tester.preflights("card@md")).not.toContain("--shadow-card:");
    const css = (await tester.rule("shadow:$shadow-card"))!;
    expect(css).toContain("--app-shadow:var(--shadow-card)");
    expect(css).not.toContain("var(--app-shadow-color,");
    expect((css.match(/box-shadow:/g) ?? []).length).toBe(1);
    expect(await tester.css("shadow:card")).toContain('@property --app-shadow{syntax:"*";inherits:false;}');
  });

  it("keeps root conditions outside wrappers and preserves local shadow color on pseudo-elements", async () => {
    const tester = await themeTester({ preflight: false, variablePrefix: "app-" });
    const css = (await tester.rule("shadow:variable@dark@[:where(&)]@::before"))!;
    expect(css).toContain('):is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *)::before{');
    expect(css).toContain("0 0 2px var(--app-shadow-color, var(--shadow-ambient, rgb(var(--color-shadow))))");
    expect(css.match(/:root:where/g)).toHaveLength(1);
    expect(css).not.toContain("@scope");
    expect(css).not.toContain("context-");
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
    expect(first).toContain("0 0 2px var(--T-shadow-color, var(--shadow-ambient, rgb(var(--color-shadow))))");
  });

  it("recognizes color functions whose variables expand to multiple channels", async () => {
    const tester = await createTester({ config: { presets: [presetStandard()], theme: { shadow: { channels: ["0 0 2px rgb(var(--channels))", "0 0 3px color(srgb var(--channels))"] } } }, generate: { minify: true } });
    const css = (await tester.rule("shadow:channels"))!;
    expect(css).toContain("0 0 2px var(--T-shadow-color, var(--shadow-ambient, rgb(var(--channels)))),0 0 3px var(--T-shadow-color, var(--shadow-ambient, color(srgb var(--channels))))");
  });

  it("rebuilds after global shadow mutations", async () => {
    const tester = await themeTester();
    await tester.generator.setConfig(tester.generator.userConfig);
    const live = tester.generator.config.theme as Theme;
    expect(await tester.rule("shadow:card")).toContain("0 0 2px var(--T-shadow-color, var(--shadow-ambient, red))");
    live.shadow!.card = ["0 0 20px blue", "0 0 30px green"];
    expect(await tester.rule("shadow:card")).toContain("0 0 20px var(--T-shadow-color, var(--shadow-ambient, blue)),0 0 30px var(--T-shadow-color, var(--shadow-ambient, green))");
  });
});
