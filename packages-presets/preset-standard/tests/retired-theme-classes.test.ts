import { describe, expect, it } from "bun:test";
import { resolveEntryConfig } from "@teacss/config";
import { presetStandard } from "../src/index";
import { createTester } from "./tester";

const testerPromise = resolveEntryConfig('@presets "standard"; @primary "blue";', import.meta.dir).then(({ config }) => createTester({ config, generate: { minify: true } }));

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
