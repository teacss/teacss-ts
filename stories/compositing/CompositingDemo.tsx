import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleGuidanceTable, ruleFrame, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

type CompositingRow = {
  className: string;
  guidance: ReactNode;
};

const box: CSSProperties = { width: 120, height: 56, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" };
const chip: CSSProperties = { background: "#7c3aed", color: "#fff", padding: "6px 10px" };
const frame: CSSProperties = { ...ruleFrame, padding: 8 };
const swatch: CSSProperties = { width: 220, height: 64, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" };
const sampleGrid: CSSProperties = { ...rulePreviewRow, gap: 12 };

function CompositingGuidedDemo({ title, intro, label, note, rows, children }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly CompositingRow[]; children: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <DemoSection label={label} note={note}>
        <div style={ruleStack}>
          <RuleGuidanceTable rows={rows} anchorPrefix={`compositing-${title}`} />
          <div style={sampleGrid}>{children}</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OpacityDemo() {
  const rows: CompositingRow[] = [
    { className: "opacity:25", guidance: "Use for quiet overlays, disabled previews, or content that should sit far behind the main focus." },
    { className: "opacity:50", guidance: "Use for medium transparency when both foreground and backdrop should remain readable." },
    { className: "opacity:75", guidance: "Use when an element should remain mostly solid while still revealing the backdrop." },
  ];
  return (
    <CompositingGuidedDemo title="opacity" intro="Opacity controls how transparent the whole element is, including its descendants." label="opacity:" note="Use opacity for whole-element transparency; use color alpha utilities when only a color should become translucent." rows={rows}>
      <div className="opacity:25" style={{ ...box, opacity: 0.25 }}>
        opacity:25
      </div>
      <div className="opacity:50" style={{ ...box, opacity: 0.5 }}>
        opacity:50
      </div>
      <div className="opacity:75" style={{ ...box, opacity: 0.75 }}>
        opacity:75
      </div>
      <div className="opacity:50 bg-color:jade-500" style={{ ...box, opacity: 0.5, background: "#10b981" }}>
        combo
      </div>
    </CompositingGuidedDemo>
  );
}

export function MixBlendModeDemo() {
  const rows: CompositingRow[] = [
    { className: "mix-blend:multiply", guidance: "Use when overlapping colors should darken by multiplying with the backdrop." },
    { className: "mix-blend:screen", guidance: "Use when overlapping colors should lighten against a dark or image backdrop." },
    { className: "mix-blend:overlay", guidance: "Use for stronger color interaction that mixes multiply and screen by backdrop luminance." },
    { className: "mix-blend:difference", guidance: "Use for high-contrast inversion effects where overlap should visibly react to the backdrop." },
  ];
  return (
    <CompositingGuidedDemo title="mix-blend-mode" intro="Mix blend mode blends an element with whatever is behind it." label="mix-blend:" note="Use blend modes for deliberate visual compositing, and keep readability checks in mind." rows={rows}>
      <div style={{ position: "relative", width: 160, height: 80 }}>
        <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
        <div className="mix-blend:multiply" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee", mixBlendMode: "multiply" }}>
          multiply
        </div>
      </div>
      <div style={{ position: "relative", width: 160, height: 80, background: "#18181b" }}>
        <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
        <div className="mix-blend:screen" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee", mixBlendMode: "screen" }}>
          screen
        </div>
      </div>
      <div style={{ position: "relative", width: 160, height: 80 }}>
        <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#facc15" }} />
        <div className="mix-blend:overlay" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#7c3aed", mixBlendMode: "overlay" }}>
          overlay
        </div>
      </div>
      <div style={{ position: "relative", width: 160, height: 80 }}>
        <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
        <div className="mix-blend:difference" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee", mixBlendMode: "difference" }}>
          difference
        </div>
      </div>
    </CompositingGuidedDemo>
  );
}

export function IsolationDemo() {
  const rows: CompositingRow[] = [
    { className: "isolation:auto", guidance: "Use the normal stacking and compositing behavior." },
    { className: "isolation:isolate", guidance: "Use to create a new stacking context so descendant blend modes and z-index stay scoped." },
  ];
  return (
    <CompositingGuidedDemo title="isolation" intro="Isolation controls whether an element creates a new stacking context for compositing." label="isolation:" note="It has no standalone visual effect; it matters when descendants blend, overlap, or stack." rows={rows}>
      <div className="isolation:isolate relative" style={{ ...frame, height: 48, position: "relative", isolation: "isolate" }}>
        <span className="absolute top:2x left:2x" style={{ ...chip, position: "absolute", top: 8, left: 8 }}>
          isolated
        </span>
      </div>
    </CompositingGuidedDemo>
  );
}

export function BackgroundBlendModeDemo() {
  const rows: CompositingRow[] = [
    { className: "bg-blend:multiply", guidance: "Use when background image and color layers should darken together." },
    { className: "bg-blend:screen", guidance: "Use when background layers should lighten each other." },
    { className: "bg-blend:overlay", guidance: "Use for a stronger background blend that reacts to the base color's luminance." },
  ];
  return (
    <CompositingGuidedDemo title="background-blend-mode" intro="Background blend mode blends an element's own background layers with each other." label="bg-blend:" note="Use this when the blend should happen within one element rather than between an element and its backdrop." rows={rows}>
      <div className="bg-blend:multiply bg-color:jade-500 bg-image:[linear-gradient(135deg,#7c3aed,#facc15)]" style={{ ...swatch, backgroundColor: "#10b981", backgroundImage: "linear-gradient(135deg,#7c3aed,#facc15)", backgroundBlendMode: "multiply" }}>
        multiply
      </div>
      <div className="bg-blend:screen bg-color:blue-500 bg-image:[linear-gradient(135deg,#ec4899,#facc15)]" style={{ ...swatch, backgroundColor: "#3b82f6", backgroundImage: "linear-gradient(135deg,#ec4899,#facc15)", backgroundBlendMode: "screen" }}>
        screen
      </div>
      <div className="bg-blend:overlay bg-color:blue-500 bg-image:[linear-gradient(135deg,#ec4899,#facc15)]" style={{ ...swatch, backgroundColor: "#3b82f6", backgroundImage: "linear-gradient(135deg,#ec4899,#facc15)", backgroundBlendMode: "overlay" }}>
        overlay
      </div>
    </CompositingGuidedDemo>
  );
}
