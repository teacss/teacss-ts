import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./chevron.usage.json";

const rows = [
  specimenRow("directions", [
    {
      captionKind: "code",
      caption: "chevron-up · chevron-down · chevron-left · chevron-right",
      node: (
        <div className="stack-row gap:4">
          <span aria-hidden="true" className="chevron-up" />
          <span aria-hidden="true" className="chevron-down" />
          <span aria-hidden="true" className="chevron-left" />
          <span aria-hidden="true" className="chevron-right" />
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--chevron", rows, ["chevron-up-chevron-down-chevron-left-chevron-right"], usage, "chevron"),
});

export const Chevron = meta.story({ name: "chevron" });
