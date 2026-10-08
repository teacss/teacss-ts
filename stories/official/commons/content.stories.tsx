import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-content.json";

const rows = [
  specimenRow("content-wrap", [
    {
      caption: "content-wrap allows a flex item to shrink and break long words.",
      node: (
        <div className="d:flex w:40 border-width:1">
          <span className="content-wrap">supercalifragilisticexpialidocious</span>
        </div>
      ),
    },
  ]),
  specimenRow("content-inline-bounds", [
    {
      caption: "content-inline-bounds sets a zero minimum and a 100% maximum inline size; it does not force the child to fill its parent.",
      node: (
        <div className="inline-size:40 border-width:1">
          <div className="content-inline-bounds inline-size:20">Bounded content</div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--content", rows, ["content-wrap", "content-inline-bounds"], learningRules, "content"),
});
export const Content = meta.story({ name: "content" });
