import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const BOX = `skeleton min-h:8 w:100% p-x:3 rd:$radius-md bg-color:$color-muted outline-width:1@forced-colors outline-style:solid@forced-colors ${tone.outline}`;

const rows = [
  specimenRow("placeholder", [
    {
      caption: "skeleton — Hide decorative sizing content; keep the loading explanation outside the shape.",
      node: (
        <div className="vstack gap:2 w:[24rem] max-w:100%">
          <span aria-hidden="true" className={BOX}>
            <span>Placeholder dimensions</span>
          </span>
          <p className={`text-caption m:0 ${tone.muted}`}>Loading preview…</p>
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

export const Skeleton = meta.story({ name: "skeleton" });
