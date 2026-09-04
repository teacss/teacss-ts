import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const BOX = `skeleton min-h:8 w:[24rem] max-w:100% p-x:3 rd:$radius-md border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("placeholder", [
    {
      caption: "skeleton — a non-interactive placeholder that preserves the content shape",
      node: <span className={BOX}>Loading placeholder</span>,
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/skeleton",
  component: VariantGrid,
  args: { rows },
});

export const Skeleton = meta.story({ name: "skeleton" });
