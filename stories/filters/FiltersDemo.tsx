import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 160, height: 64, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#7c3aed,#ec4899)", fontFamily: "ui-monospace, monospace" } as const;

export function FiltersDemo() {
  return (
    <DemoCanvas title="Filters" intro="blur, brightness, contrast, grayscale, drop-shadow, and backdrop filters.">
      <DemoSection label="blur:2" note="Gaussian blur.">
        <div className="blur:2" style={swatch}>blur</div>
      </DemoSection>

      <DemoSection label="brightness:150" note="Brightens the element.">
        <div className="brightness:150" style={swatch}>bright</div>
      </DemoSection>

      <DemoSection label="grayscale:100" note="Removes color.">
        <div className="grayscale:100" style={swatch}>gray</div>
      </DemoSection>

      <DemoSection label="contrast:200" note="Increases contrast.">
        <div className="contrast:200" style={swatch}>contrast</div>
      </DemoSection>

      <DemoSection label="drop-shadow:2x" note="Shadow that follows the alpha shape.">
        <div className="drop-shadow:2x" style={swatch}>drop</div>
      </DemoSection>

      <DemoSection label="backdrop-filter:[blur(4px)]" note="Blurs whatever is behind the panel.">
        <div style={{ position: "relative", width: 220, height: 80, background: "repeating-linear-gradient(45deg,#7c3aed 0 12px,#ec4899 12px 24px)" }}>
          <div className="backdrop-filter:[blur(4px)]" style={{ position: "absolute", inset: 16, display: "grid", placeItems: "center", color: "#fff" }}>backdrop</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
