import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const rows = [
  specimenRow("overlay-bounds", [
    {
      caption: "overlay-bounds — Viewport limits and contained scrolling shared by dropdown, popover and tooltip surfaces; positioning and paint stay consumer-owned.",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the named overflow region needs keyboard access for scrolling.
        <section aria-label="Bounded surface" className={`overlay-bounds w:[16rem] max-w:100% max-h:32 p:4 border-width:1 rd:4x ${tone.card}`} tabIndex={0}>
          <h3 className="text-label m:0">A bounded surface</h3>
          <p className="text-body m-t:2">Long content can scroll without pushing the surface beyond its viewport. The consumer can choose a smaller size.</p>
          <p className="text-body m-t:2">Focus this region and use the arrow keys to read the remaining content.</p>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/commons",
  component: VariantGrid,
  args: { rows },
});

export const Overlay = meta.story({ name: "overlay" });
