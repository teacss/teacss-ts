import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 240, height: 72, borderRadius: 8, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;

export function BackgroundGradientsDemo() {
  return (
    <DemoCanvas title="Background Gradients" intro="linear, radial, and conic gradients composed from color-stop utilities.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" note="Left-to-right linear gradient.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" style={swatch}>linear</div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" note="Three-stop gradient with a via color.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>via</div>
      </DemoSection>

      <DemoSection label="bg-radial bg-from:violet-06 bg-to:indigo-09" note="Radial gradient from the center.">
        <div className="bg-radial bg-from:violet-06 bg-to:indigo-09" style={swatch}>radial</div>
      </DemoSection>

      <DemoSection label="bg-conic bg-from:violet-06 bg-to:pink-06" note="Conic gradient sweeping around the center.">
        <div className="bg-conic bg-from:violet-06 bg-to:pink-06" style={swatch}>conic</div>
      </DemoSection>
    </DemoCanvas>
  );
}
