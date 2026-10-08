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
const stretchBoxClassName = `d:grid pli:center p-y:0 min-w:[18px] ${boxSurfaceClassName}`;
const blockBoxClassName = `d:block min-w:[18px] ${boxSurfaceClassName}`;
const alignmentSamplesClassName = "d:flex flex-wrap:wrap gap:[10px] ali:start min-w:0 max-w:100%";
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

// The only class prefix for each box-alignment property; pages, anchors and
// CSS descriptions keep the full property name.
const alignmentPrefixes: Readonly<Record<string, string>> = {
  "justify-content": "juc",
  "justify-items": "jui",
  "justify-self": "jus",
  "align-content": "alc",
  "align-items": "ali",
  "align-self": "als",
  "place-content": "plc",
  "place-items": "pli",
  "place-self": "pls",
};

function alignmentPrefix(property: string) {
  const prefix = alignmentPrefixes[property];
  if (!prefix) throw new Error(`No alignment prefix for ${property}`);
  return prefix;
}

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
      label={`${alignmentPrefix(property)}:`}
      note={`Class prefix ${alignmentPrefix(property)} → CSS property ${property}. ${note} CSS-wide keywords are included; hover any token for details.`}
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
                  <AlignmentSample label="juc:normal">
                    <div className={`d:flex juc:normal gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:start">
                    <div className={`d:flex juc:start gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:center">
                    <div className={`d:flex juc:center gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:end">
                    <div className={`d:flex juc:end gap:2x ${justifyContentFrameClassName}`}>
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
                  <AlignmentSample label="juc:safe-center">
                    <div className={`d:flex juc:safe-center gap:2x ${justifyContentSafeFrameClassName}`}>
                      <span className={justifyContentOverflowBoxClassName}>wide</span>
                      <span className={justifyContentOverflowBoxClassName}>wide</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:safe-end">
                    <div className={`d:flex juc:safe-end gap:2x ${justifyContentSafeFrameClassName}`}>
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
                  <AlignmentSample label="juc:space-between">
                    <div className={`d:flex juc:space-between gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:space-around">
                    <div className={`d:flex juc:space-around gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:space-evenly">
                    <div className={`d:flex juc:space-evenly gap:2x ${justifyContentFrameClassName}`}>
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
                  <AlignmentSample label="juc:stretch">
                    <div className={`d:grid grid-columns:[auto_auto_auto] juc:stretch gap:2x ${justifyContentFrameClassName}`}>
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
                  <AlignmentSample label="juc:inherit">
                    <div className={`d:flex juc:inherit gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:initial">
                    <div className={`d:flex juc:initial gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:revert">
                    <div className={`d:flex juc:revert gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:revert-layer">
                    <div className={`d:flex juc:revert-layer gap:2x ${justifyContentFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="juc:unset">
                    <div className={`d:flex juc:unset gap:2x ${justifyContentFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="ali:start">
                    <div className={`d:flex ali:start gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:center">
                    <div className={`d:flex ali:center gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:end">
                    <div className={`d:flex ali:end gap:2x ${alignItemsFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="ali:safe-center">
                    <div className={`d:flex ali:safe-center gap:2x ${alignItemsSafeFrameClassName}`}>
                      <span className={`${boxClassName} min-h:[58px]`}>tall</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:safe-end">
                    <div className={`d:flex ali:safe-end gap:2x ${alignItemsSafeFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="ali:baseline">
                    <div className={`d:flex ali:baseline gap:2x ${alignItemsFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={boxClassName}>2</span>
                      <span className={loweredBaselineBoxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:last">
                    <div className={`d:flex ali:last gap:2x ${alignItemsBaselineLastFrameClassName}`}>
                      <span className={multilineBoxClassName}>
                        first
                        <br />
                        last
                      </span>
                      <span className={baselineLargeBoxClassName}>2</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:stretch">
                    <div className={`d:flex ali:stretch gap:2x ${alignItemsFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="ali:inherit">
                    <div className={`d:flex ali:inherit gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:initial">
                    <div className={`d:flex ali:initial gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:revert">
                    <div className={`d:flex ali:revert gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:revert-layer">
                    <div className={`d:flex ali:revert-layer gap:2x ${alignItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="ali:unset">
                    <div className={`d:flex ali:unset gap:2x ${alignItemsFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="alc:normal">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:normal ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:start">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:start ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:center">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:center ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:end">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:end ${alignContentFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="alc:space-between">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:space-between ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:space-around">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:space-around ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:space-evenly">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:space-evenly ${alignContentFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="alc:baseline">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:baseline ${alignContentFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={boxClassName}>2</span>
                      <span className={baselineSmallBoxClassName}>3</span>
                      <span className={baselineLargeBoxClassName}>4</span>
                      <span className={boxClassName}>5</span>
                      <span className={baselineSmallBoxClassName}>6</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:stretch">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:stretch ${alignContentFrameClassName}`}>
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
                  <AlignmentSample width="narrow" label="alc:inherit">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:inherit ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:initial">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:initial ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:revert">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:revert ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:revert-layer">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:revert-layer ${alignContentFrameClassName}`}>
                      <Boxes n={6} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="alc:unset">
                    <div className={`d:flex flex-wrap:wrap gap:2x alc:unset ${alignContentFrameClassName}`}>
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
                  <AlignmentSample label="jui:normal">
                    <div className={`d:grid grid-columns:3 gap:2x jui:normal ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x jui:stretch ${justifyItemsFrameClassName}`}>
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
                  <AlignmentSample label="jui:start">
                    <div className={`d:grid grid-columns:3 gap:2x jui:start ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:center">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:end">
                    <div className={`d:grid grid-columns:3 gap:2x jui:end ${justifyItemsFrameClassName}`}>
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
                  <AlignmentSample label="jui:safe-center">
                    <div className={`d:grid grid-columns:3 gap:2x jui:safe-center ${justifyItemsSafeFrameClassName}`}>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                      <span className={justifyItemsOverflowBoxClassName}>wide</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:safe-end">
                    <div className={`d:grid grid-columns:3 gap:2x jui:safe-end ${justifyItemsSafeFrameClassName}`}>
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
                  <AlignmentSample label="jui:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x jui:inherit ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:initial">
                    <div className={`d:grid grid-columns:3 gap:2x jui:initial ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:revert">
                    <div className={`d:grid grid-columns:3 gap:2x jui:revert ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x jui:revert-layer ${justifyItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jui:unset">
                    <div className={`d:grid grid-columns:3 gap:2x jui:unset ${justifyItemsFrameClassName}`}>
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
                  <AlignmentSample label="jus:auto">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:auto ${boxClassName}`}>auto</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:stretch ${blockBoxClassName}`}>stretch</span>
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
                  <AlignmentSample label="jus:start">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:start ${boxClassName}`}>start</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:center">
                    <div className={`d:grid grid-columns:3 gap:2x jui:start ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:center ${boxClassName}`}>center</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:end">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:end ${boxClassName}`}>end</span>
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
                  <AlignmentSample label="jus:safe-center">
                    <div className={`d:grid grid-columns:2 gap:2x jui:start ${justifySelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:safe-center min-w:[144px] d:inline-block ${boxSurfaceClassName}`}>center safe</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:safe-end">
                    <div className={`d:grid grid-columns:2 gap:2x jui:start ${justifySelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:safe-end min-w:[144px] d:inline-block ${boxSurfaceClassName}`}>end safe</span>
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
                  <AlignmentSample label="jus:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:inherit ${boxClassName}`}>inherit</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:initial">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:initial ${boxClassName}`}>initial</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:revert">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:revert ${boxClassName}`}>revert</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:revert-layer ${boxClassName}`}>revert-layer</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="jus:unset">
                    <div className={`d:grid grid-columns:3 gap:2x jui:center ${justifySelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`jus:unset ${boxClassName}`}>unset</span>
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
                  <AlignmentSample width="narrow" label="als:auto">
                    <div className={`d:flex ali:end gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:auto ${boxClassName}`}>auto</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:stretch">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:stretch ${stretchBoxClassName}`}>stretch</span>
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
                  <AlignmentSample width="narrow" label="als:start">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:start ${boxClassName}`}>start</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:center">
                    <div className={`d:flex ali:start gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:center ${boxClassName}`}>center</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:end">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:end ${boxClassName}`}>end</span>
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
                  <AlignmentSample width="narrow" label="als:safe-center">
                    <div className={`d:flex ali:start gap:2x ${alignSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`${boxClassName} als:safe-center min-h:[58px]`}>center safe</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:safe-end">
                    <div className={`d:flex ali:start gap:2x ${alignSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`${boxClassName} als:safe-end min-h:[58px]`}>end safe</span>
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
                  <AlignmentSample width="narrow" label="als:baseline">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={`als:baseline ${boxClassName}`}>baseline</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:last">
                    <div className={`d:flex ali:center gap:2x ${alignSelfBaselineLastFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={`als:last ${multilineBoxClassName}`}>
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
                  <AlignmentSample width="narrow" label="als:inherit">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:inherit ${boxClassName}`}>inherit</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:initial">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:initial ${boxClassName}`}>initial</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:revert">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:revert ${boxClassName}`}>revert</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:revert-layer">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:revert-layer ${boxClassName}`}>revert-layer</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample width="narrow" label="als:unset">
                    <div className={`d:flex ali:center gap:2x ${alignSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`als:unset ${boxClassName}`}>unset</span>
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
                  <AlignmentSample label="plc:center">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:center ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:start">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:start ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:end">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:end ${placeContentFrameClassName}`}>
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
                  <AlignmentSample label="plc:safe-center">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:safe-center ${placeContentSafeFrameClassName}`}>
                      <span className={placeContentOverflowBoxClassName}>oversized</span>
                      <span className={placeContentOverflowBoxClassName}>oversized</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:safe-end">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:safe-end ${placeContentSafeFrameClassName}`}>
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
                  <AlignmentSample label="plc:space-between">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:space-between ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:space-around">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:space-around ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:space-evenly">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:space-evenly ${placeContentFrameClassName}`}>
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
                  <AlignmentSample label="plc:stretch">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:stretch ${placeContentFrameClassName}`}>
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
                  <AlignmentSample label="plc:inherit">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:inherit ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:initial">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:initial ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:revert">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:revert ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:revert-layer">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:revert-layer ${placeContentFrameClassName}`}>
                      <Boxes n={4} />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="plc:unset">
                    <div className={`d:grid grid-columns:[auto_auto] gap:2x plc:unset ${placeContentFrameClassName}`}>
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
                  <AlignmentSample label="pli:center">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:start">
                    <div className={`d:grid grid-columns:3 gap:2x pli:start ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:end">
                    <div className={`d:grid grid-columns:3 gap:2x pli:end ${placeItemsFrameClassName}`}>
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
                  <AlignmentSample label="pli:safe-center">
                    <div className={`d:grid grid-columns:3 gap:2x pli:safe-center ${placeItemsSafeFrameClassName}`}>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                      <span className={placeItemsOverflowBoxClassName}>oversized</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:safe-end">
                    <div className={`d:grid grid-columns:3 gap:2x pli:safe-end ${placeItemsSafeFrameClassName}`}>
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
                  <AlignmentSample label="pli:baseline">
                    <div className={`d:grid grid-columns:3 gap:2x pli:baseline ${placeItemsFrameClassName}`}>
                      <span className={baselineLargeBoxClassName}>1</span>
                      <span className={boxClassName}>2</span>
                      <span className={baselineSmallBoxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:stretch">
                    <div className={`d:grid grid-columns:3 gap:2x pli:stretch ${placeItemsFrameClassName}`}>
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
                  <AlignmentSample label="pli:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x pli:inherit ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:initial">
                    <div className={`d:grid grid-columns:3 gap:2x pli:initial ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:revert">
                    <div className={`d:grid grid-columns:3 gap:2x pli:revert ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x pli:revert-layer ${placeItemsFrameClassName}`}>
                      <Boxes />
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pli:unset">
                    <div className={`d:grid grid-columns:3 gap:2x pli:unset ${placeItemsFrameClassName}`}>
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
                  <AlignmentSample label="pls:auto">
                    <div className={`d:grid grid-columns:2 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={`pls:auto ${boxClassName}`}>auto</span>
                      <span className={boxClassName}>2</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:stretch">
                    <div className={`d:grid grid-columns:2 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:stretch ${stretchBoxClassName}`}>stretch</span>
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
                  <AlignmentSample label="pls:start">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:start ${boxClassName}`}>start</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:center">
                    <div className={`d:grid grid-columns:3 gap:2x pli:start ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:center ${boxClassName}`}>center</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:end">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:end ${boxClassName}`}>end</span>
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
                  <AlignmentSample label="pls:safe-center">
                    <div className={`d:grid grid-columns:2 gap:2x pli:start ${placeSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:safe-center min-w:[144px] min-h:[88px] d:inline-block ${boxSurfaceClassName}`}>center safe</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:safe-end">
                    <div className={`d:grid grid-columns:2 gap:2x pli:start ${placeSelfSafeFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:safe-end min-w:[144px] min-h:[88px] d:inline-block ${boxSurfaceClassName}`}>end safe</span>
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
                  <AlignmentSample label="pls:inherit">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:inherit ${boxClassName}`}>inherit</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:initial">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:initial ${boxClassName}`}>initial</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:revert">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:revert ${boxClassName}`}>revert</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:revert-layer">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:revert-layer ${boxClassName}`}>revert-layer</span>
                      <span className={boxClassName}>3</span>
                    </div>
                  </AlignmentSample>
                  <AlignmentSample label="pls:unset">
                    <div className={`d:grid grid-columns:3 gap:2x pli:center ${placeSelfFrameClassName}`}>
                      <span className={boxClassName}>1</span>
                      <span className={`pls:unset ${boxClassName}`}>unset</span>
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
