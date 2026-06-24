import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

// Every filter swatch shares the same colorful base so the effect of each value
// is easy to read across a ramp. A monospace label sits centered on the fill.
const swatch = { width: 160, height: 64, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#7c3aed,#ec4899)", fontFamily: "ui-monospace, monospace" } as const;

// Brightness/contrast/saturate/grayscale read best over a fill with a full range
// of hues and tones, so these use a multi-stop gradient rather than the flat one.
const tonal = { ...swatch, background: "linear-gradient(135deg,#1e1b4b 0%,#7c3aed 35%,#ec4899 65%,#fde047 100%)" } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating representative values as an intensity ramp.

export function BlurDemo() {
  return (
    <DemoCanvas title="blur" intro="Gaussian blur from the blur scale (none, 1x–6x). Larger steps soften the element more.">
      <DemoSection label="blur:none" note="No blur — the baseline.">
        <div className="blur:none" style={swatch}>
          none
        </div>
      </DemoSection>
      <DemoSection label="blur:1x" note="A faint softening.">
        <div className="blur:1x" style={swatch}>
          1x
        </div>
      </DemoSection>
      <DemoSection label="blur:3x" note="A moderate blur.">
        <div className="blur:3x" style={swatch}>
          3x
        </div>
      </DemoSection>
      <DemoSection label="blur:6x" note="The strongest step on the scale.">
        <div className="blur:6x" style={swatch}>
          6x
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BrightnessDemo() {
  return (
    <DemoCanvas title="brightness" intro="Scales luminance as a percentage. Below 100 darkens, above 100 brightens; 100 is unchanged.">
      <DemoSection label="brightness:50" note="Darkens the element to half brightness.">
        <div className="brightness:50" style={tonal}>
          50
        </div>
      </DemoSection>
      <DemoSection label="brightness:100" note="Unchanged — the baseline.">
        <div className="brightness:100" style={tonal}>
          100
        </div>
      </DemoSection>
      <DemoSection label="brightness:150" note="Brightens the element to 150%.">
        <div className="brightness:150" style={tonal}>
          150
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContrastDemo() {
  return (
    <DemoCanvas title="contrast" intro="Scales contrast as a percentage. Below 100 flattens tones toward gray, above 100 deepens them.">
      <DemoSection label="contrast:50" note="Flattens tones — lower contrast.">
        <div className="contrast:50" style={tonal}>
          50
        </div>
      </DemoSection>
      <DemoSection label="contrast:100" note="Unchanged — the baseline.">
        <div className="contrast:100" style={tonal}>
          100
        </div>
      </DemoSection>
      <DemoSection label="contrast:200" note="Doubles the contrast.">
        <div className="contrast:200" style={tonal}>
          200
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SaturateDemo() {
  return (
    <DemoCanvas title="saturate" intro="Scales color saturation as a percentage. 0 is fully gray, 100 is unchanged, above 100 over-saturates.">
      <DemoSection label="saturate:0" note="Fully desaturated — no color.">
        <div className="saturate:0" style={tonal}>
          0
        </div>
      </DemoSection>
      <DemoSection label="saturate:100" note="Unchanged — the baseline.">
        <div className="saturate:100" style={tonal}>
          100
        </div>
      </DemoSection>
      <DemoSection label="saturate:200" note="Doubles the color intensity.">
        <div className="saturate:200" style={tonal}>
          200
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GrayscaleDemo() {
  return (
    <DemoCanvas title="grayscale" intro="Desaturates toward gray as a percentage: 0 keeps full color, 100 removes it entirely.">
      <DemoSection label="grayscale:0" note="Full color — the baseline.">
        <div className="grayscale:0" style={tonal}>
          0
        </div>
      </DemoSection>
      <DemoSection label="grayscale:50" note="Half desaturated.">
        <div className="grayscale:50" style={tonal}>
          50
        </div>
      </DemoSection>
      <DemoSection label="grayscale:100" note="Removes all color.">
        <div className="grayscale:100" style={tonal}>
          100
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SepiaDemo() {
  return (
    <DemoCanvas title="sepia" intro="Applies a warm sepia tone as a percentage, from none (0) to a full vintage cast (100).">
      <DemoSection label="sepia:0" note="No tone — the baseline.">
        <div className="sepia:0" style={tonal}>
          0
        </div>
      </DemoSection>
      <DemoSection label="sepia:50" note="A partial warm tint.">
        <div className="sepia:50" style={tonal}>
          50
        </div>
      </DemoSection>
      <DemoSection label="sepia:100" note="A full warm sepia tone.">
        <div className="sepia:100" style={tonal}>
          100
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InvertDemo() {
  return (
    <DemoCanvas title="invert" intro="Inverts color channels as a percentage: 0 is the original, 100 is a full photographic negative.">
      <DemoSection label="invert:0" note="Original colors — the baseline.">
        <div className="invert:0" style={swatch}>
          0
        </div>
      </DemoSection>
      <DemoSection label="invert:50" note="Halfway inverted — washes toward mid-gray.">
        <div className="invert:50" style={swatch}>
          50
        </div>
      </DemoSection>
      <DemoSection label="invert:100" note="A full negative — every channel flipped.">
        <div className="invert:100" style={swatch}>
          100
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HueRotateDemo() {
  return (
    <DemoCanvas title="hue-rotate" intro="Rotates every hue around the color wheel by the given angle.">
      <DemoSection label="hue-rotate:45" note="A small shift around the wheel.">
        <div className="hue-rotate:45" style={swatch}>
          45
        </div>
      </DemoSection>
      <DemoSection label="hue-rotate:90" note="A quarter turn of the wheel.">
        <div className="hue-rotate:90" style={swatch}>
          90
        </div>
      </DemoSection>
      <DemoSection label="hue-rotate:180" note="Opposite hues — a half turn.">
        <div className="hue-rotate:180" style={swatch}>
          180
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FilterDemo() {
  return (
    <DemoCanvas title="filter" intro="Each sub-filter writes its own var into a composed filter, so several stack on one element.">
      <DemoSection label="brightness:150 contrast:200 saturate:150" note="Filters compose — three at once.">
        <div className="brightness:150 contrast:200 saturate:150" style={tonal}>
          stacked
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DropShadowDemo() {
  return (
    <DemoCanvas title="drop-shadow" intro="Shadow that follows the rendered alpha shape (a filter, not box-shadow), from the drop-shadow scale.">
      <DemoSection label="drop-shadow:1x" note="A subtle shape-aware shadow.">
        <div className="drop-shadow:1x" style={swatch}>
          1x
        </div>
      </DemoSection>
      <DemoSection label="drop-shadow:3x" note="A deeper lift off the page.">
        <div className="drop-shadow:3x" style={swatch}>
          3x
        </div>
      </DemoSection>
      <DemoSection label="drop-shadow:5x" note="The strongest step — shadow hugs the alpha shape, not the box.">
        <div className="drop-shadow:5x" style={{ ...swatch, clipPath: "polygon(50% 0,100% 100%,0 100%)" }}>
          5x
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropFilterDemo() {
  return (
    <DemoCanvas title="backdrop-filter" intro="backdrop-filter applies to whatever sits behind the element.">
      <DemoSection label="backdrop-filter:[blur(4px)]" note="Blurs whatever is behind the panel.">
        <div style={{ position: "relative", width: 220, height: 80, background: "repeating-linear-gradient(45deg,#7c3aed 0 12px,#ec4899 12px 24px)" }}>
          <div className="backdrop-filter:[blur(4px)]" style={{ position: "absolute", inset: 16, display: "grid", placeItems: "center", color: "#fff" }}>
            backdrop
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

// Each backdrop-* utility is one sub-filter of backdrop-filter — it acts on
// whatever sits behind the panel. The patterned background gives it something
// to act on; the panel floats over it via position:absolute.
const backdropStage = { position: "relative", width: 220, height: 80, background: "repeating-linear-gradient(45deg,#7c3aed 0 12px,#ec4899 12px 24px)" } as const;
const backdropPanel = { position: "absolute", inset: 16, display: "grid", placeItems: "center", color: "#fff" } as const;

export function BackdropBlurDemo() {
  return (
    <DemoCanvas title="backdrop-blur" intro="Blurs the content behind the panel.">
      <DemoSection label="backdrop-blur:2x" note="Gaussian-blurs whatever sits behind the panel.">
        <div style={backdropStage}>
          <div className="backdrop-blur:2x" style={backdropPanel}>
            blur
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropBrightnessDemo() {
  return (
    <DemoCanvas title="backdrop-brightness" intro="Scales the brightness of the content behind the panel.">
      <DemoSection label="backdrop-brightness:50" note="Darkens the backdrop to 50% brightness.">
        <div style={backdropStage}>
          <div className="backdrop-brightness:50" style={backdropPanel}>
            bright
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropContrastDemo() {
  return (
    <DemoCanvas title="backdrop-contrast" intro="Scales the contrast of the content behind the panel.">
      <DemoSection label="backdrop-contrast:50" note="Lowers the backdrop's contrast to 50%.">
        <div style={backdropStage}>
          <div className="backdrop-contrast:50" style={backdropPanel}>
            contrast
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropGrayscaleDemo() {
  return (
    <DemoCanvas title="backdrop-grayscale" intro="Desaturates the content behind the panel toward gray.">
      <DemoSection label="backdrop-grayscale:100" note="Removes all color from the backdrop.">
        <div style={backdropStage}>
          <div className="backdrop-grayscale:100" style={backdropPanel}>
            gray
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropHueRotateDemo() {
  return (
    <DemoCanvas title="backdrop-hue-rotate" intro="Rotates the hues of the content behind the panel.">
      <DemoSection label="backdrop-hue-rotate:90" note="Rotates the backdrop's hues by 90 degrees.">
        <div style={backdropStage}>
          <div className="backdrop-hue-rotate:90" style={backdropPanel}>
            hue
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropInvertDemo() {
  return (
    <DemoCanvas title="backdrop-invert" intro="Inverts the color channels of the content behind the panel.">
      <DemoSection label="backdrop-invert:100" note="Inverts every channel of the backdrop.">
        <div style={backdropStage}>
          <div className="backdrop-invert:100" style={backdropPanel}>
            invert
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropOpacityDemo() {
  return (
    <DemoCanvas title="backdrop-opacity" intro="Fades the strength of the backdrop filter.">
      <DemoSection label="backdrop-blur:2x backdrop-opacity:50" note="Applies the backdrop blur at 50% strength.">
        <div style={backdropStage}>
          <div className="backdrop-blur:2x backdrop-opacity:50" style={backdropPanel}>
            opacity
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropSaturateDemo() {
  return (
    <DemoCanvas title="backdrop-saturate" intro="Scales the color saturation of the content behind the panel.">
      <DemoSection label="backdrop-saturate:50" note="Halves the backdrop's color saturation.">
        <div style={backdropStage}>
          <div className="backdrop-saturate:50" style={backdropPanel}>
            saturate
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackdropSepiaDemo() {
  return (
    <DemoCanvas title="backdrop-sepia" intro="Applies a warm sepia tone to the content behind the panel.">
      <DemoSection label="backdrop-sepia:100" note="Gives the backdrop a warm sepia tone.">
        <div style={backdropStage}>
          <div className="backdrop-sepia:100" style={backdropPanel}>
            sepia
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
