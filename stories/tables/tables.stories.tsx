import type { StoryObj } from "@storybook/react";
import { standardMeta, standardStory } from "../_vocab/standardStory";
import { BorderCollapseDemo, BorderSpacingDemo, CaptionSideDemo, EmptyCellsDemo, TableLayoutDemo } from "./TablesDemo";

const meta = standardMeta("tables");

export default meta;
type Story = StoryObj<typeof meta>;

export const TableLayout: Story = standardStory("tables", "table-layout", TableLayoutDemo);
export const BorderCollapse: Story = standardStory("tables", "border-collapse", BorderCollapseDemo);
export const BorderSpacing: Story = standardStory("tables", "border-spacing", BorderSpacingDemo);
export const CaptionSide: Story = standardStory("tables", "caption-side", CaptionSideDemo);
export const EmptyCells: Story = standardStory("tables", "empty-cells", EmptyCellsDemo);
