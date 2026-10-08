import { describe, expect, it } from "bun:test";
import { learningCode, normalizeLearningArgs } from "@teacss/storybooks/learning";
import { iconLearning, iconStoryParameters } from "./iconLearning";
import { iconRulesManifest, loadIconRule } from "./rules.generated/loader.generated";

describe("icon in-page learning", () => {
  it("validates selections within each complete bundled collection", () => {
    for (const [collection, catalog] of Object.entries(iconRulesManifest.collections)) {
      const definition = iconLearning(collection);
      expect(Object.keys(catalog.entries)).toHaveLength(catalog.count);
      expect(normalizeLearningArgs(definition, { scene: "unknown", icon: "not-a-real-icon" })).toEqual({ scene: "icon", icon: catalog.defaultIcon });
      expect(iconStoryParameters(collection).parameters.teacssLearning.controls).toBe(false);
    }
  });

  it("copies alias and digit-leading names from the same selected state", async () => {
    const lucide = iconLearning("lucide");
    expect(learningCode(lucide, { scene: "icon", icon: "alarm-check" })).toContain("icon:lucide-alarm-check");
    expect(await loadIconRule("lucide", "alarm-check")).toContain(".icon\\:lucide-alarm-check");
    expect(learningCode(iconLearning("crypto"), { scene: "icon", icon: "0xbtc" })).toContain("icon:crypto-0xbtc");
    expect(await loadIconRule("crypto", "0xbtc")).toContain(".icon\\:crypto-0xbtc");
  });

  it("uses real mask CSS for monochrome collections and images for color collections", async () => {
    for (const [collection, name] of [
      ["lucide", "house"],
      ["carbon", "sun"],
      ["brands", "github"],
    ])
      expect(await loadIconRule(collection, name)).toContain("mask");
    for (const [collection, name] of [
      ["flagpack", "nl"],
      ["crypto", "btc"],
    ])
      expect(await loadIconRule(collection, name)).toContain("background:url(");
    await expect(loadIconRule("lucide", "__proto__")).rejects.toThrow();
    await expect(loadIconRule("other", "house")).rejects.toThrow();
  });
});
