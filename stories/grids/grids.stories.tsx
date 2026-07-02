import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  FlowToleranceDemo,
  GridAreaDemo,
  GridAutoColumnsDemo,
  GridAutoFlowDemo,
  GridAutoRowsDemo,
  GridColumnDemo,
  GridColumnEndDemo,
  GridColumnSpanDemo,
  GridColumnStartDemo,
  GridColumnsDemo,
  GridRowDemo,
  GridRowEndDemo,
  GridRowSpanDemo,
  GridRowStartDemo,
  GridRowsDemo,
  GridTemplateAreasDemo,
  ItemCrossDemo,
  ItemDirectionDemo,
  ItemPackDemo,
  ItemTrackDemo,
  ItemWrapDemo,
} from "../grid/GridDemo";

const meta = {
  title: "standard/grids",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GridColumns: Story = { name: "grid-columns", render: propRender("grids", "grid-columns", GridColumnsDemo) };
export const GridRows: Story = { name: "grid-rows", render: propRender("grids", "grid-rows", GridRowsDemo) };
export const GridAutoFlow: Story = { name: "grid-auto-flow", render: propRender("grids", "grid-auto-flow", GridAutoFlowDemo) };
export const GridAutoColumns: Story = { name: "grid-auto-columns", render: propRender("grids", "grid-auto-columns", GridAutoColumnsDemo) };
export const GridAutoRows: Story = { name: "grid-auto-rows", render: propRender("grids", "grid-auto-rows", GridAutoRowsDemo) };
export const GridArea: Story = { name: "grid-area", render: propRender("grids", "grid-area", GridAreaDemo) };
export const GridTemplateAreas: Story = { name: "grid-template-areas", render: propRender("grids", "grid-template-areas", GridTemplateAreasDemo) };
export const GridColumn: Story = { name: "grid-column", render: propRender("grids", "grid-column", GridColumnDemo) };
export const GridColumnSpan: Story = { name: "grid-column-span", render: propRender("grids", "grid-column-span", GridColumnSpanDemo) };
export const GridColumnStart: Story = { name: "grid-column-start", render: propRender("grids", "grid-column-start", GridColumnStartDemo) };
export const GridColumnEnd: Story = { name: "grid-column-end", render: propRender("grids", "grid-column-end", GridColumnEndDemo) };
export const GridRow: Story = { name: "grid-row", render: propRender("grids", "grid-row", GridRowDemo) };
export const GridRowSpan: Story = { name: "grid-row-span", render: propRender("grids", "grid-row-span", GridRowSpanDemo) };
export const GridRowStart: Story = { name: "grid-row-start", render: propRender("grids", "grid-row-start", GridRowStartDemo) };
export const GridRowEnd: Story = { name: "grid-row-end", render: propRender("grids", "grid-row-end", GridRowEndDemo) };
export const ItemDirection: Story = { name: "item-direction", render: propRender("grids", "item-direction", ItemDirectionDemo) };
export const ItemTrack: Story = { name: "item-track", render: propRender("grids", "item-track", ItemTrackDemo) };
export const ItemWrap: Story = { name: "item-wrap", render: propRender("grids", "item-wrap", ItemWrapDemo) };
export const ItemCross: Story = { name: "item-cross", render: propRender("grids", "item-cross", ItemCrossDemo) };
export const ItemPack: Story = { name: "item-pack", render: propRender("grids", "item-pack", ItemPackDemo) };
export const FlowTolerance: Story = { name: "flow-tolerance", render: propRender("grids", "flow-tolerance", FlowToleranceDemo) };
