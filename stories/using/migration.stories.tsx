import type { Meta, StoryObj } from "@storybook/react";
import { MigrationGuide } from "./Migration";

const meta = {
  title: "started/migration",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Migration: Story = { name: "migration", render: () => <MigrationGuide /> };
