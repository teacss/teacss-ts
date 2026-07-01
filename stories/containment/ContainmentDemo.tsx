import type { CSSProperties } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoChip as chip, demoFrame as frame, LabeledSample as Sample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { RuleGuidanceSection, ruleFrame, rulePreviewRow } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";

const containmentTable = tables.containment as GeneratedVocabTable;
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

function rowsFor(property: string, guidance: (value: string, className: string) => string) {
  return rowsForGeneratedGuidance(containmentTable, property, guidance);
}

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

export function ContainerTypeDemo() {
  return (
    <DemoCanvas title="container-type" intro="Makes the element a query container so descendants can react to its size.">
      <RuleGuidanceSection label="container-type:" note="The child switches from column to row at @container-sm because the parent is an inline-size query container." anchorPrefix="container-type" rows={rowsFor("container-type", containerTypeGuidance)}>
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
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainerNameDemo() {
  return (
    <DemoCanvas title="container-name" intro="Names a query container so @container rules can target it specifically.">
      <RuleGuidanceSection label="container-name:" note="Only the named sidebar container satisfies @container-sm/sidebar; the unnamed container stays on the base color." anchorPrefix="container-name" rows={rowsFor("container-name", containerNameGuidance)}>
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
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContentVisibilityDemo() {
  return (
    <DemoCanvas title="content-visibility" intro="Lets the browser skip rendering content until it is needed, while the element can still reserve layout space.">
      <RuleGuidanceSection label="content-vis:*" note="The hidden sample keeps its outer box but skips drawing the text inside it." anchorPrefix="content-visibility" rows={rowsFor("content-visibility", contentVisibilityGuidance)}>
        <div style={rulePreviewRow}>
          <div className="content-vis:visible" style={{ ...frame, width: 210, minHeight: 56 }}>
            visible content
          </div>
          <div className="content-vis:hidden" style={{ ...frame, width: 210, minHeight: 56 }}>
            hidden content
          </div>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainDemo() {
  return (
    <DemoCanvas title="contain" intro="Promises a subtree is independent so the browser can isolate layout, paint, style, or size work.">
      <RuleGuidanceSection label="contain:*" note="paint containment clips descendant painting to the containing box; strict combines size, layout, style, and paint; size containment ignores a subtree's intrinsic size." anchorPrefix="contain" rows={rowsFor("contain", containGuidance)}>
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
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-size" intro="Reserves a placeholder size for skipped content, keeping layout stable while rendering is skipped.">
      <RuleGuidanceSection label="contain-intrinsic-size:*" note="The content is hidden, so the visible box comes from contain-intrinsic-size rather than the text." anchorPrefix="contain-intrinsic-size" rows={rowsFor("contain-intrinsic-size", (value) => intrinsicSizeGuidance("contain-intrinsic-size", value))}>
        <div className="content-vis:hidden contain-intrinsic-size:300" style={intrinsicBox}>
          hidden content
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicWidthDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-width" intro="The width axis of contain-intrinsic-size: placeholder width for skipped content.">
      <RuleGuidanceSection label="contain-intrinsic-width:" note="The element is inline-block and hidden, so its visible width comes from the class." anchorPrefix="contain-intrinsic-width" rows={rowsFor("contain-intrinsic-width", (value) => intrinsicSizeGuidance("contain-intrinsic-width", value))}>
        <div className="content-vis:hidden contain-intrinsic-width:300px" style={{ ...intrinsicBox, minHeight: 44 }}>
          hidden width
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicHeightDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-height" intro="The height axis of contain-intrinsic-size: placeholder height for skipped content.">
      <RuleGuidanceSection label="contain-intrinsic-height:" note="The visible height is reserved by the class while the content itself is skipped." anchorPrefix="contain-intrinsic-height" rows={rowsFor("contain-intrinsic-height", (value) => intrinsicSizeGuidance("contain-intrinsic-height", value))}>
        <div className="content-vis:hidden contain-intrinsic-height:200px" style={{ ...intrinsicBox, width: 180 }}>
          hidden height
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicBlockSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-block-size" intro="Logical block-axis placeholder size for skipped content. In horizontal writing modes, this is height.">
      <RuleGuidanceSection label="contain-intrinsic-block-size:" note="The sample is horizontal writing mode, so block size appears as reserved height." anchorPrefix="contain-intrinsic-block-size" rows={rowsFor("contain-intrinsic-block-size", (value) => intrinsicSizeGuidance("contain-intrinsic-block-size", value))}>
        <div className="content-vis:hidden contain-intrinsic-block-size:100px" style={{ ...intrinsicBox, width: 180 }}>
          hidden block size
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicInlineSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-inline-size" intro="Logical inline-axis placeholder size for skipped content. In horizontal writing modes, this is width.">
      <RuleGuidanceSection label="contain-intrinsic-inline-size:" note="The sample is inline-block, so the reserved inline size appears as width." anchorPrefix="contain-intrinsic-inline-size" rows={rowsFor("contain-intrinsic-inline-size", (value) => intrinsicSizeGuidance("contain-intrinsic-inline-size", value))}>
        <div className="content-vis:hidden contain-intrinsic-inline-size:50px" style={{ ...intrinsicBox, minHeight: 44 }}>
          hidden inline size
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}
