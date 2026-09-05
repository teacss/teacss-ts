import type { Meta, StoryObj } from "@storybook/react";
import { Editors as EditorsView } from "./Editors";

const meta = {
  title: "concepts/editors",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editors: Story = { name: "editors", render: () => <EditorsView /> };
