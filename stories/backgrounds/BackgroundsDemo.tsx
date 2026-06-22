import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 220, height: 64, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;

export function BackgroundsDemo() {
  return (
    <DemoCanvas title="Backgrounds" intro="background color, image, size, repeat, and clip utilities.">
      <DemoSection label="bg-color:blue-06" note="Background color from the palette.">
        <div className="bg-color:blue-06" style={swatch}>bg-color:blue-06</div>
      </DemoSection>

      <DemoSection label="bg-image:[linear-gradient(135deg,#7c3aed,#ec4899)]" note="Arbitrary background image.">
        <div className="bg-image:[linear-gradient(135deg,#7c3aed,#ec4899)]" style={swatch}>image</div>
      </DemoSection>

      <DemoSection label="bg-size:cover bg-repeat:no-repeat" note="Sizing and repeat control.">
        <div className="bg-size:cover bg-repeat:no-repeat bg-image:[radial-gradient(circle,#7c3aed,#1e1b4b)]" style={swatch}>cover</div>
      </DemoSection>

      <DemoSection label="bg-clip:text text-color:transparent" note="Clips the background to the text glyphs.">
        <div
          className="bg-clip:text text-color:transparent bg-image:[linear-gradient(90deg,#7c3aed,#ec4899)]"
          style={{ fontSize: 40, fontWeight: 800 }}
        >
          clipped
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
