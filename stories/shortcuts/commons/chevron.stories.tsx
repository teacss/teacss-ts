import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const rows = [
  specimenRow("directions", [
    {
      caption: "chevron-up · chevron-down · chevron-left · chevron-right",
      node: (
        <div className="hstack gap:4">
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
  title: "shortcuts/commons",
  component: VariantGrid,
  args: { rows },
});

export const Chevron = meta.story({ name: "chevron" });
