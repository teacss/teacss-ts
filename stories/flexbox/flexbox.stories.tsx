import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  AlignContentDemo,
  AlignItemsDemo,
  AlignSelfDemo,
  FlexBasisDemo,
  FlexDemo,
  FlexDirectionDemo,
  FlexGrowDemo,
  FlexShrinkDemo,
  FlexWrapDemo,
  GapDemo,
  GridAreaDemo,
  GridAutoColumnsDemo,
  GridAutoFlowDemo,
  GridAutoRowsDemo,
  GridColumnDemo,
  GridColumnSpanDemo,
  GridColumnsDemo,
  GridRowDemo,
  GridRowSpanDemo,
  GridRowsDemo,
  JustifyContentDemo,
  JustifyItemsDemo,
  JustifySelfDemo,
  OrderDemo,
  PlaceContentDemo,
  PlaceItemsDemo,
  PlaceSelfDemo,
} from "./FlexboxDemo";

const meta = {
  title: "rules/flexbox",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FlexDirection: Story = { name: "flex-direction", render: propRender("flexbox", "flex-direction", FlexDirectionDemo) };
export const FlexWrap: Story = { name: "flex-wrap", render: propRender("flexbox", "flex-wrap", FlexWrapDemo) };
export const Flex: Story = { name: "flex", render: propRender("flexbox", "flex", FlexDemo) };
export const FlexBasis: Story = { name: "flex-basis", render: propRender("flexbox", "flex-basis", FlexBasisDemo) };
export const FlexGrow: Story = { name: "flex-grow", render: propRender("flexbox", "flex-grow", FlexGrowDemo) };
export const FlexShrink: Story = { name: "flex-shrink", render: propRender("flexbox", "flex-shrink", FlexShrinkDemo) };
export const Order: Story = { name: "order", render: propRender("flexbox", "order", OrderDemo) };
export const Gap: Story = { name: "gap", render: propRender("flexbox", "gap", GapDemo) };
export const GridColumns: Story = { name: "grid-columns", render: propRender("flexbox", "grid-columns", GridColumnsDemo) };
export const GridRows: Story = { name: "grid-rows", render: propRender("flexbox", "grid-rows", GridRowsDemo) };
export const GridAutoFlow: Story = { name: "grid-auto-flow", render: propRender("flexbox", "grid-auto-flow", GridAutoFlowDemo) };
export const GridAutoColumns: Story = { name: "grid-auto-columns", render: propRender("flexbox", "grid-auto-columns", GridAutoColumnsDemo) };
export const GridAutoRows: Story = { name: "grid-auto-rows", render: propRender("flexbox", "grid-auto-rows", GridAutoRowsDemo) };
export const GridArea: Story = { name: "grid-area", render: propRender("flexbox", "grid-area", GridAreaDemo) };
export const GridColumn: Story = { name: "grid-column", render: propRender("flexbox", "grid-column", GridColumnDemo) };
export const GridRow: Story = { name: "grid-row", render: propRender("flexbox", "grid-row", GridRowDemo) };
export const GridColumnSpan: Story = { name: "grid-column-span", render: propRender("flexbox", "grid-column-span", GridColumnSpanDemo) };
export const GridRowSpan: Story = { name: "grid-row-span", render: propRender("flexbox", "grid-row-span", GridRowSpanDemo) };
export const JustifyContent: Story = { name: "justify-content", render: propRender("flexbox", "justify-content", JustifyContentDemo) };
export const JustifyItems: Story = { name: "justify-items", render: propRender("flexbox", "justify-items", JustifyItemsDemo) };
export const JustifySelf: Story = { name: "justify-self", render: propRender("flexbox", "justify-self", JustifySelfDemo) };
export const AlignContent: Story = { name: "align-content", render: propRender("flexbox", "align-content", AlignContentDemo) };
export const AlignItems: Story = { name: "align-items", render: propRender("flexbox", "align-items", AlignItemsDemo) };
export const AlignSelf: Story = { name: "align-self", render: propRender("flexbox", "align-self", AlignSelfDemo) };
export const PlaceContent: Story = { name: "place-content", render: propRender("flexbox", "place-content", PlaceContentDemo) };
export const PlaceItems: Story = { name: "place-items", render: propRender("flexbox", "place-items", PlaceItemsDemo) };
export const PlaceSelf: Story = { name: "place-self", render: propRender("flexbox", "place-self", PlaceSelfDemo) };
