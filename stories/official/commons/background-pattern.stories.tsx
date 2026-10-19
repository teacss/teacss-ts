import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/commons-background-pattern.json";

const SWATCH = "w:100% min-h:[12rem] border-width:1 border-color:neutral-400 bg-color:neutral-100 $bg-pattern-primary-color:[color-mix(in_oklab,var(--color-primary-800)_55%,transparent)] $bg-pattern-neutral-color:[color-mix(in_oklab,var(--color-neutral-700)_40%,transparent)]";
const SURFACE = "w:100% max-w:[32rem] min-h:[12rem] p:6 border-width:1 border-color:neutral-400 bg-color:neutral-100 text-color:neutral-950";

const comparisonRows = [
  specimenRow(
    "Grids and checkerboards",
    [
      { caption: "bg-pattern-graph-paper — Square guides; 1px lines inside each 20px tile, clear of its edges.", node: <div className={`bg-pattern-graph-paper ${SWATCH}`} /> },
      { caption: "bg-pattern-checkerboard — Alternating 32px squares in a 64px tile.", node: <div className={`bg-pattern-checkerboard ${SWATCH}`} /> },
      { caption: "bg-pattern-checkerboard-grid — Centered 1px guides in 32px tiles above a 64px checkerboard tile.", node: <div className={`bg-pattern-checkerboard-grid ${SWATCH}`} /> },
    ],
    { stacked: false },
  ),
  specimenRow(
    "Lines",
    [
      { caption: "bg-pattern-line-grid — Transparent ruled paper; a centered 1px line every 24px.", node: <div className={`bg-pattern-line-grid ${SWATCH}`} /> },
      { caption: "bg-pattern-diagonal — A 1px hatch at 45°; a 12px gradient repeat.", node: <div className={`bg-pattern-diagonal ${SWATCH}`} /> },
      { caption: "bg-pattern-reverse-diagonal — A 1px hatch at −45°; a 12px gradient repeat.", node: <div className={`bg-pattern-reverse-diagonal ${SWATCH}`} /> },
      { caption: "bg-pattern-diagonal-stripes — Equal 2px bands at 45°; a 4px gradient repeat.", node: <div className={`bg-pattern-diagonal-stripes ${SWATCH}`} /> },
      { caption: "bg-pattern-dense-hatch — A compact 1px hatch at 135°; a 5px gradient repeat.", node: <div className={`bg-pattern-dense-hatch ${SWATCH}`} /> },
      { caption: "bg-pattern-crosshatch-art — Four crossing angles; an 8px repeat along each gradient.", node: <div className={`bg-pattern-crosshatch-art ${SWATCH}`} /> },
    ],
    { stacked: false },
  ),
  specimenRow(
    "Dots and grain",
    [
      { caption: "bg-pattern-dot-grid — Regular points; a 16px tile with a 1px core and 1.5px edge.", node: <div className={`bg-pattern-dot-grid ${SWATCH}`} /> },
      { caption: "bg-pattern-fine-grain — Two offset sets of specks; two 6px tiles.", node: <div className={`bg-pattern-fine-grain ${SWATCH}`} /> },
      { caption: "bg-pattern-sparse-grain — Airy, unevenly spaced points; 72px and 96px tiles.", node: <div className={`bg-pattern-sparse-grain ${SWATCH}`} /> },
    ],
    { stacked: false },
  ),
];

const rows = [
  ...comparisonRows.map((row) => ({
    ...row,
    specimens: row.specimens.map((specimen, index) => (
      <div className="w:[20rem] max-w:100% min-w:0" key={index}>
        {specimen}
      </div>
    )),
  })),
  specimenRow("Color inputs", [
    {
      captionKind: "text",
      caption: "One ink — Set the primary ink in className; the second ink follows it when omitted.",
      node: <div className={`bg-pattern-checkerboard-grid $bg-pattern-primary-color:$color-neutral-500 ${SURFACE}`} />,
    },
    {
      captionKind: "text",
      caption: "Two inks — Primary paints the grid; neutral paints the checkerboard. Change either toolbar palette to compare.",
      node: <div className={`bg-pattern-checkerboard-grid $bg-pattern-primary-color:$color-primary-900 $bg-pattern-neutral-color:$color-neutral-500 ${SURFACE}`} />,
    },
  ]),
  specimenRow("Tile size", [
    {
      captionKind: "text",
      caption: "24px graph paper — bg-size changes the tile spacing; 1px strokes stay at the tile center. Repeating-gradient periods stay inside their color stops.",
      node: <div className={`bg-pattern-graph-paper bg-size:[24px_24px] $bg-pattern-primary-color:$color-neutral-600 ${SURFACE}`} />,
    },
  ]),
  specimenRow("Responsive changes", [
    {
      captionKind: "text",
      caption: "Swap the pattern — Below 1024px: graph paper. At md: dots. Resize the preview across 1024px and back to restore the grid.",
      node: <div className={`bg-pattern-graph-paper bg-pattern-dot-grid@md $bg-pattern-primary-color:$color-neutral-600 ${SURFACE}`} />,
    },
    {
      captionKind: "text",
      caption: "Reset the old tile — At md, diagonal only replaces the image. bg-size:auto@md clears the grid tile; both restore below 1024px.",
      node: <div className={`bg-pattern-graph-paper bg-pattern-diagonal@md bg-size:auto@md $bg-pattern-primary-color:$color-neutral-600 ${SURFACE}`} />,
    },
    {
      captionKind: "text",
      caption: "Turn the pattern off — At md, bg-image:none removes every image layer and bg-size:auto clears the tile. The surface stays visible.",
      node: <div className={`bg-pattern-graph-paper bg-image:none@md bg-size:auto@md $bg-pattern-primary-color:$color-neutral-600 ${SURFACE}`} />,
    },
  ]),
  specimenRow("Ruled paper and readable content", [
    {
      captionKind: "text",
      caption: "A transparent line grid — Official supplies the rules. This example supplies a flat surface; Aster’s line-grid also owns a shaded background gradient.",
      node: (
        <section className={`bg-pattern-line-grid $bg-pattern-primary-color:[color-mix(in_oklab,var(--color-neutral-700)_25%,transparent)] ${SURFACE}`}>
          <div className="d:grid gap:3 bg-color:neutral-100 p:4">
            <h3 className="m:0 prose-2x font-weight:6x">Keep the reading surface yours</h3>
            <p className="m:0 prose-2x">Patterns decorate the background. Your content, spacing, surface color and keyboard focus remain independent.</p>
            <a className="jus:start text-color:primary-900 decoration-line:underline underline-offset:4 look-ring@focus-visible" href="#background-pattern-content-note">
              Follow the reading link
            </a>
            <p className="m:0 label-1x text-color:neutral-900" id="background-pattern-content-note">
              The link and its focus ring remain visible in light, dark and forced colors.
            </p>
          </div>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  ...officialStory("official-commons--background-pattern", rows, [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null], learningRules, "background-pattern"),
});

export const BackgroundPattern = meta.story({ name: "background-pattern" });
