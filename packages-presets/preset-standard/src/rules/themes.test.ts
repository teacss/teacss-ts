import { describe, expect, it } from "bun:test";
import { createTester } from "../../tests/tester";
import { presetStandard } from "../index";

const testerPromise = createTester({
  config: {
    presets: [presetStandard()],
    theme: { themes: { ocean: { colors: { brand: { "500": "#0e7490" } } } } },
  },
  generate: { minify: true },
});

describe("theme variant activator", () => {
  it("marks a declared theme class matched, emitting only the internal indicator", async () => {
    const result = await (await testerPromise).generate(["theme-ocean"]);
    expect(result.matched.has("theme-ocean")).toEqual(true);
    expect(result.getLayer("utilities")).toEqual(".theme-ocean{--T-theme:ocean;}");
  });

  it("leaves an undeclared theme class unmatched", async () => {
    const result = await (await testerPromise).generate(["theme-forest"]);
    expect(result.matched.has("theme-forest")).toEqual(false);
  });

  it("stays unmatched when no themes are declared at all", async () => {
    const bare = await createTester({ config: { presets: [presetStandard()] }, generate: { minify: true } });
    const result = await bare.generate(["theme-ocean"]);
    expect(result.matched.has("theme-ocean")).toEqual(false);
  });
});
