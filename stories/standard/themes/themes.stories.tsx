import type { Meta, StoryObj } from "@storybook/react";
import { ThemeVariantsReference } from "./ThemeVariantsReference";

// `theme-<name>` activators have no fixed vocabulary to enumerate (names are
// application-declared with `@custom theme <name>`), so this category carries
// a reference page instead of generated property pages.
const meta = {
  title: "standard/themes",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThemeVariants: Story = { name: "theme variants", render: () => <ThemeVariantsReference /> };
