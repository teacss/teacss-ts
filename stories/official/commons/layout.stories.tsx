import { canvasSpecimen, specimenRow } from "@teacss/storybooks";
import type { ReactNode } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./layout.usage.json";

/**
 * Layout primitives carry no colour at all, so every specimen here paints its
 * children with utilities just to make the geometry visible.
 */
const TILE = "d:flex ali:center juc:center min-w:12 min-h:8 max-w:100% overflow-wrap:anywhere text-align:center rd:2x border-width:1 border-color:neutral-500 bg-color:neutral-150 text-color:neutral-900 label-1x";
/**
 * No width here on purpose. Two conflicting `w:` utilities on one element
 * resolve by emission order, which the author does not control — so each
 * specimen states its own width instead of overriding a shared one.
 */
const FRAME = "border-width:1 border-color:neutral-500 rd:4x p:3 max-w:100%";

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
      caption: "stack-row · stack-row-inline · stack-column · center-flex · center-flex-inline — direction and centering primitives",
      node: (
        <>
          <div className={`stack-row flex-wrap:wrap gap:2 ${FRAME} w:[22rem]`}>
            <Tile>stack-row</Tile>
            <Tile>cross-axis centred</Tile>
          </div>
          <span className={`stack-row-inline flex-wrap:wrap gap:2 ${FRAME}`}>
            <Tile>stack-row-inline</Tile>
            <Tile>inline flow</Tile>
          </span>
          <div className={`stack-column gap:2 ${FRAME} w:[22rem]`}>
            <Tile>stack-column</Tile>
            <Tile>block direction</Tile>
          </div>
          <div className={`center-flex ${FRAME} w:[22rem] min-h:20`}>
            <Tile>center-flex</Tile>
          </div>
          <span className={`center-flex-inline ${FRAME} min-h:8`}>center-flex-inline</span>
        </>
      ),
    },
  ]),
  specimenRow("scroll-x", [
    {
      caption: "scroll-x — focus the region and use Left/Right to scroll; overscroll stays contained",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: this labelled region demonstrates keyboard scrolling.
        <section aria-label="Horizontal layout example" className={`scroll-x ring@focus-visible ${FRAME} w:[22rem]`} tabIndex={0}>
          <div className="stack-row gap:2 min-w:[36rem]">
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
        <section aria-label="Vertical layout example" className={`scroll-y ring@focus-visible ${FRAME} w:[22rem] h:24`} tabIndex={0}>
          <div className="stack-column gap:2 min-h:[18rem]">
            <Tile>First</Tile>
            <Tile>Second</Tile>
            <Tile>Third</Tile>
            <Tile>Fourth</Tile>
          </div>
        </section>
      ),
    },
  ]),
  specimenRow("additional layout", [
    {
      caption: "center-grid, fill-flex, fill-absolute and fill-fixed express distinct layout mechanisms.",
      node: (
        <div className={`stack-row gap:2 ${FRAME}`}>
          <div className="center-grid fill-flex min-h:12 border-width:1 border-color:neutral-500">center-grid · fill-flex</div>
          <div className="pos:relative w:12 h:12 border-width:1 border-color:neutral-500">
            <span className="fill-absolute bg-color:neutral-200">fill-absolute</span>
          </div>
          <span className="d:none fill-fixed">fill-fixed</span>
        </div>
      ),
    },
  ]),
  specimenRow("logical scrolling", [
    {
      caption: "scroll-inline and scroll-block follow the element's writing mode.",
      node: (
        <div className={`stack-row gap:2 ${FRAME}`}>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: this labelled region scrolls and must be reachable from the keyboard. */}
          <section aria-label="Inline scroll" className="scroll-inline ring@focus-visible w:24" tabIndex={0}>
            scroll-inline · a long inline sequence
          </section>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: this labelled region scrolls and must be reachable from the keyboard. */}
          <section aria-label="Block scroll" className="scroll-block ring@focus-visible h:12" tabIndex={0}>
            scroll-block · a long block sequence
          </section>
        </div>
      ),
    },
  ]),
  specimenRow("stack-wrap", [
    {
      caption: "stack-wrap is stack-row whose children wrap onto further lines: toolbars, tag groups and button groups.",
      node: (
        <div className={`stack-wrap gap:2 w:48 ${FRAME}`}>
          {["Draft", "In review", "Approved", "Archived", "Blocked"].map((label) => (
            <Tile key={label}>{label}</Tile>
          ))}
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory(
    "official-commons--layout",
    rows,
    ["stack-row-stack-row-inline-stack-column-center-flex-center-flex-inline", "scroll-x", "scroll-y", "center-grid-fill-flex-fill-absolute-and-fill-fixed-express-distinct-layout-mecha", "scroll-inline-and-scroll-block-follow-the-element-s-writing-mode", "stack-wrap"],
    usage,
    "layout",
  ),
});

export const Layout = meta.story({ name: "layout" });
