import { describe, expect, it } from "bun:test";
import { createTester } from "@teacss/rule-testers";
import MagicString from "magic-string";
import { presetStandard } from "./index";

describe("presetStandard", () => {
  it("registers the variant group transformer", () => {
    const preset = presetStandard();

    expect(preset.transformers?.map((transformer) => transformer.name)).toContain("@teacss/transformer-variant-group");
  });

  it("expands variant groups through the standard preset transformer", async () => {
    const preset = presetStandard();
    const transformer = preset.transformers?.find((transformer) => transformer.name === "@teacss/transformer-variant-group");

    expect(transformer).toBeDefined();

    const code = new MagicString("cursor:(pointer wait)");
    await transformer!.transform(code, "fixture.tsx", {} as never);

    expect(code.toString()).toBe("cursor:pointer cursor:wait");

    const tester = await createTester(presetStandard, {
      generate: {
        minify: true,
      },
    });

    await tester.assertRule(code.toString(), ".cursor\\:pointer{cursor:pointer;}.cursor\\:wait{cursor:wait;}");
  });
});
