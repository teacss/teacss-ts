import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const FRAME = `hstack gap:2 min-h:8 p-x:3 rd:$radius-md border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("screen reader", [
    {
      caption: "sr-only · sr-visible — visually hide content and restore it when needed",
      node: (
        <div className={FRAME}>
          <span className="sr-only">Screen-reader-only context</span>
          <span className="sr-visible">Visible content</span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/accessibility",
  component: VariantGrid,
  args: { rows },
});

export const Accessibility = meta.story({ name: "accessibility" });
