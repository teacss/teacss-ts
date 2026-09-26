import { describe, expect, it } from "bun:test";
import { presetStandard } from "../src/index";
import { createTester } from "./tester";

const testerPromise = createTester({
  config: {
    presets: [presetStandard()],
    theme: { rolePalettes: { primary: ["blue"] } },
  },
  generate: { minify: true },
});

describe("retired theme class activator", () => {
  it("leaves old theme classes unmatched with role palettes configured", async () => {
    const result = await (await testerPromise).generate(["theme-ocean"]);
    expect(result.matched.has("theme-ocean")).toEqual(false);
    expect(result.getLayer("utilities")).toEqual("");
  });

  it("leaves an undeclared theme class unmatched", async () => {
    const result = await (await testerPromise).generate(["theme-forest"]);
    expect(result.matched.has("theme-forest")).toEqual(false);
  });

  it("stays unmatched without role palettes", async () => {
    const bare = await createTester({ config: { presets: [presetStandard()] }, generate: { minify: true } });
    const result = await bare.generate(["theme-ocean"]);
    expect(result.matched.has("theme-ocean")).toEqual(false);
  });
});
