import type { ReactNode } from "react";
import { demoCompactFrameClassName as frameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup } from "../_shared/StandardGeneratedSections";
import tables from "../_vocab/tables.generated.json";

const alignmentsTable = tables.alignments as GeneratedVocabTable;
const box = { background: "#0f766e", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const boxClassName = "d:inline-block bg-color:teal-700 text-color:white p-y:[6px] p-x:[10px] min-w:[18px] text-align:center";
const alignmentSamplesClassName = "d:flex flex-wrap:wrap gap:[10px] align-items:start";
const alignmentSampleWideClassName = "flex:[1_1_300px] min-w:0";
const alignmentSampleNarrowClassName = "flex:[1_1_150px] min-w:0";
const justifyContentFrameClassName = `${frameClassName} min-h:[58px]`;
const justifyContentSafeFrameClassName = `${frameClassName} w:[min(100%,150px)] min-h:[58px] overflow:auto`;
const justifyItemsFrameClassName = `${frameClassName} min-h:[58px]`;
const justifyItemsSafeFrameClassName = `${frameClassName} w:[min(100%,270px)] min-h:[58px] overflow:auto`;
const justifySelfFrameClassName = `${frameClassName} min-h:[58px]`;
const justifySelfSafeFrameClassName = `${frameClassName} w:[min(100%,260px)] min-h:[58px] overflow:auto`;
const alignItemsFrameClassName = `${frameClassName} w:[min(100%,150px)] h:[70px]`;
const alignItemsSafeFrameClassName = `${frameClassName} w:[min(100%,150px)] h:[48px] overflow:auto`;
const alignItemsBaselineLastFrameClassName = `${frameClassName} w:[min(100%,150px)] h:[84px]`;
const alignSelfFrameClassName = `${frameClassName} w:[min(100%,150px)] h:[72px]`;
const alignSelfSafeFrameClassName = `${frameClassName} w:[min(100%,150px)] h:[48px] overflow:auto`;
const alignSelfBaselineLastFrameClassName = `${frameClassName} w:[min(100%,150px)] h:[84px]`;
const alignContentFrameClassName = `${frameClassName} w:[min(100%,150px)] h:[128px]`;
const placeContentFrameClassName = `${frameClassName} w:[min(100%,300px)] h:[128px]`;
const placeContentSafeFrameClassName = `${frameClassName} w:[min(100%,220px)] h:[92px] overflow:auto`;
const placeItemsFrameClassName = `${frameClassName} w:[min(100%,300px)] h:[96px]`;
const placeItemsSafeFrameClassName = `${frameClassName} w:[min(100%,270px)] h:[72px] overflow:auto`;
const placeSelfFrameClassName = `${frameClassName} w:[min(100%,300px)] h:[96px]`;
const placeSelfSafeFrameClassName = `${frameClassName} w:[min(100%,260px)] h:[72px] overflow:auto`;

function alignmentTarget(property: string) {
  if (property.endsWith("-content")) return "content tracks";
  if (property.endsWith("-items")) return "items";
  if (property.endsWith("-self")) return "one item";
  return "alignment";
}

function alignmentGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  const target = alignmentTarget(property);
  if (value === "auto") return `Lets ${target} follow the parent or layout-mode default alignment.`;
  if (value === "normal") return `Lets the layout mode choose the normal alignment for ${target}; flex, grid, and block layout can resolve this differently.`;
  if (value === "start") return `Packs ${target} toward the start edge of the relevant axis.`;
  if (value === "end") return `Packs ${target} toward the end edge of the relevant axis.`;
  if (value === "center") return `Centers ${target} on the relevant axis.`;
  if (value === "safe-center") return `Centers ${target} only when that can stay visible; safe alignment falls back before clipping overflow.`;
  if (value === "safe-end") return `Tries end alignment for ${target}, then falls back if the item would disappear outside the container.`;
  if (value === "between") return `Distributes ${target} with equal space between them and no extra space at the outer edges.`;
  if (value === "around") return `Distributes ${target} with equal space around each one, leaving half-size space at the outer edges.`;
  if (value === "evenly") return `Distributes ${target} with equal space between every item and at both outer edges.`;
  if (value === "stretch") return `Stretches auto-sized ${target} to fill the available space on the alignment axis.`;
  if (value === "baseline") return `Aligns ${target} by their first text baseline, useful when text sizes differ.`;
  if (value === "last") return `Aligns ${target} by their last text baseline, useful for multi-line labels.`;
  return `Sets ${property} to ${value}.`;
}

function AlignmentCanvas({ property, intro, note, children = null, exampleGroups }: { property: string; intro: string; note: string; children?: ReactNode; exampleGroups?: readonly StandardGeneratedExampleGroup[] }) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`alignments-${property}`}
      exampleGroups={exampleGroups}
      guidance={(value) => alignmentGuidance(property, value)}
      intro={intro}
      label={`${property}:`}
      note={`${note} CSS-wide keywords are included; hover any token for details.`}
      property={property}
      referenceNote={`CSS box-alignment keywords and global keywords for ${property}.`}
      table={alignmentsTable}
      title={property}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

// Box-alignment demos (justify-* / align-* / place-*): each renders above its
// property's reference list, illustrating its representative values.

// A run of numbered boxes — the items being aligned.
function Boxes({ n = 3 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={boxClassName}>
          {i + 1}
        </span>
      ))}
    </>
  );
}

function JustifyContentSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleWideClassName}>
      {children}
    </LabeledSample>
  );
}

function JustifyItemsSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleWideClassName}>
      {children}
    </LabeledSample>
  );
}

function JustifySelfSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleWideClassName}>
      {children}
    </LabeledSample>
  );
}

function AlignItemsSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleNarrowClassName}>
      {children}
    </LabeledSample>
  );
}

function AlignSelfSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleNarrowClassName}>
      {children}
    </LabeledSample>
  );
}

function AlignContentSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleNarrowClassName}>
      {children}
    </LabeledSample>
  );
}

function PlaceContentSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleWideClassName}>
      {children}
    </LabeledSample>
  );
}

function PlaceItemsSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleWideClassName}>
      {children}
    </LabeledSample>
  );
}

function PlaceSelfSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={alignmentSampleWideClassName}>
      {children}
    </LabeledSample>
  );
}

export function JustifyContentDemo() {
  return (
    <AlignmentCanvas
      property="justify-content"
      intro="Distributes free space along the main (inline) axis of a flex/grid container."
      note="Use justify-content on the container when the whole row or track group needs inline-axis packing."
      exampleGroups={[
        {
          title: "Packing modes",
          note: "normal, start, center, and end choose where the whole flex line sits along the main axis.",
          samples: [
            {
              key: "packing-modes",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyContentSample label="justify-content:normal">
                    <div className={`d:flex justify-content:normal gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:start">
                    <div className={`d:flex justify-content:start gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:center">
                    <div className={`d:flex justify-content:center gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:end">
                    <div className={`d:flex justify-content:end gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end alignment only when the content can stay visible inside the container.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyContentSample label="justify-content:safe-center">
                    <div className={`d:flex justify-content:safe-center gap:2x ${justifyContentSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 84 }}>wide</span>
                      <span style={{ ...box, minWidth: 84 }}>wide</span>
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:safe-end">
                    <div className={`d:flex justify-content:safe-end gap:2x ${justifyContentSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 84 }}>wide</span>
                      <span style={{ ...box, minWidth: 84 }}>wide</span>
                    </div>
                  </JustifyContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Distributed spacing",
          note: "between, around, and evenly distribute free space around the items instead of moving the whole group.",
          samples: [
            {
              key: "distributed-spacing",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyContentSample label="justify-content:between">
                    <div className={`d:flex justify-content:between gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:around">
                    <div className={`d:flex justify-content:around gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:evenly">
                    <div className={`d:flex justify-content:evenly gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Grid track stretching",
          note: "stretch is easiest to see on auto-sized grid tracks, where available inline space can expand the tracks.",
          samples: [
            {
              key: "grid-track-stretching",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyContentSample label="justify-content:stretch">
                    <div className={`d:grid grid-columns:[auto_auto_auto] justify-content:stretch gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when a component needs to inherit, reset, or defer cascade behavior.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyContentSample label="justify-content:inherit">
                    <div className={`d:flex justify-content:inherit gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:initial">
                    <div className={`d:flex justify-content:initial gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:revert">
                    <div className={`d:flex justify-content:revert gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:revert-layer">
                    <div className={`d:flex justify-content:revert-layer gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:unset">
                    <div className={`d:flex justify-content:unset gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function AlignItemsDemo() {
  return (
    <AlignmentCanvas
      property="align-items"
      intro="Aligns items along the cross (block) axis of a flex/grid container."
      note="Use align-items on the container to set the default cross-axis alignment for every child."
      exampleGroups={[
        {
          title: "Cross-axis placement",
          note: "start, center, and end position every flex or grid item along the container's cross axis.",
          samples: [
            {
              key: "cross-axis-placement",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignItemsSample label="align-items:start">
                    <div className={`d:flex align-items:start gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:center">
                    <div className={`d:flex align-items:center gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:end">
                    <div className={`d:flex align-items:end gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end alignment only while tall content can remain visible in the container.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignItemsSample label="align-items:safe-center">
                    <div className={`d:flex align-items:safe-center gap:2x ${alignItemsSafeFrameClassName}`}>
                      <span style={{ ...box, minHeight: 58 }}>tall</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:safe-end">
                    <div className={`d:flex align-items:safe-end gap:2x ${alignItemsSafeFrameClassName}`}>
                      <span style={{ ...box, minHeight: 58 }}>tall</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </AlignItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Baseline and stretch",
          note: "baseline modes line items up by text baselines; stretch expands auto-sized items through the cross axis.",
          samples: [
            {
              key: "baseline-and-stretch",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignItemsSample label="align-items:baseline">
                    <div className={`d:flex align-items:baseline gap:2x ${alignItemsFrameClassName}`}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span className={boxClassName}>2</span>
                      <span style={{ ...box, fontSize: 13, paddingTop: 14 }}>3</span>
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:last">
                    <div className={`d:flex align-items:last gap:2x ${alignItemsBaselineLastFrameClassName}`}>
                      <span style={{ ...box, lineHeight: 1.1 }}>
                        first
                        <br />
                        last
                      </span>
                      <span style={{ ...box, fontSize: 22 }}>2</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:stretch">
                    <div className={`d:flex align-items:stretch gap:2x ${alignItemsFrameClassName}`}>
                      <span style={{ ...box, padding: "0 10px", display: "grid", placeItems: "center" }}>1</span>
                      <span style={{ ...box, padding: "0 10px", display: "grid", placeItems: "center" }}>2</span>
                      <span style={{ ...box, padding: "0 10px", display: "grid", placeItems: "center" }}>3</span>
                    </div>
                  </AlignItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when item alignment needs cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignItemsSample label="align-items:inherit">
                    <div className={`d:flex align-items:inherit gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:initial">
                    <div className={`d:flex align-items:initial gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:revert">
                    <div className={`d:flex align-items:revert gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:revert-layer">
                    <div className={`d:flex align-items:revert-layer gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:unset">
                    <div className={`d:flex align-items:unset gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function AlignContentDemo() {
  return (
    <AlignmentCanvas
      property="align-content"
      intro="Distributes free space between rows on the cross (block) axis; it only matters after content wraps onto multiple lines."
      note="Use align-content on a multi-line container when wrapped rows or grid tracks need cross-axis distribution."
      exampleGroups={[
        {
          title: "Wrapped-row packing",
          note: "normal, start, center, and end choose where the whole set of wrapped rows sits on the block axis.",
          samples: [
            {
              key: "wrapped-row-packing",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignContentSample label="align-content:normal">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:normal ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:start">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:start ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:center">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:center ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:end">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:end ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Distributed rows",
          note: "between, around, and evenly distribute the remaining block-axis space between wrapped row lines.",
          samples: [
            {
              key: "distributed-rows",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignContentSample label="align-content:between">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:between ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:around">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:around ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:evenly">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:evenly ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Baseline and stretch",
          note: "baseline aligns wrapped row tracks by text baselines; stretch expands auto-sized row tracks through the free space.",
          samples: [
            {
              key: "baseline-and-stretch",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignContentSample label="align-content:baseline">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:baseline ${alignContentFrameClassName}`}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span className={boxClassName}>2</span>
                      <span style={{ ...box, fontSize: 13 }}>3</span>
                      <span style={{ ...box, fontSize: 22 }}>4</span>
                      <span className={boxClassName}>5</span>
                      <span style={{ ...box, fontSize: 13 }}>6</span>
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:stretch">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:stretch ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when wrapped-row distribution needs cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignContentSample label="align-content:inherit">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:inherit ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:initial">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:initial ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:revert">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:revert ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:revert-layer">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:revert-layer ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:unset">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:unset ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function JustifyItemsDemo() {
  return (
    <AlignmentCanvas
      property="justify-items"
      intro="Sets the default inline-axis alignment of every grid item within its cell."
      note="Use justify-items on a grid container to set the default inline-axis position inside each grid cell."
      exampleGroups={[
        {
          title: "Default and stretch",
          note: "normal lets the grid item use its normal inline alignment; stretch fills each auto-sized cell inline.",
          samples: [
            {
              key: "default-and-stretch",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyItemsSample label="justify-items:normal">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:normal ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:stretch ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Inline item placement",
          note: "start, center, and end place every grid item inside its own inline-axis cell.",
          samples: [
            {
              key: "inline-item-placement",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyItemsSample label="justify-items:start">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:start ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:center">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:end">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:end ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end placement only while the item can remain visible in its grid cell.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyItemsSample label="justify-items:safe-center">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:safe-center ${justifyItemsSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:safe-end">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:safe-end ${justifyItemsSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                    </div>
                  </JustifyItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when grid item alignment needs cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifyItemsSample label="justify-items:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:inherit ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:initial">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:initial ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:revert">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:revert ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:revert-layer ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:unset">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:unset ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function JustifySelfDemo() {
  return (
    <AlignmentCanvas
      property="justify-self"
      intro="Aligns a single grid item on the inline axis, overriding the container's justify-items."
      note="Use justify-self on one grid item when it needs a different inline-axis alignment from its siblings."
      exampleGroups={[
        {
          title: "Auto and stretch",
          note: "auto follows the container's justify-items; stretch makes the selected grid item fill its cell inline.",
          samples: [
            {
              key: "auto-and-stretch",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifySelfSample label="justify-self:auto">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:auto ${boxClassName}`}>auto</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="justify-self:stretch" style={{ ...box, display: "block" }}>
                        stretch
                      </span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Inline self placement",
          note: "start, center, and end override one grid item's inline position without changing its siblings.",
          samples: [
            {
              key: "inline-self-placement",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifySelfSample label="justify-self:start">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:start ${boxClassName}`}>start</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:center">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:start ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:center ${boxClassName}`}>center</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:end">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:end ${boxClassName}`}>end</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end alignment only while the selected item can remain visible in its grid cell.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifySelfSample label="justify-self:safe-center">
                    <div className={`d:grid grid-columns:2 gap:2x justify-items:start ${justifySelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="justify-self:safe-center" style={{ ...box, minWidth: 112 }}>
                        center safe
                      </span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:safe-end">
                    <div className={`d:grid grid-columns:2 gap:2x justify-items:start ${justifySelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="justify-self:safe-end" style={{ ...box, minWidth: 112 }}>
                        end safe
                      </span>
                    </div>
                  </JustifySelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when a single item's alignment needs cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <JustifySelfSample label="justify-self:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:inherit ${boxClassName}`}>inherit</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:initial">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:initial ${boxClassName}`}>initial</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:revert">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:revert ${boxClassName}`}>revert</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:revert-layer ${boxClassName}`}>revert-layer</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:unset">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:unset ${boxClassName}`}>unset</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </JustifySelfSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function AlignSelfDemo() {
  return (
    <AlignmentCanvas
      property="align-self"
      intro="Aligns a single item on the cross axis, overriding the container's align-items."
      note="Use align-self on one item when it needs a different cross-axis alignment from the container default."
      exampleGroups={[
        {
          title: "Auto and stretch",
          note: "auto follows the container's align-items; stretch makes the selected flex item fill the cross-axis space.",
          samples: [
            {
              key: "auto-and-stretch",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignSelfSample label="align-self:auto">
                    <div className={`d:flex align-items:end gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:auto ${boxClassName}`}>auto</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:stretch">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="align-self:stretch" style={{ ...box, display: "grid", placeItems: "center" }}>
                        stretch
                      </span>
                    </div>
                  </AlignSelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Cross-axis self placement",
          note: "start, center, and end move one item along the cross axis without changing its siblings.",
          samples: [
            {
              key: "cross-axis-self-placement",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignSelfSample label="align-self:start">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:start ${boxClassName}`}>start</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:center">
                    <div className={`d:flex align-items:start gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:center ${boxClassName}`}>center</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:end">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:end ${boxClassName}`}>end</span>
                    </div>
                  </AlignSelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end alignment only while the selected tall item can remain visible.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignSelfSample label="align-self:safe-center">
                    <div className={`d:flex align-items:start gap:2x ${alignSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="align-self:safe-center" style={{ ...box, minHeight: 58 }}>
                        center safe
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:safe-end">
                    <div className={`d:flex align-items:start gap:2x ${alignSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="align-self:safe-end" style={{ ...box, minHeight: 58 }}>
                        end safe
                      </span>
                    </div>
                  </AlignSelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Baseline self alignment",
          note: "baseline and last align one selected item to sibling text baselines.",
          samples: [
            {
              key: "baseline-self-alignment",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignSelfSample label="align-self:baseline">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span className={`align-self:baseline ${boxClassName}`}>baseline</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:last">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfBaselineLastFrameClassName}`}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span className="align-self:last" style={{ ...box, lineHeight: 1.1 }}>
                        first
                        <br />
                        last
                      </span>
                    </div>
                  </AlignSelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when one item's cross-axis alignment needs cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignSelfSample label="align-self:inherit">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:inherit ${boxClassName}`}>inherit</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:initial">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:initial ${boxClassName}`}>initial</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:revert">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:revert ${boxClassName}`}>revert</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:revert-layer">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:revert-layer ${boxClassName}`}>revert-layer</span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:unset">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:unset ${boxClassName}`}>unset</span>
                    </div>
                  </AlignSelfSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function PlaceContentDemo() {
  return (
    <AlignmentCanvas
      property="place-content"
      intro="Shorthand for align-content + justify-content — aligns content tracks on both axes at once."
      note="Use place-content when both content-track axes should receive the same packing or distribution value."
      exampleGroups={[
        {
          title: "Two-axis packing",
          note: "center, start, and end move the whole grid-track group on both the block and inline axes.",
          samples: [
            {
              key: "two-axis-packing",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceContentSample label="place-content:center">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:center ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:start">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:start ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:end">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:end ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end alignment only while overflowing tracks can remain visible.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceContentSample label="place-content:safe-center">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:safe-center ${placeContentSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 104, minHeight: 38 }}>wide</span>
                      <span style={{ ...box, minWidth: 104, minHeight: 38 }}>wide</span>
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:safe-end">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:safe-end ${placeContentSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 104, minHeight: 38 }}>wide</span>
                      <span style={{ ...box, minWidth: 104, minHeight: 38 }}>wide</span>
                    </div>
                  </PlaceContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Distributed track spacing",
          note: "between, around, and evenly distribute free space between content tracks on both axes.",
          samples: [
            {
              key: "distributed-track-spacing",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceContentSample label="place-content:between">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:between ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:around">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:around ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:evenly">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:evenly ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Track stretching",
          note: "stretch expands auto-sized grid tracks through the available block and inline space.",
          samples: [
            {
              key: "track-stretching",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceContentSample label="place-content:stretch">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:stretch ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when both content-track axes need cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceContentSample label="place-content:inherit">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:inherit ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:initial">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:initial ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:revert">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:revert ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:revert-layer">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:revert-layer ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:unset">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:unset ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function PlaceItemsDemo() {
  return (
    <AlignmentCanvas
      property="place-items"
      intro="Shorthand for align-items + justify-items — aligns every item within its cell on both axes."
      note="Use place-items when the default item alignment should be the same on the block and inline axes."
      exampleGroups={[
        {
          title: "Two-axis item placement",
          note: "center, start, and end place every grid item inside its own cell on both axes.",
          samples: [
            {
              key: "two-axis-item-placement",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceItemsSample label="place-items:center">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:start">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:start ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:end">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:end ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end placement only while oversized items can remain visible in their cells.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceItemsSample label="place-items:safe-center">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:safe-center ${placeItemsSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:safe-end">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:safe-end ${placeItemsSafeFrameClassName}`}>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                    </div>
                  </PlaceItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Baseline and stretch",
          note: "baseline aligns items by text baselines; stretch fills each auto-sized grid cell on both axes.",
          samples: [
            {
              key: "baseline-and-stretch",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceItemsSample label="place-items:baseline">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:baseline ${placeItemsFrameClassName}`}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span className={boxClassName}>2</span>
                      <span style={{ ...box, fontSize: 13 }}>3</span>
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:stretch ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when every item's two-axis alignment needs cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceItemsSample label="place-items:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:inherit ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:initial">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:initial ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:revert">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:revert ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:revert-layer ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:unset">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:unset ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}

export function PlaceSelfDemo() {
  return (
    <AlignmentCanvas
      property="place-self"
      intro="Aligns a single item within its cell on both axes, overriding the container's place-items."
      note="Use place-self on one item when both axes need a local override from the container's place-items value."
      exampleGroups={[
        {
          title: "Auto and stretch",
          note: "auto follows the container's place-items; stretch makes one selected grid item fill its cell on both axes.",
          samples: [
            {
              key: "auto-and-stretch",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceSelfSample label="place-self:auto">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={`place-self:auto ${boxClassName}`}>auto</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:stretch">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="place-self:stretch" style={{ ...box, display: "grid", placeItems: "center" }}>
                        stretch
                      </span>
                    </div>
                  </PlaceSelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Two-axis self placement",
          note: "start, center, and end override one grid item's placement inside its own cell on both axes.",
          samples: [
            {
              key: "two-axis-self-placement",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceSelfSample label="place-self:start">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:start ${boxClassName}`}>start</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:center">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:start ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:center ${boxClassName}`}>center</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:end">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:end ${boxClassName}`}>end</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Safe overflow alignment",
          note: "safe variants request center or end placement only while the selected oversized item can stay visible.",
          samples: [
            {
              key: "safe-overflow",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceSelfSample label="place-self:safe-center">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:start ${placeSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="place-self:safe-center" style={{ ...box, minWidth: 96, minHeight: 44 }}>
                        center safe
                      </span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:safe-end">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:start ${placeSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className="place-self:safe-end" style={{ ...box, minWidth: 96, minHeight: 44 }}>
                        end safe
                      </span>
                    </div>
                  </PlaceSelfSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: "CSS-wide keywords are valid authoring forms when one item's two-axis alignment needs cascade-level control.",
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <PlaceSelfSample label="place-self:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:inherit ${boxClassName}`}>inherit</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:initial">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:initial ${boxClassName}`}>initial</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:revert">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:revert ${boxClassName}`}>revert</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:revert-layer ${boxClassName}`}>revert-layer</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:unset">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:unset ${boxClassName}`}>unset</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </PlaceSelfSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}
