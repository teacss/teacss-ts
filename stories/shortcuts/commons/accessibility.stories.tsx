import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const FRAME = `hstack gap:2 min-h:8 p-x:3 rd:$radius-md border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("focus-proxy", [
    {
      caption: "focus-proxy — Show a native-style outline on a wrapper when its own visually hidden input receives keyboard focus.",
      node: (
        <label className={`focus-proxy ${FRAME}`}>
          <input className="sr-only" type="checkbox" />
          <span aria-hidden="true" className="d:none d:inline@[input:checked~&]">
            ✓
          </span>
          Receive release notes
        </label>
      ),
    },
  ]),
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
  title: "shortcuts/commons",
  component: VariantGrid,
  args: { rows },
});

export const Accessibility = meta.story({ name: "accessibility" });
