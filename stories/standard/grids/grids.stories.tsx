import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { GridAreaDemo, GridAreasDemo, GridAutoColumnsDemo, GridAutoFlowDemo, GridAutoRowsDemo, GridColumnDemo, GridColumnEndDemo, GridColumnSpanDemo, GridColumnStartDemo, GridColumnsDemo, GridRowDemo, GridRowEndDemo, GridRowSpanDemo, GridRowStartDemo, GridRowsDemo } from "./GridDemo";

const meta = {
  title: "standard/grids",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("grids");

export const GridAreas: Story = {
  ...story("grid-areas", GridAreasDemo),
  name: "grid-template-areas",
};
export const GridColumns: Story = {
  ...story("grid-columns", GridColumnsDemo),
  name: "grid-template-columns",
};
export const GridRows: Story = {
  ...story("grid-rows", GridRowsDemo),
  name: "grid-template-rows",
};
export const GridAutoFlow: Story = story("grid-auto-flow", GridAutoFlowDemo);
export const GridAutoColumns: Story = story("grid-auto-columns", GridAutoColumnsDemo);
export const GridAutoRows: Story = story("grid-auto-rows", GridAutoRowsDemo);
export const GridArea: Story = story("grid-area", GridAreaDemo);
export const GridColumn: Story = story("grid-column", GridColumnDemo);
export const GridColumnSpan: Story = story("grid-column-span", GridColumnSpanDemo);
export const GridColumnStart: Story = story("grid-column-start", GridColumnStartDemo);
export const GridColumnEnd: Story = story("grid-column-end", GridColumnEndDemo);
export const GridRow: Story = story("grid-row", GridRowDemo);
export const GridRowSpan: Story = story("grid-row-span", GridRowSpanDemo);
export const GridRowStart: Story = story("grid-row-start", GridRowStartDemo);
export const GridRowEnd: Story = story("grid-row-end", GridRowEndDemo);
