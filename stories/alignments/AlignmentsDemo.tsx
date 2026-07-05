import type { CSSProperties, ReactNode } from "react";
import { demoCompactFrame as frame, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup } from "../_shared/StandardGeneratedSections";
import tables from "../_vocab/tables.generated.json";

const alignmentsTable = tables.alignments as GeneratedVocabTable;
const box = { background: "#0f766e", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const justifyContentSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const justifyContentSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const justifyContentFrame: CSSProperties = { ...frame, minHeight: 58 };
const justifyContentSafeFrame: CSSProperties = { ...frame, width: "min(100%, 150px)", minHeight: 58, overflow: "auto" };
const justifyItemsSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const justifyItemsSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const justifyItemsFrame: CSSProperties = { ...frame, minHeight: 58 };
const justifyItemsSafeFrame: CSSProperties = { ...frame, width: "min(100%, 270px)", minHeight: 58, overflow: "auto" };
const justifySelfSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const justifySelfSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const justifySelfFrame: CSSProperties = { ...frame, minHeight: 58 };
const justifySelfSafeFrame: CSSProperties = { ...frame, width: "min(100%, 260px)", minHeight: 58, overflow: "auto" };
const alignItemsSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const alignItemsSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 150px", minWidth: 0 };
const alignItemsFrame: CSSProperties = { ...frame, width: "min(100%, 150px)", height: 70 };
const alignItemsSafeFrame: CSSProperties = { ...alignItemsFrame, height: 48, overflow: "auto" };
const alignItemsBaselineLastFrame: CSSProperties = { ...alignItemsFrame, height: 84 };
const alignSelfSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const alignSelfSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 150px", minWidth: 0 };
const alignSelfFrame: CSSProperties = { ...frame, width: "min(100%, 150px)", height: 72 };
const alignSelfSafeFrame: CSSProperties = { ...alignSelfFrame, height: 48, overflow: "auto" };
const alignSelfBaselineLastFrame: CSSProperties = { ...alignSelfFrame, height: 84 };
const alignContentSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const alignContentSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 150px", minWidth: 0 };
const alignContentFrame: CSSProperties = { ...frame, width: "min(100%, 150px)", height: 128 };
const placeContentSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const placeContentSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const placeContentFrame: CSSProperties = { ...frame, width: "min(100%, 300px)", height: 128 };
const placeContentSafeFrame: CSSProperties = { ...frame, width: "min(100%, 220px)", height: 92, overflow: "auto" };
const placeItemsSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const placeItemsSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const placeItemsFrame: CSSProperties = { ...frame, width: "min(100%, 300px)", height: 96 };
const placeItemsSafeFrame: CSSProperties = { ...frame, width: "min(100%, 270px)", height: 72, overflow: "auto" };
const placeSelfSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const placeSelfSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const placeSelfFrame: CSSProperties = { ...frame, width: "min(100%, 300px)", height: 96 };
const placeSelfSafeFrame: CSSProperties = { ...frame, width: "min(100%, 260px)", height: 72, overflow: "auto" };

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
  if (value === "center-safe") return `Centers ${target} only when that can stay visible; safe alignment falls back before clipping overflow.`;
  if (value === "end-safe") return `Tries end alignment for ${target}, then falls back if the item would disappear outside the container.`;
  if (value === "between") return `Distributes ${target} with equal space between them and no extra space at the outer edges.`;
  if (value === "around") return `Distributes ${target} with equal space around each one, leaving half-size space at the outer edges.`;
  if (value === "evenly") return `Distributes ${target} with equal space between every item and at both outer edges.`;
  if (value === "stretch") return `Stretches auto-sized ${target} to fill the available space on the alignment axis.`;
  if (value === "baseline") return `Aligns ${target} by their first text baseline, useful when text sizes differ.`;
  if (value === "baseline-last") return `Aligns ${target} by their last text baseline, useful for multi-line labels.`;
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
        <span key={i} style={box}>
          {i + 1}
        </span>
      ))}
    </>
  );
}

function JustifyContentSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={justifyContentSample}>
      {children}
    </LabeledSample>
  );
}

function JustifyItemsSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={justifyItemsSample}>
      {children}
    </LabeledSample>
  );
}

function JustifySelfSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={justifySelfSample}>
      {children}
    </LabeledSample>
  );
}

function AlignItemsSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={alignItemsSample}>
      {children}
    </LabeledSample>
  );
}

function AlignSelfSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={alignSelfSample}>
      {children}
    </LabeledSample>
  );
}

function AlignContentSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={alignContentSample}>
      {children}
    </LabeledSample>
  );
}

function PlaceContentSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={placeContentSample}>
      {children}
    </LabeledSample>
  );
}

function PlaceItemsSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={placeItemsSample}>
      {children}
    </LabeledSample>
  );
}

function PlaceSelfSample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <LabeledSample label={<TokenLabel>{label}</TokenLabel>} style={placeSelfSample}>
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
                <div style={justifyContentSamples}>
                  <JustifyContentSample label="justify-content:normal">
                    <div className="flex justify-content:normal gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:start">
                    <div className="flex justify-content:start gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:center">
                    <div className="flex justify-content:center gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:end">
                    <div className="flex justify-content:end gap:2x" style={justifyContentFrame}>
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
                <div style={justifyContentSamples}>
                  <JustifyContentSample label="justify-content:center-safe">
                    <div className="flex justify-content:center-safe gap:2x" style={justifyContentSafeFrame}>
                      <span style={{ ...box, minWidth: 84 }}>wide</span>
                      <span style={{ ...box, minWidth: 84 }}>wide</span>
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:end-safe">
                    <div className="flex justify-content:end-safe gap:2x" style={justifyContentSafeFrame}>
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
                <div style={justifyContentSamples}>
                  <JustifyContentSample label="justify-content:between">
                    <div className="flex justify-content:between gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:around">
                    <div className="flex justify-content:around gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:evenly">
                    <div className="flex justify-content:evenly gap:2x" style={justifyContentFrame}>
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
                <div style={justifyContentSamples}>
                  <JustifyContentSample label="justify-content:stretch">
                    <div className="grid grid-columns:[auto_auto_auto] justify-content:stretch gap:2x" style={justifyContentFrame}>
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
                <div style={justifyContentSamples}>
                  <JustifyContentSample label="justify-content:inherit">
                    <div className="flex justify-content:inherit gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:initial">
                    <div className="flex justify-content:initial gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:revert">
                    <div className="flex justify-content:revert gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:revert-layer">
                    <div className="flex justify-content:revert-layer gap:2x" style={justifyContentFrame}>
                      <Boxes />
                    </div>
                  </JustifyContentSample>
                  <JustifyContentSample label="justify-content:unset">
                    <div className="flex justify-content:unset gap:2x" style={justifyContentFrame}>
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
                <div style={alignItemsSamples}>
                  <AlignItemsSample label="align-items:start">
                    <div className="flex align-items:start gap:2x" style={alignItemsFrame}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:center">
                    <div className="flex align-items:center gap:2x" style={alignItemsFrame}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:end">
                    <div className="flex align-items:end gap:2x" style={alignItemsFrame}>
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
                <div style={alignItemsSamples}>
                  <AlignItemsSample label="align-items:center-safe">
                    <div className="flex align-items:center-safe gap:2x" style={alignItemsSafeFrame}>
                      <span style={{ ...box, minHeight: 58 }}>tall</span>
                      <span style={box}>2</span>
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:end-safe">
                    <div className="flex align-items:end-safe gap:2x" style={alignItemsSafeFrame}>
                      <span style={{ ...box, minHeight: 58 }}>tall</span>
                      <span style={box}>2</span>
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
                <div style={alignItemsSamples}>
                  <AlignItemsSample label="align-items:baseline">
                    <div className="flex align-items:baseline gap:2x" style={alignItemsFrame}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span style={box}>2</span>
                      <span style={{ ...box, fontSize: 13, paddingTop: 14 }}>3</span>
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:baseline-last">
                    <div className="flex align-items:baseline-last gap:2x" style={alignItemsBaselineLastFrame}>
                      <span style={{ ...box, lineHeight: 1.1 }}>
                        first
                        <br />
                        last
                      </span>
                      <span style={{ ...box, fontSize: 22 }}>2</span>
                      <span style={box}>3</span>
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:stretch">
                    <div className="flex align-items:stretch gap:2x" style={alignItemsFrame}>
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
                <div style={alignItemsSamples}>
                  <AlignItemsSample label="align-items:inherit">
                    <div className="flex align-items:inherit gap:2x" style={alignItemsFrame}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:initial">
                    <div className="flex align-items:initial gap:2x" style={alignItemsFrame}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:revert">
                    <div className="flex align-items:revert gap:2x" style={alignItemsFrame}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:revert-layer">
                    <div className="flex align-items:revert-layer gap:2x" style={alignItemsFrame}>
                      <Boxes />
                    </div>
                  </AlignItemsSample>
                  <AlignItemsSample label="align-items:unset">
                    <div className="flex align-items:unset gap:2x" style={alignItemsFrame}>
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
                <div style={alignContentSamples}>
                  <AlignContentSample label="align-content:normal">
                    <div className="flex flex-wrap gap:2x align-content:normal" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:start">
                    <div className="flex flex-wrap gap:2x align-content:start" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:center">
                    <div className="flex flex-wrap gap:2x align-content:center" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:end">
                    <div className="flex flex-wrap gap:2x align-content:end" style={alignContentFrame}>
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
                <div style={alignContentSamples}>
                  <AlignContentSample label="align-content:between">
                    <div className="flex flex-wrap gap:2x align-content:between" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:around">
                    <div className="flex flex-wrap gap:2x align-content:around" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:evenly">
                    <div className="flex flex-wrap gap:2x align-content:evenly" style={alignContentFrame}>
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
                <div style={alignContentSamples}>
                  <AlignContentSample label="align-content:baseline">
                    <div className="flex flex-wrap gap:2x align-content:baseline" style={alignContentFrame}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span style={box}>2</span>
                      <span style={{ ...box, fontSize: 13 }}>3</span>
                      <span style={{ ...box, fontSize: 22 }}>4</span>
                      <span style={box}>5</span>
                      <span style={{ ...box, fontSize: 13 }}>6</span>
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:stretch">
                    <div className="flex flex-wrap gap:2x align-content:stretch" style={alignContentFrame}>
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
                <div style={alignContentSamples}>
                  <AlignContentSample label="align-content:inherit">
                    <div className="flex flex-wrap gap:2x align-content:inherit" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:initial">
                    <div className="flex flex-wrap gap:2x align-content:initial" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:revert">
                    <div className="flex flex-wrap gap:2x align-content:revert" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:revert-layer">
                    <div className="flex flex-wrap gap:2x align-content:revert-layer" style={alignContentFrame}>
                      <Boxes n={6} />
                    </div>
                  </AlignContentSample>
                  <AlignContentSample label="align-content:unset">
                    <div className="flex flex-wrap gap:2x align-content:unset" style={alignContentFrame}>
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
                <div style={justifyItemsSamples}>
                  <JustifyItemsSample label="justify-items:normal">
                    <div className="grid grid-columns:3 gap:2x justify-items:normal" style={justifyItemsFrame}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:stretch">
                    <div className="grid grid-columns:3 gap:2x justify-items:stretch" style={justifyItemsFrame}>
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
                <div style={justifyItemsSamples}>
                  <JustifyItemsSample label="justify-items:start">
                    <div className="grid grid-columns:3 gap:2x justify-items:start" style={justifyItemsFrame}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:center">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifyItemsFrame}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:end">
                    <div className="grid grid-columns:3 gap:2x justify-items:end" style={justifyItemsFrame}>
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
                <div style={justifyItemsSamples}>
                  <JustifyItemsSample label="justify-items:center-safe">
                    <div className="grid grid-columns:3 gap:2x justify-items:center-safe" style={justifyItemsSafeFrame}>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                      <span style={{ ...box, minWidth: 108 }}>wide</span>
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:end-safe">
                    <div className="grid grid-columns:3 gap:2x justify-items:end-safe" style={justifyItemsSafeFrame}>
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
                <div style={justifyItemsSamples}>
                  <JustifyItemsSample label="justify-items:inherit">
                    <div className="grid grid-columns:3 gap:2x justify-items:inherit" style={justifyItemsFrame}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:initial">
                    <div className="grid grid-columns:3 gap:2x justify-items:initial" style={justifyItemsFrame}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:revert">
                    <div className="grid grid-columns:3 gap:2x justify-items:revert" style={justifyItemsFrame}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:revert-layer">
                    <div className="grid grid-columns:3 gap:2x justify-items:revert-layer" style={justifyItemsFrame}>
                      <Boxes />
                    </div>
                  </JustifyItemsSample>
                  <JustifyItemsSample label="justify-items:unset">
                    <div className="grid grid-columns:3 gap:2x justify-items:unset" style={justifyItemsFrame}>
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
                <div style={justifySelfSamples}>
                  <JustifySelfSample label="justify-self:auto">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:auto" style={box}>
                        auto
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:stretch">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:stretch" style={{ ...box, display: "block" }}>
                        stretch
                      </span>
                      <span style={box}>3</span>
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
                <div style={justifySelfSamples}>
                  <JustifySelfSample label="justify-self:start">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:start" style={box}>
                        start
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:center">
                    <div className="grid grid-columns:3 gap:2x justify-items:start" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:center" style={box}>
                        center
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:end">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:end" style={box}>
                        end
                      </span>
                      <span style={box}>3</span>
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
                <div style={justifySelfSamples}>
                  <JustifySelfSample label="justify-self:center-safe">
                    <div className="grid grid-columns:2 gap:2x justify-items:start" style={justifySelfSafeFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:center-safe" style={{ ...box, minWidth: 112 }}>
                        center safe
                      </span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:end-safe">
                    <div className="grid grid-columns:2 gap:2x justify-items:start" style={justifySelfSafeFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:end-safe" style={{ ...box, minWidth: 112 }}>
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
                <div style={justifySelfSamples}>
                  <JustifySelfSample label="justify-self:inherit">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:inherit" style={box}>
                        inherit
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:initial">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:initial" style={box}>
                        initial
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:revert">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:revert" style={box}>
                        revert
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:revert-layer">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:revert-layer" style={box}>
                        revert-layer
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </JustifySelfSample>
                  <JustifySelfSample label="justify-self:unset">
                    <div className="grid grid-columns:3 gap:2x justify-items:center" style={justifySelfFrame}>
                      <span style={box}>1</span>
                      <span className="justify-self:unset" style={box}>
                        unset
                      </span>
                      <span style={box}>3</span>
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
                <div style={alignSelfSamples}>
                  <AlignSelfSample label="align-self:auto">
                    <div className="flex align-items:end gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:auto" style={box}>
                        auto
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:stretch">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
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
                <div style={alignSelfSamples}>
                  <AlignSelfSample label="align-self:start">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:start" style={box}>
                        start
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:center">
                    <div className="flex align-items:start gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:center" style={box}>
                        center
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:end">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:end" style={box}>
                        end
                      </span>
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
                <div style={alignSelfSamples}>
                  <AlignSelfSample label="align-self:center-safe">
                    <div className="flex align-items:start gap:2x" style={alignSelfSafeFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:center-safe" style={{ ...box, minHeight: 58 }}>
                        center safe
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:end-safe">
                    <div className="flex align-items:start gap:2x" style={alignSelfSafeFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:end-safe" style={{ ...box, minHeight: 58 }}>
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
          note: "baseline and baseline-last align one selected item to sibling text baselines.",
          samples: [
            {
              key: "baseline-self-alignment",
              node: (
                <div style={alignSelfSamples}>
                  <AlignSelfSample label="align-self:baseline">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span className="align-self:baseline" style={box}>
                        baseline
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:baseline-last">
                    <div className="flex align-items:center gap:2x" style={alignSelfBaselineLastFrame}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span className="align-self:baseline-last" style={{ ...box, lineHeight: 1.1 }}>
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
                <div style={alignSelfSamples}>
                  <AlignSelfSample label="align-self:inherit">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:inherit" style={box}>
                        inherit
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:initial">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:initial" style={box}>
                        initial
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:revert">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:revert" style={box}>
                        revert
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:revert-layer">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:revert-layer" style={box}>
                        revert-layer
                      </span>
                    </div>
                  </AlignSelfSample>
                  <AlignSelfSample label="align-self:unset">
                    <div className="flex align-items:center gap:2x" style={alignSelfFrame}>
                      <span style={box}>1</span>
                      <span className="align-self:unset" style={box}>
                        unset
                      </span>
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
                <div style={placeContentSamples}>
                  <PlaceContentSample label="place-content:center">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:center" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:start">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:start" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:end">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:end" style={placeContentFrame}>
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
                <div style={placeContentSamples}>
                  <PlaceContentSample label="place-content:center-safe">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:center-safe" style={placeContentSafeFrame}>
                      <span style={{ ...box, minWidth: 104, minHeight: 38 }}>wide</span>
                      <span style={{ ...box, minWidth: 104, minHeight: 38 }}>wide</span>
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:end-safe">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:end-safe" style={placeContentSafeFrame}>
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
                <div style={placeContentSamples}>
                  <PlaceContentSample label="place-content:between">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:between" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:around">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:around" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:evenly">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:evenly" style={placeContentFrame}>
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
                <div style={placeContentSamples}>
                  <PlaceContentSample label="place-content:stretch">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:stretch" style={placeContentFrame}>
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
                <div style={placeContentSamples}>
                  <PlaceContentSample label="place-content:inherit">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:inherit" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:initial">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:initial" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:revert">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:revert" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:revert-layer">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:revert-layer" style={placeContentFrame}>
                      <Boxes n={4} />
                    </div>
                  </PlaceContentSample>
                  <PlaceContentSample label="place-content:unset">
                    <div className="grid grid-columns:[auto_auto] gap:2x place-content:unset" style={placeContentFrame}>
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
                <div style={placeItemsSamples}>
                  <PlaceItemsSample label="place-items:center">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeItemsFrame}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:start">
                    <div className="grid grid-columns:3 gap:2x place-items:start" style={placeItemsFrame}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:end">
                    <div className="grid grid-columns:3 gap:2x place-items:end" style={placeItemsFrame}>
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
                <div style={placeItemsSamples}>
                  <PlaceItemsSample label="place-items:center-safe">
                    <div className="grid grid-columns:3 gap:2x place-items:center-safe" style={placeItemsSafeFrame}>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                      <span style={{ ...box, minWidth: 84, minHeight: 44 }}>wide</span>
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:end-safe">
                    <div className="grid grid-columns:3 gap:2x place-items:end-safe" style={placeItemsSafeFrame}>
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
                <div style={placeItemsSamples}>
                  <PlaceItemsSample label="place-items:baseline">
                    <div className="grid grid-columns:3 gap:2x place-items:baseline" style={placeItemsFrame}>
                      <span style={{ ...box, fontSize: 22 }}>1</span>
                      <span style={box}>2</span>
                      <span style={{ ...box, fontSize: 13 }}>3</span>
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:stretch">
                    <div className="grid grid-columns:3 gap:2x place-items:stretch" style={placeItemsFrame}>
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
                <div style={placeItemsSamples}>
                  <PlaceItemsSample label="place-items:inherit">
                    <div className="grid grid-columns:3 gap:2x place-items:inherit" style={placeItemsFrame}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:initial">
                    <div className="grid grid-columns:3 gap:2x place-items:initial" style={placeItemsFrame}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:revert">
                    <div className="grid grid-columns:3 gap:2x place-items:revert" style={placeItemsFrame}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:revert-layer">
                    <div className="grid grid-columns:3 gap:2x place-items:revert-layer" style={placeItemsFrame}>
                      <Boxes />
                    </div>
                  </PlaceItemsSample>
                  <PlaceItemsSample label="place-items:unset">
                    <div className="grid grid-columns:3 gap:2x place-items:unset" style={placeItemsFrame}>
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
                <div style={placeSelfSamples}>
                  <PlaceSelfSample label="place-self:auto">
                    <div className="grid grid-columns:2 gap:2x place-items:center" style={placeSelfFrame}>
                      <span className="place-self:auto" style={box}>
                        auto
                      </span>
                      <span style={box}>2</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:stretch">
                    <div className="grid grid-columns:2 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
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
                <div style={placeSelfSamples}>
                  <PlaceSelfSample label="place-self:start">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:start" style={box}>
                        start
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:center">
                    <div className="grid grid-columns:3 gap:2x place-items:start" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:center" style={box}>
                        center
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:end">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:end" style={box}>
                        end
                      </span>
                      <span style={box}>3</span>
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
                <div style={placeSelfSamples}>
                  <PlaceSelfSample label="place-self:center-safe">
                    <div className="grid grid-columns:2 gap:2x place-items:start" style={placeSelfSafeFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:center-safe" style={{ ...box, minWidth: 96, minHeight: 44 }}>
                        center safe
                      </span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:end-safe">
                    <div className="grid grid-columns:2 gap:2x place-items:start" style={placeSelfSafeFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:end-safe" style={{ ...box, minWidth: 96, minHeight: 44 }}>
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
                <div style={placeSelfSamples}>
                  <PlaceSelfSample label="place-self:inherit">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:inherit" style={box}>
                        inherit
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:initial">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:initial" style={box}>
                        initial
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:revert">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:revert" style={box}>
                        revert
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:revert-layer">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:revert-layer" style={box}>
                        revert-layer
                      </span>
                      <span style={box}>3</span>
                    </div>
                  </PlaceSelfSample>
                  <PlaceSelfSample label="place-self:unset">
                    <div className="grid grid-columns:3 gap:2x place-items:center" style={placeSelfFrame}>
                      <span style={box}>1</span>
                      <span className="place-self:unset" style={box}>
                        unset
                      </span>
                      <span style={box}>3</span>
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
