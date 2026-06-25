import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 120, height: 56, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const chip = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;
const swatch = { width: 220, height: 64, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;

// Per-property demos: each renders above its property's reference table.

export function OpacityDemo() {
  return (
    <DemoCanvas title="opacity" intro="Opacity as a percentage, from fully transparent (0) to opaque (100). A checkered backdrop shows the see-through.">
      <DemoSection label="opacity:25" note="25% opacity — mostly transparent.">
        <div className="opacity:25" style={box}>
          opacity:25
        </div>
      </DemoSection>

      <DemoSection label="opacity:50" note="50% opacity.">
        <div className="opacity:50" style={box}>
          opacity:50
        </div>
      </DemoSection>

      <DemoSection label="opacity:75" note="75% opacity — mostly solid.">
        <div className="opacity:75" style={box}>
          opacity:75
        </div>
      </DemoSection>

      <DemoSection label="opacity:50 bg-color:jade-500" note="Opacity combined with a palette background.">
        <div className="opacity:50 bg-color:jade-500" style={{ ...box, background: undefined }}>
          combo
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MixBlendModeDemo() {
  return (
    <DemoCanvas title="mix-blend-mode" intro="Blends an element with whatever sits behind it.">
      <DemoSection label="mix-blend:multiply" note="Multiplies overlapping layers with the backdrop.">
        <div style={{ position: "relative", width: 160, height: 80 }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
          <div className="mix-blend:multiply" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee" }}>
            multiply
          </div>
        </div>
      </DemoSection>

      <DemoSection label="mix-blend:screen" note="Screen blend lightens overlapping layers.">
        <div style={{ position: "relative", width: 160, height: 80, background: "#18181b" }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
          <div className="mix-blend:screen" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee" }}>
            screen
          </div>
        </div>
      </DemoSection>

      <DemoSection label="mix-blend:overlay" note="Overlay blend mixes multiply and screen by luminance.">
        <div style={{ position: "relative", width: 160, height: 80 }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#facc15" }} />
          <div className="mix-blend:overlay" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#7c3aed" }}>
            overlay
          </div>
        </div>
      </DemoSection>

      <DemoSection label="mix-blend:difference" note="Difference subtracts colors — overlaps invert toward their complements.">
        <div style={{ position: "relative", width: 160, height: 80 }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
          <div className="mix-blend:difference" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee" }}>
            difference
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function IsolationDemo() {
  return (
    <DemoCanvas title="isolation" intro="Creates a new stacking context so blend modes and z-index stay scoped. It has no standalone visual effect — it only changes how descendants composite.">
      <DemoSection label="isolation:isolate" note="Creates a new stacking context so blend/z-index stay scoped.">
        <div className="isolation:isolate relative" style={{ ...frame, height: 48 }}>
          <span className="absolute top:2 left:2" style={chip}>
            isolated
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundBlendModeDemo() {
  return (
    <DemoCanvas title="background-blend-mode" intro="Blends background layers (image over color) with each other on a single element.">
      <DemoSection label="bg-blend:multiply" note="Multiply darkens where the image and color overlap.">
        <div className="bg-blend:multiply bg-color:jade-500 bg-image:[linear-gradient(135deg,#7c3aed,#facc15)]" style={swatch}>
          multiply
        </div>
      </DemoSection>

      <DemoSection label="bg-blend:screen" note="Screen lightens where the layers overlap.">
        <div className="bg-blend:screen bg-color:blue-500 bg-image:[linear-gradient(135deg,#ec4899,#facc15)]" style={swatch}>
          screen
        </div>
      </DemoSection>

      <DemoSection label="bg-blend:overlay" note="Overlay mixes multiply and screen by the color layer's luminance.">
        <div className="bg-blend:overlay bg-color:blue-500 bg-image:[linear-gradient(135deg,#ec4899,#facc15)]" style={swatch}>
          overlay
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
