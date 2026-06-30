import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleGuidanceTable, ruleFrame, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

const frame: CSSProperties = {
  ...ruleFrame,
  background: "color-mix(in oklab, currentColor 3%, transparent)",
  padding: 12,
};
const chip: CSSProperties = { padding: "8px 10px", borderRadius: 6, display: "inline-block" };
const sampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)" };
const labeledSample: CSSProperties = { display: "grid", gap: 6 };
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

function Sample({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div style={labeledSample}>
      <p style={sampleLabel}>{label}</p>
      {children}
    </div>
  );
}

export function ContainerTypeDemo() {
  return (
    <DemoCanvas title="container-type" intro="Makes the element a query container so descendants can react to its size.">
      <DemoSection label="container-type:inline-size" note="The child switches from column to row at @container-sm because the parent is an inline-size query container.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="container-type"
            rows={[
              { className: "container-type:inline-size", guidance: "Use for component containers whose descendants should respond to available inline width.", css: "container-type:inline-size;" },
              { className: "container-type:size", guidance: "Use when descendants may query both inline and block size.", css: "container-type:size;" },
              { className: "container-type:normal", guidance: "Use to opt out of container query behavior.", css: "container-type:normal;" },
            ]}
          />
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
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainerNameDemo() {
  return (
    <DemoCanvas title="container-name" intro="Names a query container so @container rules can target it specifically.">
      <DemoSection label="container-name:sidebar" note="Only the named sidebar container satisfies @container-sm/sidebar; the unnamed container stays on the base color.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="container-name"
            rows={[
              { className: "container-name:sidebar", guidance: "Use a stable name when a descendant query should target a specific ancestor container.", css: "container-name:sidebar;" },
              { className: "container-name:main", guidance: "Use different names when sibling layout regions expose different query contexts.", css: "container-name:main;" },
              { className: "container-name:none", guidance: "Use to clear a container name.", css: "container-name:none;" },
            ]}
          />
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
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContentVisibilityDemo() {
  return (
    <DemoCanvas title="content-visibility" intro="Lets the browser skip rendering content until it is needed, while the element can still reserve layout space.">
      <DemoSection label="content-vis:*" note="The hidden sample keeps its outer box but skips drawing the text inside it.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="content-visibility"
            rows={[
              { className: "content-vis:visible", guidance: "Use for normal rendering when content should always be painted.", css: "content-visibility:visible;" },
              { className: "content-vis:hidden", guidance: "Use to keep the element's box while skipping its subtree.", css: "content-visibility:hidden;" },
              { className: "content-vis:auto", guidance: "Use for long off-screen regions that the browser may skip until near the viewport.", css: "content-visibility:auto;" },
            ]}
          />
          <div style={rulePreviewRow}>
            <div className="content-vis:visible" style={{ ...frame, width: 210, minHeight: 56 }}>
              visible content
            </div>
            <div className="content-vis:hidden" style={{ ...frame, width: 210, minHeight: 56 }}>
              hidden content
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainDemo() {
  return (
    <DemoCanvas title="contain" intro="Promises a subtree is independent so the browser can isolate layout, paint, style, or size work.">
      <DemoSection label="contain:*" note="paint containment clips descendant painting to the containing box; the uncontained sample lets the chip overflow.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="contain"
            rows={[
              { className: "contain:layout", guidance: "Use when a subtree's layout should not affect outside layout calculations.", css: "contain:layout;" },
              { className: "contain:paint", guidance: "Use when descendants should not paint outside the element's box.", css: "contain:paint;" },
              { className: "contain:content", guidance: "Use for a stronger self-contained rendering boundary: layout, paint, and style.", css: "contain:content;" },
            ]}
          />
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
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-size" intro="Reserves a placeholder size for skipped content, keeping layout stable while rendering is skipped.">
      <DemoSection label="contain-intrinsic-size:*" note="The content is hidden, so the visible box comes from contain-intrinsic-size rather than the text.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="contain-intrinsic-size"
            rows={[
              { className: "contain-intrinsic-size:300", guidance: "Use a numeric placeholder when skipped content should reserve a square area.", css: "contain-intrinsic-size:300px;" },
              { className: "contain-intrinsic-size:[auto_300px]", guidance: "Use auto plus a fallback length when the browser may reuse the last rendered size.", css: "contain-intrinsic-size:auto 300px;" },
              { className: "contain-intrinsic-size:none", guidance: "Use to remove a previously set placeholder size.", css: "contain-intrinsic-size:none;" },
            ]}
          />
          <div className="content-vis:hidden contain-intrinsic-size:300" style={intrinsicBox}>
            hidden content
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicWidthDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-width" intro="The width axis of contain-intrinsic-size: placeholder width for skipped content.">
      <DemoSection label="contain-intrinsic-width:300px" note="The element is inline-block and hidden, so its visible width comes from the class.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="contain-intrinsic-width"
            rows={[
              { className: "contain-intrinsic-width:300px", guidance: "Use when skipped content should reserve a specific physical width.", css: "contain-intrinsic-width:300px;" },
              { className: "contain-intrinsic-width:none", guidance: "Use to clear an inherited placeholder width.", css: "contain-intrinsic-width:none;" },
            ]}
          />
          <div className="content-vis:hidden contain-intrinsic-width:300px" style={{ ...intrinsicBox, minHeight: 44 }}>
            hidden width
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicHeightDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-height" intro="The height axis of contain-intrinsic-size: placeholder height for skipped content.">
      <DemoSection label="contain-intrinsic-height:200px" note="The visible height is reserved by the class while the content itself is skipped.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="contain-intrinsic-height"
            rows={[
              { className: "contain-intrinsic-height:200px", guidance: "Use when skipped content should reserve a specific physical height.", css: "contain-intrinsic-height:200px;" },
              { className: "contain-intrinsic-height:none", guidance: "Use to clear an inherited placeholder height.", css: "contain-intrinsic-height:none;" },
            ]}
          />
          <div className="content-vis:hidden contain-intrinsic-height:200px" style={{ ...intrinsicBox, width: 180 }}>
            hidden height
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicBlockSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-block-size" intro="Logical block-axis placeholder size for skipped content. In horizontal writing modes, this is height.">
      <DemoSection label="contain-intrinsic-block-size:100px" note="The sample is horizontal writing mode, so block size appears as reserved height.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="contain-intrinsic-block-size"
            rows={[
              { className: "contain-intrinsic-block-size:100px", guidance: "Use for logical block-axis placeholders that should follow writing mode.", css: "contain-intrinsic-block-size:100px;" },
              { className: "contain-intrinsic-block-size:none", guidance: "Use to clear an inherited block-axis placeholder.", css: "contain-intrinsic-block-size:none;" },
            ]}
          />
          <div className="content-vis:hidden contain-intrinsic-block-size:100px" style={{ ...intrinsicBox, width: 180 }}>
            hidden block size
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicInlineSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-inline-size" intro="Logical inline-axis placeholder size for skipped content. In horizontal writing modes, this is width.">
      <DemoSection label="contain-intrinsic-inline-size:50px" note="The sample is inline-block, so the reserved inline size appears as width.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="contain-intrinsic-inline-size"
            rows={[
              { className: "contain-intrinsic-inline-size:50px", guidance: "Use for logical inline-axis placeholders that should follow writing mode.", css: "contain-intrinsic-inline-size:50px;" },
              { className: "contain-intrinsic-inline-size:none", guidance: "Use to clear an inherited inline-axis placeholder.", css: "contain-intrinsic-inline-size:none;" },
            ]}
          />
          <div className="content-vis:hidden contain-intrinsic-inline-size:50px" style={{ ...intrinsicBox, minHeight: 44 }}>
            hidden inline size
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
