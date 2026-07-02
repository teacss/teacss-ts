import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BorderCollapseDemo, BorderSpacingDemo, CaptionSideDemo, EmptyCellsDemo, TableLayoutDemo } from "./TablesDemo";

const meta = {
  title: "standard/tables",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TableLayout: Story = { name: "table-layout", render: propRender("tables", "table-layout", TableLayoutDemo) };
export const BorderCollapse: Story = { name: "border-collapse", render: propRender("tables", "border-collapse", BorderCollapseDemo) };
export const BorderSpacing: Story = { name: "border-spacing", render: propRender("tables", "border-spacing", BorderSpacingDemo) };
export const CaptionSide: Story = { name: "caption-side", render: propRender("tables", "caption-side", CaptionSideDemo) };
export const EmptyCells: Story = { name: "empty-cells", render: propRender("tables", "empty-cells", EmptyCellsDemo) };
