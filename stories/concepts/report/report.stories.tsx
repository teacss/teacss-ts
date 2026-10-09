import type { Meta, StoryObj } from "@storybook/react";
import { ReportPage } from "./ReportPage";

const meta = { title: "concepts/report" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Report: Story = { name: "report", render: () => <ReportPage /> };
