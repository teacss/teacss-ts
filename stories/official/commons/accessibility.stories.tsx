import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const FRAME = `stack-row gap:2 min-h:8 p-x:3 rd:$radius-4x border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("focus ring", [
    {
      caption: "focus-ring — Tab to inspect the native keyboard focus indicator.",
      node: (
        <button className={`focus-ring ${FRAME}`} type="button">
          Default perimeter
        </button>
      ),
    },
    {
      caption: "focus-ring · focus-ring--flat — Keep the ring on the edge.",
      node: (
        <button className={`focus-ring focus-ring--flat ${FRAME}`} type="button">
          Flat perimeter
        </button>
      ),
    },
    {
      caption: "focus-ring · focus-ring--inset — Keep the ring inside a clipped container.",
      node: (
        <button className={`focus-ring focus-ring--inset ${FRAME}`} type="button">
          Inset perimeter
        </button>
      ),
    },
    {
      caption: "focus-ring · focused-900 — Choose the site's focused palette at the point of use; keyboard focus still controls when the outline appears.",
      node: (
        <button className={`focus-ring outline-style:solid@focus-visible outline-color:focused-900@focus-visible ${FRAME}`} type="button">
          Themed focus
        </button>
      ),
    },
  ]),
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
  title: "official/commons",
  component: VariantGrid,
  args: { rows },
});

export const Accessibility = meta.story({ name: "accessibility" });
