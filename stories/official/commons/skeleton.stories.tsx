import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-skeleton.json";

const BOX = `skeleton min-h:8 p-x:3 bg-color:neutral-150 outline-width:1@forced-colors outline-style:solid@forced-colors ${tone.outline}`;

const rows = [
  specimenRow("placeholder", [
    {
      caption: "skeleton — Default corners stay consistent regardless of siblings; keep the loading explanation outside the decorative shape.",
      node: (
        <div className="stack-column gap:2 w:[24rem] max-w:100%">
          <span aria-hidden="true" className={`${BOX} w:100%`}>
            <span>Placeholder dimensions</span>
          </span>
          <p className={`text-caption m:0 ${tone.muted}`}>Loading preview…</p>
        </div>
      ),
    },
    {
      caption: "skeleton · rd:4x — Override all four corners explicitly when a larger radius is needed.",
      node: <span aria-hidden="true" className={`${BOX} rd:4x w:[12rem] max-w:100%`} />,
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--skeleton", rows, ["skeleton", "skeleton-rd-4x"], learningRules, "skeleton"),
});

export const Skeleton = meta.story({ name: "skeleton" });
