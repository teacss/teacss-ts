import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { BorderCollapseDemo, BorderSpacingDemo, CaptionSideDemo, EmptyCellsDemo, TableLayoutDemo } from "./TablesDemo";

const meta = {
  title: "standard/tables",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("tables");

export const TableLayout: Story = story("table-layout", TableLayoutDemo);
export const BorderCollapse: Story = story("border-collapse", BorderCollapseDemo);
export const BorderSpacing: Story = story("border-spacing", BorderSpacingDemo);
export const CaptionSide: Story = story("caption-side", CaptionSideDemo);
export const EmptyCells: Story = story("empty-cells", EmptyCellsDemo);
