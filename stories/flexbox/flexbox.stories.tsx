import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  AlignItemsDemo,
  FlexDirectionDemo,
  FlexGrowDemo,
  FlexWrapDemo,
  GapDemo,
  GridColumnsDemo,
  JustifyContentDemo,
  OrderDemo,
  PlaceItemsDemo,
} from "./FlexboxDemo";

const meta = {
  title: "rules/flexbox",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FlexDirection: Story = { name: "flex-direction", render: propRender("flexbox", "flex-direction", FlexDirectionDemo) };
export const FlexWrap: Story = { name: "flex-wrap", render: propRender("flexbox", "flex-wrap", FlexWrapDemo) };
export const Flex: Story = { name: "flex", render: propRender("flexbox", "flex") };
export const FlexBasis: Story = { name: "flex-basis", render: propRender("flexbox", "flex-basis") };
export const FlexGrow: Story = { name: "flex-grow", render: propRender("flexbox", "flex-grow", FlexGrowDemo) };
export const FlexShrink: Story = { name: "flex-shrink", render: propRender("flexbox", "flex-shrink") };
export const Order: Story = { name: "order", render: propRender("flexbox", "order", OrderDemo) };
export const Gap: Story = { name: "gap", render: propRender("flexbox", "gap", GapDemo) };
export const GridColumns: Story = { name: "grid-columns", render: propRender("flexbox", "grid-columns", GridColumnsDemo) };
export const GridRows: Story = { name: "grid-rows", render: propRender("flexbox", "grid-rows") };
export const GridAutoFlow: Story = { name: "grid-auto-flow", render: propRender("flexbox", "grid-auto-flow") };
export const GridAutoColumns: Story = { name: "grid-auto-columns", render: propRender("flexbox", "grid-auto-columns") };
export const GridAutoRows: Story = { name: "grid-auto-rows", render: propRender("flexbox", "grid-auto-rows") };
export const GridArea: Story = { name: "grid-area", render: propRender("flexbox", "grid-area") };
export const GridColumn: Story = { name: "grid-column", render: propRender("flexbox", "grid-column") };
export const GridRow: Story = { name: "grid-row", render: propRender("flexbox", "grid-row") };
export const GridColumnSpan: Story = { name: "grid-column-span", render: propRender("flexbox", "grid-column-span") };
export const GridRowSpan: Story = { name: "grid-row-span", render: propRender("flexbox", "grid-row-span") };
export const JustifyContent: Story = { name: "justify-content", render: propRender("flexbox", "justify-content", JustifyContentDemo) };
export const JustifyItems: Story = { name: "justify-items", render: propRender("flexbox", "justify-items") };
export const JustifySelf: Story = { name: "justify-self", render: propRender("flexbox", "justify-self") };
export const AlignContent: Story = { name: "align-content", render: propRender("flexbox", "align-content") };
export const AlignItems: Story = { name: "align-items", render: propRender("flexbox", "align-items", AlignItemsDemo) };
export const AlignSelf: Story = { name: "align-self", render: propRender("flexbox", "align-self") };
export const PlaceContent: Story = { name: "place-content", render: propRender("flexbox", "place-content") };
export const PlaceItems: Story = { name: "place-items", render: propRender("flexbox", "place-items", PlaceItemsDemo) };
export const PlaceSelf: Story = { name: "place-self", render: propRender("flexbox", "place-self") };
