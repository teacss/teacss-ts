import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/tables",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TableLayout: Story = { name: "table-layout", render: propRender("tables", "table-layout") };
export const BorderCollapse: Story = { name: "border-collapse", render: propRender("tables", "border-collapse") };
export const BorderSpacing: Story = { name: "border-spacing", render: propRender("tables", "border-spacing") };
export const CaptionSide: Story = { name: "caption-side", render: propRender("tables", "caption-side") };
export const EmptyCells: Story = { name: "empty-cells", render: propRender("tables", "empty-cells") };
