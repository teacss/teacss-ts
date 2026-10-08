import { beforeAll, describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { defaultLearningArgs, type LearningArgs, type LearningDefinition, learningCode, learningCss, normalizeLearningArgs } from "@teacss/storybooks/learning";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { contextualCandidates, contextualDefinition } from "./contextual";

const rules: Record<string, string> = {};
beforeAll(async () => {
  const generator = await createGenerator({ presets: [presetStandard()] });
  for (const token of contextualCandidates) {
    const { css } = await generator.generate(token, { preflights: false });
    expect(css, token).not.toBe("");
    rules[token] = css;
  }
});

function definition(category: string, property: string): LearningDefinition {
  const value = contextualDefinition(category, property, rules);
  if (!value) throw new Error(`Missing contextual definition: ${category}/${property}`);
  return value;
}

function choices(definition: LearningDefinition): LearningArgs[] {
  return Object.entries(definition.scenes).flatMap(([scene, descriptor]) => {
    let inputs = [defaultLearningArgs(definition, scene)];
    for (const [key, parameter] of Object.entries(descriptor.parameters ?? {})) inputs = inputs.flatMap((args) => parameter.options.map((value) => ({ ...args, [key]: value })));
    return inputs;
  });
}

describe("Standard contextual learning", () => {
  it("retains the four existing story identities without claiming unrelated properties", () => {
    expect(definition("flexbox", "flex-direction").id).toBe("standard-flexbox--flex-direction");
    expect(definition("bases", "condition").id).toBe("standard-bases--condition");
    expect(definition("bases", "responsive").id).toBe("standard-bases--responsive");
    expect(definition("animations", "animation-duration").id).toBe("standard-animations--animation-duration");
    expect(contextualDefinition("animations", "animation-name")).toBeUndefined();
    expect(contextualDefinition("spacing", "padding")).toBeUndefined();
  });

  it("has real generated CSS and consumer markup for every finite scene configuration", () => {
    for (const [category, property] of [
      ["flexbox", "flex-direction"],
      ["bases", "condition"],
      ["bases", "responsive"],
      ["animations", "animation-duration"],
    ]) {
      const example = definition(category, property);
      for (const args of choices(example)) {
        const css = learningCss(example, args);
        const code = learningCode(example, args);
        expect(css, JSON.stringify(args)).not.toBe("");
        expect(css).not.toContain("Rule unavailable");
        expect(code).not.toBe("");
        expect(code).not.toMatch(/<(ObservedSample|ConditionSample|RootLanguageSample|AnimationSample)\b/);
        expect(code).not.toContain("data-learning-");
        expect(renderStoryNode(example.scenes[String(args.scene)].render(args))).not.toBe("");
      }
    }
  });

  it("keeps flex direction independent of DOM order and scopes writing context to its container", () => {
    const example = definition("flexbox", "flex-direction");
    const args = normalizeLearningArgs(example, { scene: "writing-context", flexDirection: "row-reverse", textDirection: "rtl", writingMode: "vertical-rl" });
    const code = learningCode(example, args);
    expect(code).toContain('dir="rtl"');
    expect(code).toContain("writing-mode:vertical-rl");
    expect(code).toContain("d:flex flex-direction:row-reverse");
    expect([...code.matchAll(/>\s*([123])\s*<\/div>/g)].map((match) => match[1])).toEqual(["1", "2", "3"]);
    expect(learningCode(example, { scene: "non-flex", flexDirection: "column" })).toContain("d:block flex-direction:column");
    expect(normalizeLearningArgs(example, { scene: "non-flex", flexDirection: "column", textDirection: "rtl", writingMode: "vertical-rl" })).toEqual({ scene: "non-flex", flexDirection: "column" });
    expect(example.applyToken?.("flex-direction:inherit")).toBeNull();
  });

  it("shows full selectors for child and subject hover, including real media wrappers", () => {
    const example = definition("bases", "condition");
    const child = { scene: "target-hover", targetOwner: "child" };
    const subject = { scene: "target-hover", targetOwner: "subject" };
    expect(learningCode(example, child)).toContain("text-color:red-500@>li:hover");
    expect(learningCode(example, subject)).toContain("text-color:red-500@>li@hover");
    expect(learningCss(example, child)).toMatch(/>\s*li:hover/);
    expect(learningCss(example, subject)).toMatch(/:hover\s*>\s*li/);
    const combined = learningCss(example, { scene: "combined" });
    expect(combined).toContain("@media (min-width: 1024px)");
    expect(combined).toContain("[data-css-group]:hover");
    expect(learningCode(example, { scene: "group-state", groupActive: true })).toContain('data-active=""');
    expect(learningCode(example, { scene: "group-state", groupActive: false })).not.toContain("data-active=");
    expect(learningCss(example, { scene: "subject-state", conditionState: "focus-visible" })).toContain(":focus-visible");
  });

  it("copies a full root-language context and preserves legal case-sensitive Args values", () => {
    const example = definition("bases", "condition");
    for (const rootLanguage of ["zh-CN", "zh-cn", "zh", "zh-Hans", "en"]) {
      const args = { scene: "root-language", rootLanguage };
      expect(normalizeLearningArgs(example, args)).toEqual(args);
      const code = learningCode(example, args);
      expect(code).toContain(`<html lang="${rootLanguage}">`);
      expect(code).toContain('lang="en"');
      expect(code).toContain('href="./generated.css"');
      expect(learningCss(example, args)).toContain('[lang="zh-cn" i]');
    }
    expect(normalizeLearningArgs(example, { scene: "root-language", rootLanguage: "invalid", groupActive: true })).toEqual({ scene: "root-language", rootLanguage: "zh-CN" });
  });

  it("uses inclusive viewport conditions and supplies the actual container parent", () => {
    const example = definition("bases", "responsive");
    expect(learningCss(example, { scene: "range" })).toContain("max-width: 1280px");
    expect(learningCss(example, { scene: "range" })).toContain("min-width: 1024px");
    const container = { scene: "container", containerWidth: 440 };
    expect(learningCode(example, container)).toContain("container-type:inline-size w:[440px]");
    expect(learningCode(example, container)).toContain("max-w:100%");
    expect(learningCss(example, container)).toContain("@container (min-width: 24rem)");
    expect(normalizeLearningArgs(example, { scene: "viewport", breakpoint: "sm", containerWidth: 440 })).toEqual({ scene: "viewport", breakpoint: "sm" });
  });

  it("includes keyframes, longhand duration and reduced-motion protection in copied animation examples", () => {
    const example = definition("animations", "animation-duration");
    for (const value of ["0", "200", "300", "500", "700", "1000"]) {
      const css = learningCss(example, { scene: "milliseconds", durationValue: value, animationPaused: false });
      expect(css).toContain(`animation-duration:${value === "0" ? "0s" : `${value}ms`}`);
      expect(css).toContain("@keyframes spin");
      expect(css).toContain("prefers-reduced-motion: reduce");
      expect(css).toContain("animation-play-state:paused !important");
    }
    expect(learningCss(example, { scene: "exact-time" })).toContain("animation-duration:2s");
    expect(learningCode(example, { scene: "exact-time" })).toContain("animation-duration:[2s]");
    expect(learningCode(example, { scene: "auto-time" })).toContain("animation-duration:auto");
    expect(learningCode(example, { scene: "milliseconds", animationPaused: true })).toContain("animation-play:paused!");
    expect(example.applyToken?.("animation-duration:[2s]")).toEqual({ scene: "exact-time", durationValue: "two-seconds", animationPaused: false });
    expect(example.applyToken?.("animation-duration:$duration")).toBeNull();
  });
});
