import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { OffsetAnchorDemo, OffsetDistanceDemo, OffsetPathDemo, OffsetPositionDemo, OffsetRotateDemo } from "./MotionsDemo";

const meta = {
  title: "standard/motions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("motions");

export const OffsetPath: Story = story("offset-path", OffsetPathDemo);
export const OffsetDistance: Story = story("offset-distance", OffsetDistanceDemo);
export const OffsetRotate: Story = story("offset-rotate", OffsetRotateDemo);
export const OffsetAnchor: Story = story("offset-anchor", OffsetAnchorDemo);
export const OffsetPosition: Story = story("offset-position", OffsetPositionDemo);
