import { expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { learningCode, learningCss } from "@teacss/storybooks/learning";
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
