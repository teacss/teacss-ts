import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BorderConicDemo, BorderFromDemo, BorderLinearDemo, BorderRadialDemo, BorderToDemo, BorderViaDemo } from "./BorderGradientsDemo";
import {
  BorderColorDemo,
  BorderImageDemo,
  BorderImageOutsetDemo,
  BorderImageSliceDemo,
  BorderImageSourceDemo,
  BorderImageWidthDemo,
  BorderRadiusDemo,
  BorderRepeatDemo,
  BorderShapeDemo,
  BorderStyleDemo,
  BorderWidthDemo,
  CornerDemo,
  CornerShapeDemo,
  DivideColorDemo,
  DivideStyleDemo,
  DivideWidthDemo,
  OutlineColorDemo,
  OutlineOffsetDemo,
  OutlineStyleDemo,
  OutlineWidthDemo,
} from "./BordersDemo";

const meta = {
  title: "standard/borders",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BorderWidth: Story = { name: "border-width", render: propRender("borders", "border-width", BorderWidthDemo) };
export const BorderColor: Story = { name: "border-color", render: propRender("borders", "border-color", BorderColorDemo) };
export const BorderStyle: Story = { name: "border-style", render: propRender("borders", "border-style", BorderStyleDemo) };
export const BorderRadius: Story = { name: "border-radius", render: propRender("borders", "border-radius", BorderRadiusDemo) };
export const CornerShape: Story = { name: "corner-shape", render: propRender("borders", "corner-shape", CornerShapeDemo) };
export const Corner: Story = { name: "corner", render: propRender("borders", "corner", CornerDemo) };
export const BorderShape: Story = { name: "border-shape", render: propRender("borders", "border-shape", BorderShapeDemo) };
export const OutlineWidth: Story = { name: "outline-width", render: propRender("borders", "outline-width", OutlineWidthDemo) };
export const OutlineStyle: Story = { name: "outline-style", render: propRender("borders", "outline-style", OutlineStyleDemo) };
export const OutlineColor: Story = { name: "outline-color", render: propRender("borders", "outline-color", OutlineColorDemo) };
export const DivideWidth: Story = { name: "divide-width", render: propRender("borders", "divide-width", DivideWidthDemo) };
export const DivideStyle: Story = { name: "divide-style", render: propRender("borders", "divide-style", DivideStyleDemo) };
export const DivideColor: Story = { name: "divide-color", render: propRender("borders", "divide-color", DivideColorDemo) };
export const BorderRepeat: Story = { name: "border-repeat", render: propRender("borders", "border-repeat", BorderRepeatDemo) };
export const OutlineOffset: Story = { name: "outline-offset", render: propRender("borders", "outline-offset", OutlineOffsetDemo) };
export const BorderImageSource: Story = { name: "border-image-source", render: propRender("borders", "border-image-source", BorderImageSourceDemo) };
export const BorderImageSlice: Story = { name: "border-image-slice", render: propRender("borders", "border-image-slice", BorderImageSliceDemo) };
export const BorderImageWidth: Story = { name: "border-image-width", render: propRender("borders", "border-image-width", BorderImageWidthDemo) };
export const BorderImageOutset: Story = { name: "border-image-outset", render: propRender("borders", "border-image-outset", BorderImageOutsetDemo) };
export const BorderImage: Story = { name: "border-image", render: propRender("borders", "border-image", BorderImageDemo) };

// gradient borders — composable engine (border-image-source), one page per type + stop.
export const BorderLinear: Story = { name: "border-linear", render: propRender("borders", "border-linear", BorderLinearDemo) };
export const BorderRadial: Story = { name: "border-radial", render: propRender("borders", "border-radial", BorderRadialDemo) };
export const BorderConic: Story = { name: "border-conic", render: propRender("borders", "border-conic", BorderConicDemo) };
export const BorderFrom: Story = { name: "border-from", render: propRender("borders", "border-from", BorderFromDemo) };
export const BorderVia: Story = { name: "border-via", render: propRender("borders", "border-via", BorderViaDemo) };
export const BorderTo: Story = { name: "border-to", render: propRender("borders", "border-to", BorderToDemo) };
