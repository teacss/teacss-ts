import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/grids",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GridColumns: Story = { name: "grid-columns", render: propRender("grids", "grid-columns") };
export const GridRows: Story = { name: "grid-rows", render: propRender("grids", "grid-rows") };
export const GridAutoFlow: Story = { name: "grid-auto-flow", render: propRender("grids", "grid-auto-flow") };
export const GridAutoColumns: Story = { name: "grid-auto-columns", render: propRender("grids", "grid-auto-columns") };
export const GridAutoRows: Story = { name: "grid-auto-rows", render: propRender("grids", "grid-auto-rows") };
export const GridArea: Story = { name: "grid-area", render: propRender("grids", "grid-area") };
export const GridTemplateAreas: Story = { name: "grid-template-areas", render: propRender("grids", "grid-template-areas") };
export const GridColumn: Story = { name: "grid-column", render: propRender("grids", "grid-column") };
export const GridColumnSpan: Story = { name: "grid-column-span", render: propRender("grids", "grid-column-span") };
export const GridColumnStart: Story = { name: "grid-column-start", render: propRender("grids", "grid-column-start") };
export const GridColumnEnd: Story = { name: "grid-column-end", render: propRender("grids", "grid-column-end") };
export const GridRow: Story = { name: "grid-row", render: propRender("grids", "grid-row") };
export const GridRowSpan: Story = { name: "grid-row-span", render: propRender("grids", "grid-row-span") };
export const GridRowStart: Story = { name: "grid-row-start", render: propRender("grids", "grid-row-start") };
export const GridRowEnd: Story = { name: "grid-row-end", render: propRender("grids", "grid-row-end") };
export const ItemDirection: Story = { name: "item-direction", render: propRender("grids", "item-direction") };
export const ItemTrack: Story = { name: "item-track", render: propRender("grids", "item-track") };
export const ItemWrap: Story = { name: "item-wrap", render: propRender("grids", "item-wrap") };
export const ItemCross: Story = { name: "item-cross", render: propRender("grids", "item-cross") };
export const ItemPack: Story = { name: "item-pack", render: propRender("grids", "item-pack") };
export const FlowTolerance: Story = { name: "flow-tolerance", render: propRender("grids", "flow-tolerance") };
