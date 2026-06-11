import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { TablesDemo } from "./TablesDemo";

const meta = {
  title: "rules/tables",
  component: TablesDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TablesDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(TablesDemo) };
export const BorderCollapse: Story = { name: "border-collapse", render: propRender("tables", "border-collapse") };
export const TableLayout: Story = { name: "table-layout", render: propRender("tables", "table-layout") };
export const CaptionSide: Story = { name: "caption-side", render: propRender("tables", "caption-side") };
export const EmptyCells: Story = { name: "empty-cells", render: propRender("tables", "empty-cells") };
export const BorderSpacing: Story = { name: "border-spacing", render: propRender("tables", "border-spacing") };
