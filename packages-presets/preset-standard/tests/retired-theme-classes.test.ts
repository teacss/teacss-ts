import { describe, expect, it } from "bun:test";
import { presetStandard } from "../src/index";
import { createTester } from "./tester";

const testerPromise = createTester({
  config: {
    presets: [presetStandard()],
    theme: { themes: { ocean: { colors: { brand: { "500": "#0e7490" } } } } },
  },
  generate: { minify: true },
});

describe("retired theme class activator", () => {
  it("leaves declared theme classes unmatched without an indicator", async () => {
    const result = await (await testerPromise).generate(["theme-ocean"]);
    expect(result.matched.has("theme-ocean")).toEqual(false);
    expect(result.getLayer("utilities")).toEqual("");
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
