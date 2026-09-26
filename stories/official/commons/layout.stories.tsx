import { canvasSpecimen, specimenRow, VariantGrid } from "@teacss/storybooks";
import type { ReactNode } from "react";
import preview from "#.storybook/preview";

/**
 * Layout primitives carry no colour at all, so every specimen here paints its
 * children with utilities just to make the geometry visible.
 */
const TILE = "d:flex align-items:center justify-content:center min-w:12 min-h:8 max-w:100% overflow-wrap:anywhere text-align:center rd:$radius-4x border-width:1 border-color:$color-border bg-color:$color-neutral-background text-color:$color-neutral text-caption";
/**
 * No width here on purpose. Two conflicting `w:` utilities on one element
 * resolve by emission order, which the author does not control — so each
 * specimen states its own width instead of overriding a shared one.
 */
const FRAME = "border-width:1 border-color:$color-border rd:$radius-4x p:3 max-w:100%";

function Tile({ children }: { children: ReactNode }) {
  return <span className={TILE}>{children}</span>;
}

/* Filler that makes the geometry visible, not markup the reader copies: the
   subject of every snippet here is the container class, and `<Tile>` resolves
   in no package. Marked canvas, so each tile serializes as its own label. */
canvasSpecimen(Tile);

const rows = [
  specimenRow("foundations", [
    {
      caption: "hstack · inline-hstack · vstack · centered · inline-centered — direction and centering primitives",
      node: (
        <>
          <div className={`hstack flex-wrap:wrap gap:2 ${FRAME} w:[22rem]`}>
            <Tile>hstack</Tile>
            <Tile>cross-axis centred</Tile>
          </div>
          <span className={`inline-hstack flex-wrap:wrap gap:2 ${FRAME}`}>
            <Tile>inline-hstack</Tile>
            <Tile>inline flow</Tile>
          </span>
          <div className={`vstack gap:2 ${FRAME} w:[22rem]`}>
            <Tile>vstack</Tile>
            <Tile>block direction</Tile>
          </div>
          <div className={`centered ${FRAME} w:[22rem] min-h:20`}>
            <Tile>centered</Tile>
          </div>
          <span className={`inline-centered ${FRAME} min-h:8`}>inline-centered</span>
        </>
      ),
    },
  ]),
  specimenRow("scroll-x", [
    {
      caption: "scroll-x — focus the region and use Left/Right to scroll; overscroll stays contained",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: this labelled region demonstrates keyboard scrolling.
        <section aria-label="Horizontal layout example" className={`scroll-x focus-ring ${FRAME} w:[22rem]`} tabIndex={0}>
          <div className="hstack gap:2 min-w:[36rem]">
            <Tile>First</Tile>
            <Tile>Second</Tile>
            <Tile>Third</Tile>
            <Tile>Fourth</Tile>
          </div>
        </section>
      ),
    },
  ]),
  specimenRow("scroll-y", [
    {
      caption: "scroll-y — focus the region and use Up/Down to scroll; overscroll stays contained",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: this labelled region demonstrates keyboard scrolling.
        <section aria-label="Vertical layout example" className={`scroll-y focus-ring ${FRAME} w:[22rem] h:24`} tabIndex={0}>
          <div className="vstack gap:2 min-h:[18rem]">
            <Tile>First</Tile>
            <Tile>Second</Tile>
            <Tile>Third</Tile>
            <Tile>Fourth</Tile>
          </div>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  component: VariantGrid,
  args: { rows },
});

export const Layout = meta.story({ name: "layout" });
