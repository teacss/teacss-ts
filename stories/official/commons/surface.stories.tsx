import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-surface.json";

const rows = [
  specimenRow("surfaces", [
    {
      caption: "surface-card, surface-panel, surface-popup and surface-overlay supply shape, border and optional depth; color stays with the application.",
      node: (
        <div className="stack-row flex-wrap:wrap gap:4 p:4">
          <div className={`surface-card p:4 ${tone.card}`}>surface-card</div>
          <div className={`surface-panel p:4 ${tone.card}`}>surface-panel</div>
          <div className={`surface-popup p:4 ${tone.card}`}>surface-popup</div>
          <div className={`surface-overlay p:4 ${tone.card}`}>surface-overlay</div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--surface", rows, ["surfaces"], learningRules, "surface"),
});
export const Surface = meta.story({ name: "surface" });
