import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 12 } as const;

// A 2x2 checker upscaled, so image-rendering is visibly different.
const tinyChecker =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2' height='2'%3E%3Crect width='1' height='1' fill='%237c3aed'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%237c3aed'/%3E%3C/svg%3E\")";

export function OptimizationDemo() {
  return (
    <DemoCanvas title="Optimization" intro="will-change, contain, text-rendering, and image-rendering. Most are rendering/perf hints with no visible change; image-rendering is the visible one.">
      <DemoSection label="image-rendering:pixelated" note="Upscaled image keeps hard pixel edges instead of smoothing.">
        <div
          className="image-rendering:pixelated"
          style={{ width: 96, height: 96, backgroundImage: tinyChecker, backgroundSize: "100% 100%", borderRadius: 6 }}
        />
      </DemoSection>

      <DemoSection label="will-change:transform" note="Hints the browser to promote the element to its own layer (no visible change).">
        <div className="will-change:transform" style={{ ...frame, display: "inline-block" }}>promoted</div>
      </DemoSection>

      <DemoSection label="contain:content" note="Isolates layout/paint of the subtree (no visible change).">
        <div className="contain:content" style={frame}>contained subtree</div>
      </DemoSection>

      <DemoSection label="text-rendering:optimizeLegibility" note="Prefers legibility (ligatures/kerning) over speed.">
        <p className="text-rendering:optimizeLegibility" style={{ ...frame, margin: 0 }}>Affluent typography — fi fl</p>
      </DemoSection>
    </DemoCanvas>
  );
}
