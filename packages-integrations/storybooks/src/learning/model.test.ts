import { expect, test } from "bun:test";
import { spacingDefinition } from "../../../../stories/standard/_learning/spacing";
import { defaultLearningArgs, learningCode, learningShareUrl, normalizeLearningArgs } from "./model";

test("restores valid shared state and removes parameters owned by another scene", () => {
  const padding = spacingDefinition("padding");
  expect(normalizeLearningArgs(padding, { scene: "logical", edge: "u", value: 8, direction: "rtl", writingMode: "vertical-rl", centered: true })).toEqual({ scene: "logical", edge: "u", value: 8, direction: "rtl", writingMode: "vertical-rl" });
  expect(normalizeLearningArgs(padding, { scene: "physical", edge: "inline", value: -4 })).toEqual({ scene: "physical", edge: "t", value: 4 });
  expect(normalizeLearningArgs(padding, { scene: "unknown", value: 8 })).toEqual({ scene: "all", value: 8 });
  const valid = defaultLearningArgs(padding, "logical");
  expect(normalizeLearningArgs(padding, valid)).toEqual(valid);
});

test("reference application has explicit supported forms and changes consumer code", () => {
  const padding = spacingDefinition("padding");
  expect(padding.applyToken?.("p-u:8")).toEqual({ scene: "logical", edge: "u", value: 8, direction: "ltr", writingMode: "horizontal-tb" });
  expect(padding.applyToken?.("p:inherit")).toBeNull();
  const code = learningCode(padding, { scene: "all", value: 8 });
  expect(code).toContain('className="p:8"');
  expect(code).not.toContain("data-learning-target");
  expect(code).not.toContain("LearningWorkbench");
});

test("sharing constructs current normalized args and preserves globals", () => {
  const url = new URL(learningShareUrl("https://example.test/iframe.html?id=old&args=value:2&viewMode=story", "standard-spacing--padding", { scene: "all", value: 8 }, { theme: "dark", primary: "blue", unknown: "x" }));
  expect(url.pathname).toBe("/");
  expect(url.searchParams.get("path")).toBe("/story/standard-spacing--padding");
  expect(url.searchParams.get("args")).toBe("scene:all;value:8");
  expect(url.searchParams.get("globals")).toBe("theme:dark;primary:blue");
  expect(url.searchParams.has("id")).toBe(false);
});

test("sharing preserves boolean types through Storybook URL decoding", () => {
  const url = new URL(learningShareUrl("https://example.test/", "standard-bases--condition", { scene: "group-state", groupActive: true }));
  expect(url.searchParams.get("args")).toBe("scene:group-state;groupActive:!true");
});
