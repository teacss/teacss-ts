import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { BorderColorDemo, BorderDemo, BorderImageDemo, BorderImageOutsetDemo, BorderImageRepeatDemo, BorderImageSliceDemo, BorderImageSourceDemo, BorderImageWidthDemo, BorderRadiusDemo, BorderShapeDemo, BorderStyleDemo, BorderWidthDemo, CornerDemo, CornerShapeDemo } from "./BordersDemo";

const meta = {
  title: "standard/borders",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("borders");

export const Border: Story = story("border", BorderDemo);
export const BorderWidth: Story = story("border-width", BorderWidthDemo);
export const BorderStyle: Story = story("border-style", BorderStyleDemo);
export const BorderColor: Story = story("border-color", BorderColorDemo);
export const BorderShape: Story = story("border-shape", BorderShapeDemo);
export const BorderImage: Story = story("border-image", BorderImageDemo);
export const BorderImageSource: Story = story("border-image-source", BorderImageSourceDemo);
export const BorderImageSlice: Story = story("border-image-slice", BorderImageSliceDemo);
export const BorderImageWidth: Story = story("border-image-width", BorderImageWidthDemo);
export const BorderImageOutset: Story = story("border-image-outset", BorderImageOutsetDemo);
export const BorderImageRepeat: Story = story("border-image-repeat", BorderImageRepeatDemo);
export const BorderRadius: Story = story("border-radius", BorderRadiusDemo);
export const Corner: Story = story("corner", CornerDemo);
export const CornerShape: Story = story("corner-shape", CornerShapeDemo);
