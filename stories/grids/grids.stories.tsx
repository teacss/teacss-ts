import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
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
  title: "standard/grids",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GridColumns: Story = standardStory("grids", "grid-columns", GridColumnsDemo);
export const GridRows: Story = standardStory("grids", "grid-rows", GridRowsDemo);
export const GridAutoFlow: Story = standardStory("grids", "grid-auto-flow", GridAutoFlowDemo);
export const GridAutoColumns: Story = standardStory("grids", "grid-auto-columns", GridAutoColumnsDemo);
export const GridAutoRows: Story = standardStory("grids", "grid-auto-rows", GridAutoRowsDemo);
export const GridArea: Story = standardStory("grids", "grid-area", GridAreaDemo);
export const GridTemplateAreas: Story = standardStory("grids", "grid-template-areas", GridTemplateAreasDemo);
export const GridColumn: Story = standardStory("grids", "grid-column", GridColumnDemo);
export const GridColumnSpan: Story = standardStory("grids", "grid-column-span", GridColumnSpanDemo);
export const GridColumnStart: Story = standardStory("grids", "grid-column-start", GridColumnStartDemo);
export const GridColumnEnd: Story = standardStory("grids", "grid-column-end", GridColumnEndDemo);
export const GridRow: Story = standardStory("grids", "grid-row", GridRowDemo);
export const GridRowSpan: Story = standardStory("grids", "grid-row-span", GridRowSpanDemo);
export const GridRowStart: Story = standardStory("grids", "grid-row-start", GridRowStartDemo);
export const GridRowEnd: Story = standardStory("grids", "grid-row-end", GridRowEndDemo);
export const ItemDirection: Story = standardStory("grids", "item-direction", ItemDirectionDemo);
export const ItemTrack: Story = standardStory("grids", "item-track", ItemTrackDemo);
export const ItemWrap: Story = standardStory("grids", "item-wrap", ItemWrapDemo);
export const ItemCross: Story = standardStory("grids", "item-cross", ItemCrossDemo);
export const ItemPack: Story = standardStory("grids", "item-pack", ItemPackDemo);
export const FlowTolerance: Story = standardStory("grids", "flow-tolerance", FlowToleranceDemo);
