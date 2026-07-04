import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BorderConicDemo, BorderFromDemo, BorderLinearDemo, BorderRadialDemo, BorderToDemo, BorderViaDemo } from "./BorderGradientsDemo";
import { BorderColorDemo, BorderDemo, BorderImageDemo, BorderImageOutsetDemo, BorderImageSliceDemo, BorderImageSourceDemo, BorderImageWidthDemo, BorderRadiusDemo, BorderRepeatDemo, BorderShapeDemo, BorderStyleDemo, BorderWidthDemo, CornerDemo, CornerShapeDemo } from "./BordersDemo";

const meta = {
  title: "standard/borders",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Border: Story = standardStory("borders", "border", BorderDemo);
export const BorderWidth: Story = standardStory("borders", "border-width", BorderWidthDemo);
export const BorderStyle: Story = standardStory("borders", "border-style", BorderStyleDemo);
export const BorderColor: Story = standardStory("borders", "border-color", BorderColorDemo);
export const BorderShape: Story = standardStory("borders", "border-shape", BorderShapeDemo);
export const BorderImage: Story = standardStory("borders", "border-image", BorderImageDemo);
export const BorderImageSource: Story = standardStory("borders", "border-image-source", BorderImageSourceDemo);
export const BorderImageSlice: Story = standardStory("borders", "border-image-slice", BorderImageSliceDemo);
export const BorderImageWidth: Story = standardStory("borders", "border-image-width", BorderImageWidthDemo);
export const BorderImageOutset: Story = standardStory("borders", "border-image-outset", BorderImageOutsetDemo);
export const BorderRepeat: Story = standardStory("borders", "border-repeat", BorderRepeatDemo);
export const BorderLinear: Story = standardStory("borders", "border-linear", BorderLinearDemo);
export const BorderRadial: Story = standardStory("borders", "border-radial", BorderRadialDemo);
export const BorderConic: Story = standardStory("borders", "border-conic", BorderConicDemo);
export const BorderFrom: Story = standardStory("borders", "border-from", BorderFromDemo);
export const BorderVia: Story = standardStory("borders", "border-via", BorderViaDemo);
export const BorderTo: Story = standardStory("borders", "border-to", BorderToDemo);
export const BorderRadius: Story = standardStory("borders", "border-radius", BorderRadiusDemo);
export const Corner: Story = standardStory("borders", "corner", CornerDemo);
export const CornerShape: Story = standardStory("borders", "corner-shape", CornerShapeDemo);
