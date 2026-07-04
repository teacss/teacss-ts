import type { StoryObj } from "@storybook/react";
import { standardMeta, standardStory } from "../_vocab/standardStory";
import { OffsetAnchorDemo, OffsetDistanceDemo, OffsetPathDemo, OffsetPositionDemo, OffsetRotateDemo } from "../transforms/TransformsDemo";

const meta = standardMeta("motions");

export default meta;
type Story = StoryObj<typeof meta>;

export const OffsetPath: Story = standardStory("motions", "offset-path", OffsetPathDemo);
export const OffsetDistance: Story = standardStory("motions", "offset-distance", OffsetDistanceDemo);
export const OffsetRotate: Story = standardStory("motions", "offset-rotate", OffsetRotateDemo);
export const OffsetAnchor: Story = standardStory("motions", "offset-anchor", OffsetAnchorDemo);
export const OffsetPosition: Story = standardStory("motions", "offset-position", OffsetPositionDemo);
