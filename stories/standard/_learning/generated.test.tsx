import { expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { learningCode, learningCss } from "@teacss/storybooks/learning";
import { renderStoryNode } from "@teacss/storybooks/testing";
import choices from "./choices.generated.json";
import { generatedLearningDefinition } from "./generated";

test("every Inset choice carries its positioning context into copied markup and real CSS", async () => {
  const definition = generatedLearningDefinition("spacing", "inset", choices.spacing.inset)!;
  const generator = await createGenerator({ presets: [presetStandard()] });
  definition.rules = {};
  for (const choice of choices.spacing.inset) {
    const args = { scene: "values", choice: choice.key };
    for (const token of definition.scenes.values.tokens(args)) {
      const { css } = await generator.generate(token, { preflights: false });
      expect(css).not.toBe("");
      definition.rules[token] = css;
    }
    const code = learningCode(definition, args);
    expect(code).toContain('className="pos:relative"');
    expect(code).toContain(`className="pos:absolute ${choice.token}"`);
    expect(code).toContain("Target");
    expect(code).not.toContain("data-learning-");
    const css = learningCss(definition, args);
    expect(css).toContain("position:relative");
    expect(css).toContain("position:absolute");
    expect(css).not.toContain("Rule unavailable");
  }
});

test("every Variable choice copies its parent definition and a real child consumer", async () => {
  const definition = generatedLearningDefinition("bases", "variable", choices.bases.variable)!;
  const generator = await createGenerator({ presets: [presetStandard()] });
  definition.rules = {};
  const contexts: Record<string, { parent: string; consumer: string; property: string }> = {
    "$gap:1rem": { parent: "$gap:1rem", consumer: "p:$gap", property: "--gap" },
    "$brand:$color-primary-900": { parent: "$brand:$color-primary-900", consumer: "bg-color:$brand", property: "--brand" },
    "$x:$gap": { parent: "$gap:1rem $x:$gap", consumer: "w:$x", property: "--x" },
    "m:$gap": { parent: "$gap:1rem", consumer: "m:$gap", property: "margin" },
    "p:$gap": { parent: "$gap:1rem", consumer: "p:$gap", property: "padding" },
    "w:$gap": { parent: "$gap:1rem", consumer: "w:$gap", property: "width" },
  };
  expect(choices.bases.variable).toHaveLength(Object.keys(contexts).length);
  for (const choice of choices.bases.variable) {
    const args = { scene: "values", choice: choice.key };
    const scene = definition.scenes.values;
    const context = contexts[choice.token];
    const html = renderStoryNode(scene.render(args));
    expect(html).toMatch(new RegExp(`<div class="${context.parent.replaceAll("$", "\\$")}"[^>]*>[\\s\\S]*<div class="${context.consumer.replaceAll("$", "\\$")}"`));
    expect(html.match(/data-learning-target=""/g)).toHaveLength(1);
    expect(scene.properties?.(args)).toContain(context.property);
    const code = learningCode(definition, args);
    expect(code).toContain(`className="${context.parent}"`);
    expect(code).toContain(`className="${context.consumer}"`);
    expect(code).not.toContain("data-learning-");
    for (const token of scene.tokens(args)) {
      const { css } = await generator.generate(token, { preflights: false });
      expect(css).not.toBe("");
      definition.rules[token] = css;
    }
    expect(scene.tokens(args)).toContain(context.consumer);
    for (const token of context.parent.split(" ")) expect(scene.tokens(args)).toContain(token);
    expect(learningCss(definition, args)).not.toContain("Rule unavailable");
  }
});
