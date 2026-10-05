import { demoCompactFrameClassName as frameClassName, LabeledSample, TokenLabel } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "@teacss/storybooks/standard/generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup } from "@teacss/storybooks/standard/StandardGeneratedSections";
import type { ReactNode } from "react";
import alignmentsGeneratedTable from "../_vocab/tables.generated/alignments.json";

const alignmentsTable = alignmentsGeneratedTable as GeneratedVocabTable;
const boxSurfaceClassName = "box-sizing:border-box bg-color:primary-900 text-color:primary-100 p-y:[6px] p-x:[10px] text-align:center";
const boxClassName = `d:inline-block min-w:[18px] ${boxSurfaceClassName}`;
const justifyContentOverflowBoxClassName = `d:inline-block min-w:[84px] ${boxSurfaceClassName}`;
const justifyItemsOverflowBoxClassName = `d:inline-block min-w:[108px] ${boxSurfaceClassName}`;
const placeContentOverflowBoxClassName = `d:inline-block min-w:[112px] min-h:[104px] ${boxSurfaceClassName}`;
const placeItemsOverflowBoxClassName = `d:inline-block min-w:[112px] min-h:[84px] ${boxSurfaceClassName}`;
const baselineLargeBoxClassName = `${boxClassName} font-size:[22px]`;
const baselineSmallBoxClassName = `${boxClassName} font-size:[13px]`;
const loweredBaselineBoxClassName = `${baselineSmallBoxClassName} p-t:[14px]`;
const multilineBoxClassName = `${boxClassName} line-height:[1.1]`;
const stretchBoxClassName = `d:grid place-items:center p-y:0 min-w:[18px] ${boxSurfaceClassName}`;
const blockBoxClassName = `d:block min-w:[18px] ${boxSurfaceClassName}`;
const alignmentSamplesClassName = "d:flex flex-wrap:wrap gap:[10px] align-items:start min-w:0 max-w:100%";
const alignmentSampleWideClassName = "flex-grow:1 flex-shrink:1 flex-basis:[300px] min-w:0 max-w:100%";
const alignmentSampleNarrowClassName = "flex-grow:1 flex-shrink:1 flex-basis:[150px] min-w:0 max-w:100%";
const alignmentFrameClassName = `${frameClassName} box-sizing:border-box max-w:100%`;
const justifyContentFrameClassName = `${alignmentFrameClassName} min-h:[58px]`;
const justifyContentSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] min-h:[58px] overflow:auto`;
const justifyItemsFrameClassName = `${alignmentFrameClassName} min-h:[58px]`;
const justifyItemsSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,270px)] min-h:[58px] overflow:auto`;
const justifySelfFrameClassName = `${alignmentFrameClassName} min-h:[58px]`;
const justifySelfSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,260px)] min-h:[58px] overflow:auto`;
const alignItemsFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] h:[70px]`;
const alignItemsSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] h:[48px] overflow:auto`;
const alignItemsBaselineLastFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] h:[84px]`;
const alignSelfFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] h:[72px]`;
const alignSelfSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] h:[48px] overflow:auto`;
const alignSelfBaselineLastFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] h:[84px]`;
const alignContentFrameClassName = `${alignmentFrameClassName} w:[min(100%,150px)] h:[128px]`;
const placeContentFrameClassName = `${alignmentFrameClassName} w:[min(100%,300px)] h:[128px]`;
const placeContentSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,220px)] h:[92px] overflow:auto`;
const placeItemsFrameClassName = `${alignmentFrameClassName} w:[min(100%,300px)] h:[96px]`;
const placeItemsSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,270px)] h:[72px] overflow:auto`;
const placeSelfFrameClassName = `${alignmentFrameClassName} w:[min(100%,300px)] h:[96px]`;
const placeSelfSafeFrameClassName = `${alignmentFrameClassName} w:[min(100%,260px)] h:[72px] overflow:auto`;
const cascadeExampleCaveat = "These rows demonstrate authored cascade forms; they do not guarantee visual differences. Without an ancestor or layer value, several may compute alike.";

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

function AlignmentSample({ label, children, width = "wide" }: { label: string; children: ReactNode; width?: "wide" | "narrow" }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} className={width === "wide" ? alignmentSampleWideClassName : alignmentSampleNarrowClassName}>
      {children}
    </LabeledSample>
  );
}

export function JustifyContentDemo() {
  return (
    <AlignmentCanvas
      property="justify-content"
      intro="Distributes free space along the main axis in flex layout and the inline axis in grid layout."
      note="Use justify-content when a flex line needs main-axis packing or a grid track group needs inline-axis packing."
      exampleGroups={[
        {
          title: "Packing modes",
          note: "normal, start, center, and end choose where the whole flex line sits along the main axis.",
          samples: [
            {
              key: "packing-modes",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample label="justify-content:normal">
                    <div className={`d:flex justify-content:normal gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:start">
                    <div className={`d:flex justify-content:start gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:center">
                    <div className={`d:flex justify-content:center gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:end">
                    <div className={`d:flex justify-content:end gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-content:safe-center">
                    <div className={`d:flex justify-content:safe-center gap:2x ${justifyContentSafeFrameClassName}`}>
                      <span className={justifyContentOverflowBoxClassName}>wide</span>
                      <span className={justifyContentOverflowBoxClassName}>wide</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:safe-end">
                    <div className={`d:flex justify-content:safe-end gap:2x ${justifyContentSafeFrameClassName}`}>
                      <span className={justifyContentOverflowBoxClassName}>wide</span>
                      <span className={justifyContentOverflowBoxClassName}>wide</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-content:space-between">
                    <div className={`d:flex justify-content:space-between gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:space-around">
                    <div className={`d:flex justify-content:space-around gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:space-evenly">
                    <div className={`d:flex justify-content:space-evenly gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-content:stretch">
                    <div className={`d:grid grid-columns:[auto_auto_auto] justify-content:stretch gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when a component needs to inherit, reset, or defer cascade behavior. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample label="justify-content:inherit">
                    <div className={`d:flex justify-content:inherit gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:initial">
                    <div className={`d:flex justify-content:initial gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:revert">
                    <div className={`d:flex justify-content:revert gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:revert-layer">
                    <div className={`d:flex justify-content:revert-layer gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-content:unset">
                    <div className={`d:flex justify-content:unset gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
      intro="Aligns items along the cross axis in flex layout and the block axis in grid layout."
      note="Use align-items on the container to set the default cross-axis alignment for flex items or block-axis alignment for grid items."
      exampleGroups={[
        {
          title: "Cross-axis placement",
          note: "start, center, and end position flex items on the cross axis or grid items on the block axis.",
          samples: [
            {
              key: "cross-axis-placement",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample width="narrow" label="align-items:start">
                    <div className={`d:flex align-items:start gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:center">
                    <div className={`d:flex align-items:center gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:end">
                    <div className={`d:flex align-items:end gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample width="narrow" label="align-items:safe-center">
                    <div className={`d:flex align-items:safe-center gap:2x ${alignItemsSafeFrameClassName}`}>
                      <span className={`${boxClassName} min-h:[58px]`}>tall</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:safe-end">
                    <div className={`d:flex align-items:safe-end gap:2x ${alignItemsSafeFrameClassName}`}>
                      <span className={`${boxClassName} min-h:[58px]`}>tall</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample width="narrow" label="align-items:baseline">
                    <div className={`d:flex align-items:baseline gap:2x ${alignItemsFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={boxClassName}>2</span>
                      <span className={loweredBaselineBoxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:last">
                    <div className={`d:flex align-items:last gap:2x ${alignItemsBaselineLastFrameClassName}`}>
                      <span className={multilineBoxClassName}>
                        first
                        <br />
                        last
                      </span>
                      <span className={baselineLargeBoxClassName}>2</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:stretch">
                    <div className={`d:flex align-items:stretch gap:2x ${alignItemsFrameClassName}`}>
                      <span className={stretchBoxClassName}>1</span>
                      <span className={stretchBoxClassName}>2</span>
                      <span className={stretchBoxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when item alignment needs cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample width="narrow" label="align-items:inherit">
                    <div className={`d:flex align-items:inherit gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:initial">
                    <div className={`d:flex align-items:initial gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:revert">
                    <div className={`d:flex align-items:revert gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:revert-layer">
                    <div className={`d:flex align-items:revert-layer gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-items:unset">
                    <div className={`d:flex align-items:unset gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
      intro="Distributes extra space on the cross axis of a multi-line flex container or the block axis of a grid container."
      note="Use align-content on multi-line flex containers and grid containers with extra block-axis space; grid tracks do not need to wrap for the property to matter."
      exampleGroups={[
        {
          title: "Wrapped-row packing",
          note: "normal, start, center, and end pack wrapped flex lines on the cross axis; in grid layout they pack tracks on the block axis.",
          samples: [
            {
              key: "wrapped-row-packing",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample width="narrow" label="align-content:normal">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:normal ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:start">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:start ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:center">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:center ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:end">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:end ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Distributed rows",
          note: "between, around, and evenly distribute cross-axis space between wrapped flex lines or block-axis space between grid tracks.",
          samples: [
            {
              key: "distributed-rows",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample width="narrow" label="align-content:space-between">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:space-between ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:space-around">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:space-around ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:space-evenly">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:space-evenly ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample width="narrow" label="align-content:baseline">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:baseline ${alignContentFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={boxClassName}>2</span>
                      <span className={baselineSmallBoxClassName}>3</span>
                      <span className={baselineLargeBoxClassName}>4</span>
                      <span className={boxClassName}>5</span>
                      <span className={baselineSmallBoxClassName}>6</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:stretch">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:stretch ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when wrapped-row distribution needs cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample width="narrow" label="align-content:inherit">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:inherit ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:initial">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:initial ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:revert">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:revert ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:revert-layer">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:revert-layer ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-content:unset">
                    <div className={`d:flex flex-wrap:wrap gap:2x align-content:unset ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-items:normal">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:normal ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:stretch ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-items:start">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:start ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:center">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:end">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:end ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-items:safe-center">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:safe-center ${justifyItemsSafeFrameClassName}`}>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:safe-end">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:safe-end ${justifyItemsSafeFrameClassName}`}>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when grid item alignment needs cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample label="justify-items:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:inherit ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:initial">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:initial ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:revert">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:revert ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:revert-layer ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-items:unset">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:unset ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-self:auto">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:auto ${boxClassName}`}>auto</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:stretch ${blockBoxClassName}`}>stretch</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-self:start">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:start ${boxClassName}`}>start</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:center">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:start ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:center ${boxClassName}`}>center</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:end">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:end ${boxClassName}`}>end</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="justify-self:safe-center">
                    <div className={`d:grid grid-columns:2 gap:2x justify-items:start ${justifySelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:safe-center min-w:[144px] d:inline-block ${boxSurfaceClassName}`}>center safe</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:safe-end">
                    <div className={`d:grid grid-columns:2 gap:2x justify-items:start ${justifySelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:safe-end min-w:[144px] d:inline-block ${boxSurfaceClassName}`}>end safe</span>
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when a single item's alignment needs cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample label="justify-self:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:inherit ${boxClassName}`}>inherit</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:initial">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:initial ${boxClassName}`}>initial</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:revert">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:revert ${boxClassName}`}>revert</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:revert-layer ${boxClassName}`}>revert-layer</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="justify-self:unset">
                    <div className={`d:grid grid-columns:3 gap:2x justify-items:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`justify-self:unset ${boxClassName}`}>unset</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample width="narrow" label="align-self:auto">
                    <div className={`d:flex align-items:end gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:auto ${boxClassName}`}>auto</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:stretch">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:stretch ${stretchBoxClassName}`}>stretch</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample width="narrow" label="align-self:start">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:start ${boxClassName}`}>start</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:center">
                    <div className={`d:flex align-items:start gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:center ${boxClassName}`}>center</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:end">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:end ${boxClassName}`}>end</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample width="narrow" label="align-self:safe-center">
                    <div className={`d:flex align-items:start gap:2x ${alignSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`${boxClassName} align-self:safe-center min-h:[58px]`}>center safe</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:safe-end">
                    <div className={`d:flex align-items:start gap:2x ${alignSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`${boxClassName} align-self:safe-end min-h:[58px]`}>end safe</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample width="narrow" label="align-self:baseline">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={`align-self:baseline ${boxClassName}`}>baseline</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:last">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfBaselineLastFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={`align-self:last ${multilineBoxClassName}`}>
                        first
                        <br />
                        last
                      </span>
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when one item's cross-axis alignment needs cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample width="narrow" label="align-self:inherit">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:inherit ${boxClassName}`}>inherit</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:initial">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:initial ${boxClassName}`}>initial</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:revert">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:revert ${boxClassName}`}>revert</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:revert-layer">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:revert-layer ${boxClassName}`}>revert-layer</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="align-self:unset">
                    <div className={`d:flex align-items:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`align-self:unset ${boxClassName}`}>unset</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-content:center">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:center ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:start">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:start ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:end">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:end ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-content:safe-center">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:safe-center ${placeContentSafeFrameClassName}`}>
                      <span className={placeContentOverflowBoxClassName}>oversized</span>
                      <span className={placeContentOverflowBoxClassName}>oversized</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:safe-end">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:safe-end ${placeContentSafeFrameClassName}`}>
                      <span className={placeContentOverflowBoxClassName}>oversized</span>
                      <span className={placeContentOverflowBoxClassName}>oversized</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-content:space-between">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:space-between ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:space-around">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:space-around ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:space-evenly">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:space-evenly ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-content:stretch">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:stretch ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when both content-track axes need cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample label="place-content:inherit">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:inherit ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:initial">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:initial ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:revert">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:revert ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:revert-layer">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:revert-layer ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-content:unset">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x place-content:unset ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-items:center">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:start">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:start ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:end">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:end ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-items:safe-center">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:safe-center ${placeItemsSafeFrameClassName}`}>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:safe-end">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:safe-end ${placeItemsSafeFrameClassName}`}>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-items:baseline">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:baseline ${placeItemsFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={boxClassName}>2</span>
                      <span className={baselineSmallBoxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:stretch ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when every item's two-axis alignment needs cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample label="place-items:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:inherit ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:initial">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:initial ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:revert">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:revert ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:revert-layer ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-items:unset">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:unset ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-self:auto">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={`place-self:auto ${boxClassName}`}>auto</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:stretch">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:stretch ${stretchBoxClassName}`}>stretch</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-self:start">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:start ${boxClassName}`}>start</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:center">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:start ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:center ${boxClassName}`}>center</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:end">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:end ${boxClassName}`}>end</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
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
                  <AlignmentSample label="place-self:safe-center">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:start ${placeSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:safe-center min-w:[144px] min-h:[88px] d:inline-block ${boxSurfaceClassName}`}>center safe</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:safe-end">
                    <div className={`d:grid grid-columns:2 gap:2x place-items:start ${placeSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:safe-end min-w:[144px] min-h:[88px] d:inline-block ${boxSurfaceClassName}`}>end safe</span>
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Global keywords",
          note: `CSS-wide keywords are valid authoring forms when one item's two-axis alignment needs cascade-level control. ${cascadeExampleCaveat}`,
          samples: [
            {
              key: "global-keywords",
              node: (
                <div className={alignmentSamplesClassName}>
                  <AlignmentSample label="place-self:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:inherit ${boxClassName}`}>inherit</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:initial">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:initial ${boxClassName}`}>initial</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:revert">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:revert ${boxClassName}`}>revert</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:revert-layer ${boxClassName}`}>revert-layer</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="place-self:unset">
                    <div className={`d:grid grid-columns:3 gap:2x place-items:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`place-self:unset ${boxClassName}`}>unset</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                </div>
              ),
            },
          ],
        },
      ]}
    />
  );
}
