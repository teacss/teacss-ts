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
} from "./GridDemo";

const meta = {
  title: "standard/grid",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GridColumns: Story = { name: "grid-columns", render: propRender("grid", "grid-columns", GridColumnsDemo) };
export const GridRows: Story = { name: "grid-rows", render: propRender("grid", "grid-rows", GridRowsDemo) };
export const GridAutoFlow: Story = { name: "grid-auto-flow", render: propRender("grid", "grid-auto-flow", GridAutoFlowDemo) };
export const ItemDirection: Story = { name: "item-direction", render: propRender("grid", "item-direction", ItemDirectionDemo) };
export const ItemTrack: Story = { name: "item-track", render: propRender("grid", "item-track", ItemTrackDemo) };
export const ItemWrap: Story = { name: "item-wrap", render: propRender("grid", "item-wrap", ItemWrapDemo) };
export const ItemCross: Story = { name: "item-cross", render: propRender("grid", "item-cross", ItemCrossDemo) };
export const ItemPack: Story = { name: "item-pack", render: propRender("grid", "item-pack", ItemPackDemo) };
export const FlowTolerance: Story = { name: "flow-tolerance", render: propRender("grid", "flow-tolerance", FlowToleranceDemo) };
export const GridAutoColumns: Story = { name: "grid-auto-columns", render: propRender("grid", "grid-auto-columns", GridAutoColumnsDemo) };
export const GridAutoRows: Story = { name: "grid-auto-rows", render: propRender("grid", "grid-auto-rows", GridAutoRowsDemo) };
export const GridArea: Story = { name: "grid-area", render: propRender("grid", "grid-area", GridAreaDemo) };
export const GridColumn: Story = { name: "grid-column", render: propRender("grid", "grid-column", GridColumnDemo) };
export const GridRow: Story = { name: "grid-row", render: propRender("grid", "grid-row", GridRowDemo) };
export const GridColumnSpan: Story = { name: "grid-column-span", render: propRender("grid", "grid-column-span", GridColumnSpanDemo) };
export const GridRowSpan: Story = { name: "grid-row-span", render: propRender("grid", "grid-row-span", GridRowSpanDemo) };
export const GridColumnStart: Story = { name: "grid-column-start", render: propRender("grid", "grid-column-start", GridColumnStartDemo) };
export const GridColumnEnd: Story = { name: "grid-column-end", render: propRender("grid", "grid-column-end", GridColumnEndDemo) };
export const GridRowStart: Story = { name: "grid-row-start", render: propRender("grid", "grid-row-start", GridRowStartDemo) };
export const GridRowEnd: Story = { name: "grid-row-end", render: propRender("grid", "grid-row-end", GridRowEndDemo) };
export const GridTemplateAreas: Story = { name: "grid-template-areas", render: propRender("grid", "grid-template-areas", GridTemplateAreasDemo) };
