import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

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
      caption: "content-inline-bounds keeps a child within the available inline size.",
      node: (
        <div className="w:40 border-width:1">
          <div className="content-inline-bounds">Bounded content</div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({ title: "official/commons", component: VariantGrid, args: { rows } });
export const Content = meta.story({ name: "content" });
