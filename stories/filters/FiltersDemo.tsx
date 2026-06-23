import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 160, height: 64, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#7c3aed,#ec4899)", fontFamily: "ui-monospace, monospace" } as const;

// Per-property demos: each renders above its property's reference table.

export function BlurDemo() {
  return (
    <DemoCanvas title="blur" intro="Gaussian blur from the blur scale (1x–6x).">
      <DemoSection label="blur:2x" note="Gaussian blur from the blur scale (1x–6x).">
        <div className="blur:2x" style={swatch}>blur</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BrightnessDemo() {
  return (
    <DemoCanvas title="brightness" intro="Scales the element's brightness as a percentage.">
      <DemoSection label="brightness:150" note="Brightens the element to 150%.">
        <div className="brightness:150" style={swatch}>bright</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContrastDemo() {
  return (
    <DemoCanvas title="contrast" intro="Scales the element's contrast as a percentage.">
      <DemoSection label="contrast:200" note="Doubles the contrast.">
        <div className="contrast:200" style={swatch}>contrast</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SaturateDemo() {
  return (
    <DemoCanvas title="saturate" intro="Scales color saturation as a percentage.">
      <DemoSection label="saturate:200" note="Boosts color saturation.">
        <div className="saturate:200" style={swatch}>saturate</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GrayscaleDemo() {
  return (
    <DemoCanvas title="grayscale" intro="Desaturates the element toward gray.">
      <DemoSection label="grayscale:100" note="Removes all color.">
        <div className="grayscale:100" style={swatch}>gray</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SepiaDemo() {
  return (
    <DemoCanvas title="sepia" intro="Applies a warm sepia tone.">
      <DemoSection label="sepia:100" note="Warm sepia tone.">
        <div className="sepia:100" style={swatch}>sepia</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InvertDemo() {
  return (
    <DemoCanvas title="invert" intro="Inverts every color channel.">
      <DemoSection label="invert:100" note="Inverts every channel.">
        <div className="invert:100" style={swatch}>invert</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HueRotateDemo() {
  return (
    <DemoCanvas title="hue-rotate" intro="Rotates hues around the color wheel by the given angle.">
      <DemoSection label="hue-rotate:90" note="Rotates hues by 90 degrees.">
        <div className="hue-rotate:90" style={swatch}>hue</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FilterDemo() {
  return (
    <DemoCanvas title="filter" intro="Each sub-filter writes its own var into a composed filter, so several stack on one element.">
      <DemoSection label="brightness:150 contrast:200 saturate:150" note="Filters compose — three at once.">
        <div className="brightness:150 contrast:200 saturate:150" style={swatch}>stacked</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DropShadowDemo() {
  return (
    <DemoCanvas title="drop-shadow" intro="Shadow that follows the rendered alpha shape (a filter, not box-shadow).">
      <DemoSection label="drop-shadow:2x" note="Shadow that follows the rendered alpha shape (filter, not box-shadow).">
        <div className="drop-shadow:2x" style={swatch}>drop</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropFilterDemo() {
  return (
    <DemoCanvas title="backdrop-filter" intro="backdrop-filter applies to whatever sits behind the element.">
      <DemoSection label="backdrop-filter:[blur(4px)]" note="Blurs whatever is behind the panel.">
        <div style={{ position: "relative", width: 220, height: 80, background: "repeating-linear-gradient(45deg,#7c3aed 0 12px,#ec4899 12px 24px)" }}>
          <div className="backdrop-filter:[blur(4px)]" style={{ position: "absolute", inset: 16, display: "grid", placeItems: "center", color: "#fff" }}>backdrop</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
