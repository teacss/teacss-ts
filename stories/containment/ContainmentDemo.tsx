import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoChip as chip, demoFrame as frame, LabeledSample as Sample } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { ruleFrame, rulePreviewRow } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";

const containmentTable = tables.containments as GeneratedVocabTable;
const paintBox: CSSProperties = {
  ...ruleFrame,
  position: "relative",
  width: 170,
  height: 72,
  padding: 0,
  overflow: "visible",
  background: "#f5f3ff",
};
const overflowingChip: CSSProperties = {
  position: "absolute",
  left: 92,
  top: 18,
  width: 110,
  padding: "8px 10px",
  color: "#fff",
  background: "#7c3aed",
};
const intrinsicBox: CSSProperties = {
  ...ruleFrame,
  display: "inline-block",
  background: "#f5f3ff",
  verticalAlign: "top",
};
const sizeContainBox: CSSProperties = {
  ...ruleFrame,
  display: "inline-block",
  background: "#f5f3ff",
  verticalAlign: "top",
};

function containGuidance(value: string) {
  const cascade = cascadeGuidance("contain", value);
  if (cascade) return cascade;
  if (value === "none") return "Use to remove containment when the subtree should affect surrounding layout and paint normally.";
  if (value === "strict") return "Use for a fully isolated widget; strict combines size, layout, style, and paint containment.";
  if (value === "content") return "Use for an independent rendering boundary that combines layout, style, and paint without size containment.";
  if (value === "size") return "Use when outside layout should ignore the subtree's intrinsic size; pair it with contain-intrinsic-size when a placeholder is needed.";
  if (value === "inline-size") return "Use when only inline-axis intrinsic size should be isolated, often around container-query components.";
  if (value === "layout") return "Use when a subtree's layout should not affect outside layout calculations.";
  if (value === "style") return "Use when counters and similar style effects should not leak outside the subtree.";
  return "Use when descendants should not paint outside the element's box.";
}

function contentVisibilityGuidance(value: string) {
  if (value === "visible") return "Use for normal rendering when content should always be painted.";
  if (value === "hidden") return "Use to keep the element's box while skipping its subtree.";
  return "Use for long off-screen regions that the browser may skip until near the viewport.";
}

function containerTypeGuidance(value: string) {
  const cascade = cascadeGuidance("container-type", value);
  if (cascade) return cascade;
  if (value === "inline-size") return "Use for component containers whose descendants should respond to available inline width.";
  if (value === "size") return "Use when descendants may query both inline and block size.";
  return "Use to opt out of container query behavior.";
}

function containerNameGuidance(value: string) {
  if (value === "none") return "Use to clear a container name.";
  if (value === "sidebar") return "Use a stable name when a descendant query should target a sidebar-like ancestor container.";
  if (value === "main") return "Use different names when sibling layout regions expose different query contexts.";
  return "Use a component-scoped name such as card when a descendant query should target repeated card containers.";
}

function intrinsicSizeGuidance(property: string, value: string) {
  if (value === "none") return `Use to clear an inherited ${property} placeholder.`;
  if (/^\d+$/.test(value)) return `TeaCSS px shorthand for ${value}px; use when skipped content should reserve that placeholder size.`;
  if (/^\d+px$/.test(value)) return `Uses an explicit ${value} placeholder for skipped content.`;
  return "Uses auto plus a fallback length so the browser may reuse the last rendered size, then fall back when no remembered size exists.";
}

function containmentGuidance(property: string, value: string) {
  if (property === "contain") return containGuidance(value);
  if (property === "content-visibility") return contentVisibilityGuidance(value);
  if (property === "container-type") return containerTypeGuidance(value);
  if (property === "container-name") return containerNameGuidance(value);
  return intrinsicSizeGuidance(property, value);
}

function ContainmentGuidanceSection({ property, label, note, children }: { property: string; label: string; note: ReactNode; children: ReactNode }) {
  return (
    <GeneratedRuleGuidanceSection table={containmentTable} property={property} label={label} note={note} anchorPrefix={property} guidance={(value) => containmentGuidance(property, value)}>
      {children}
    </GeneratedRuleGuidanceSection>
  );
}

export function ContainerTypeDemo() {
  return (
    <DemoCanvas title="container-type" intro="Makes the element a query container so descendants can react to its size.">
      <ContainmentGuidanceSection property="container-type" label="container-type:" note="The child switches from column to row at @container-sm because the parent is an inline-size query container.">
        <div className="container-type:inline-size" style={{ ...frame, resize: "horizontal", overflow: "auto", width: 420, minWidth: 220, maxWidth: "100%" }}>
          <div className="flex flex-column flex-row@container-sm" style={{ gap: 10 }}>
            <span className="bg-color:violet-700 text-color:white" style={chip}>
              item one
            </span>
            <span className="bg-color:violet-700 text-color:white" style={chip}>
              item two
            </span>
          </div>
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainerNameDemo() {
  return (
    <DemoCanvas title="container-name" intro="Names a query container so @container rules can target it specifically.">
      <ContainmentGuidanceSection property="container-name" label="container-name:" note="Only the named sidebar container satisfies @container-sm/sidebar; the unnamed container stays on the base color.">
        <div style={rulePreviewRow}>
          <Sample label="named sidebar">
            <div className="container-name:sidebar container-type:inline-size" style={{ ...frame, width: 420 }}>
              <span className="text-color:green-700 text-color:pink-500@container-sm/sidebar" style={{ ...chip, background: "#fff" }}>
                named query turns pink
              </span>
            </div>
          </Sample>
          <Sample label="unnamed container">
            <div className="container-type:inline-size" style={{ ...frame, width: 420 }}>
              <span className="text-color:green-700 text-color:pink-500@container-sm/sidebar" style={{ ...chip, background: "#fff" }}>
                stays green
              </span>
            </div>
          </Sample>
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContentVisibilityDemo() {
  return (
    <DemoCanvas title="content-visibility" intro="Lets the browser skip rendering content until it is needed, while the element can still reserve layout space.">
      <ContainmentGuidanceSection property="content-visibility" label="content-vis:*" note="The hidden sample keeps its outer box but skips drawing the text inside it.">
        <div style={rulePreviewRow}>
          <div className="content-vis:visible" style={{ ...frame, width: 210, minHeight: 56 }}>
            visible content
          </div>
          <div className="content-vis:hidden" style={{ ...frame, width: 210, minHeight: 56 }}>
            hidden content
          </div>
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainDemo() {
  return (
    <DemoCanvas title="contain" intro="Promises a subtree is independent so the browser can isolate layout, paint, style, or size work.">
      <ContainmentGuidanceSection property="contain" label="contain:*" note="paint containment clips descendant painting to the containing box; strict combines size, layout, style, and paint; size containment ignores a subtree's intrinsic size.">
        <div style={rulePreviewRow}>
          <Sample label="contain:none">
            <div className="contain:none" style={paintBox}>
              <span style={overflowingChip}>overflow</span>
            </div>
          </Sample>
          <Sample label="contain:paint">
            <div className="contain:paint" style={paintBox}>
              <span style={overflowingChip}>clipped</span>
            </div>
          </Sample>
          <Sample label="contain:size + intrinsic size">
            <div className="contain:size contain-intrinsic-size:[140px_56px]" style={sizeContainBox}>
              <span style={{ ...chip, display: "inline-block", width: 220 }}>child is wider than the placeholder</span>
            </div>
          </Sample>
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-size" intro="Reserves a placeholder size for skipped content, keeping layout stable while rendering is skipped.">
      <ContainmentGuidanceSection property="contain-intrinsic-size" label="contain-intrinsic-size:*" note="The content is hidden, so the visible box comes from contain-intrinsic-size rather than the text.">
        <div className="content-vis:hidden contain-intrinsic-size:300" style={intrinsicBox}>
          hidden content
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicWidthDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-width" intro="The width axis of contain-intrinsic-size: placeholder width for skipped content.">
      <ContainmentGuidanceSection property="contain-intrinsic-width" label="contain-intrinsic-width:" note="The element is inline-block and hidden, so its visible width comes from the class.">
        <div className="content-vis:hidden contain-intrinsic-width:300px" style={{ ...intrinsicBox, minHeight: 44 }}>
          hidden width
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicHeightDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-height" intro="The height axis of contain-intrinsic-size: placeholder height for skipped content.">
      <ContainmentGuidanceSection property="contain-intrinsic-height" label="contain-intrinsic-height:" note="The visible height is reserved by the class while the content itself is skipped.">
        <div className="content-vis:hidden contain-intrinsic-height:200px" style={{ ...intrinsicBox, width: 180 }}>
          hidden height
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicBlockSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-block-size" intro="Logical block-axis placeholder size for skipped content. In horizontal writing modes, this is height.">
      <ContainmentGuidanceSection property="contain-intrinsic-block-size" label="contain-intrinsic-block-size:" note="The sample is horizontal writing mode, so block size appears as reserved height.">
        <div className="content-vis:hidden contain-intrinsic-block-size:100px" style={{ ...intrinsicBox, width: 180 }}>
          hidden block size
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicInlineSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-inline-size" intro="Logical inline-axis placeholder size for skipped content. In horizontal writing modes, this is width.">
      <ContainmentGuidanceSection property="contain-intrinsic-inline-size" label="contain-intrinsic-inline-size:" note="The sample is inline-block, so the reserved inline size appears as width.">
        <div className="content-vis:hidden contain-intrinsic-inline-size:50px" style={{ ...intrinsicBox, minHeight: 44 }}>
          hidden inline size
        </div>
      </ContainmentGuidanceSection>
    </DemoCanvas>
  );
}
