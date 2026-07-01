import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, RuleGuidanceSection } from "../_shared/RuleTokenGallery";

type BackdropDemoRow = RuleGuidanceRow & {
  sampleClassName?: string;
  sampleLabel?: ReactNode;
};

// Every filter swatch shares the same colorful base so the effect of each value
// is easy to read across a ramp. A monospace label sits centered on the fill.
const swatch = { width: 160, height: 64, display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(135deg,#7c3aed,#ec4899)", fontFamily: "ui-monospace, monospace" } as const;

// Brightness/contrast/saturate/grayscale read best over a fill with a full range
// of hues and tones, so these use a multi-stop gradient rather than the flat one.
const tonal = { ...swatch, background: "linear-gradient(135deg,#1e1b4b 0%,#7c3aed 35%,#ec4899 65%,#fde047 100%)" } as const;

// Per-property demos: each renders above its property's reference list,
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

// Each backdrop-* utility is one sub-filter of backdrop-filter. The patterned
// stage gives the transparent panel real content behind it, so the effect reads.
const backdropStage: CSSProperties = {
  position: "relative",
  width: 220,
  height: 92,
  overflow: "hidden",
  background: "repeating-linear-gradient(45deg,#7c3aed 0 12px,#ec4899 12px 24px,#fde047 24px 36px)",
};
const backdropPanel: CSSProperties = {
  position: "absolute",
  inset: 14,
  display: "grid",
  placeItems: "center",
  color: "#fff",
  background: "rgb(255 255 255 / 18%)",
  border: "1px solid rgb(255 255 255 / 48%)",
  fontFamily: "ui-monospace, monospace",
  fontWeight: 600,
};

function BackdropSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div style={backdropStage}>
      <div className={className} style={backdropPanel}>
        {children}
      </div>
    </div>
  );
}

function BackdropSamples({ rows }: { rows: readonly BackdropDemoRow[] }) {
  return (
    <div style={demoSampleGrid}>
      {rows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <BackdropSample className={row.sampleClassName ?? row.className}>{row.sampleLabel ?? row.className.slice(row.className.indexOf(":") + 1)}</BackdropSample>
        </LabeledSample>
      ))}
    </div>
  );
}

function BackdropGuidedDemo({ title, intro, note, rows }: { title: string; intro: ReactNode; note: ReactNode; rows: readonly BackdropDemoRow[] }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={`${title}:`} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`filters-${title}`}>
        <BackdropSamples rows={rows} />
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function BackdropBlurDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-blur:none", guidance: "The baseline: the content behind the panel stays sharp.", sampleLabel: "none" },
    { className: "backdrop-blur:2x", guidance: "A readable frosted-panel blur that softens the background without hiding it.", sampleLabel: "2x" },
    { className: "backdrop-blur:4x", guidance: "A stronger blur for glassy overlays where the backdrop should become secondary.", sampleLabel: "4x" },
  ];
  return <BackdropGuidedDemo title="backdrop-blur" intro="Blurs the content behind the panel, not the panel's own text." note="Use backdrop-blur when the overlay should stay readable while the page behind it softens." rows={rows} />;
}

export function BackdropBrightnessDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-brightness:50", guidance: "Darkens the backdrop to half brightness under the panel.", sampleLabel: "50" },
    { className: "backdrop-brightness:100", guidance: "The baseline: the backdrop keeps its original brightness.", sampleLabel: "100" },
    { className: "backdrop-brightness:150", guidance: "Brightens the backdrop, useful when the panel needs a lighter glass effect.", sampleLabel: "150" },
  ];
  return <BackdropGuidedDemo title="backdrop-brightness" intro="Scales the brightness of the content behind the panel." note="Brightness below 100 darkens the backdrop; values above 100 brighten it." rows={rows} />;
}

export function BackdropContrastDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-contrast:50", guidance: "Flattens the backdrop so busy content competes less with the panel.", sampleLabel: "50" },
    { className: "backdrop-contrast:100", guidance: "The baseline: no extra contrast change.", sampleLabel: "100" },
    { className: "backdrop-contrast:200", guidance: "Pushes the backdrop to high contrast for a more graphic glass effect.", sampleLabel: "200" },
  ];
  return <BackdropGuidedDemo title="backdrop-contrast" intro="Scales the contrast of the content behind the panel." note="Use contrast carefully: high contrast can make the backdrop noisier behind text." rows={rows} />;
}

export function BackdropGrayscaleDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-grayscale:0", guidance: "The baseline: the backdrop keeps full color.", sampleLabel: "0" },
    { className: "backdrop-grayscale:50", guidance: "Partially removes color, calming the backdrop without making it fully gray.", sampleLabel: "50" },
    { className: "backdrop-grayscale:100", guidance: "Removes all backdrop color under the panel.", sampleLabel: "100" },
  ];
  return <BackdropGuidedDemo title="backdrop-grayscale" intro="Desaturates the content behind the panel toward gray." note="Grayscale is useful when a panel should quiet colorful content behind it." rows={rows} />;
}

export function BackdropHueRotateDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-hue-rotate:45", guidance: "A small color-wheel shift applied only to content behind the panel.", sampleLabel: "45" },
    { className: "backdrop-hue-rotate:90", guidance: "A quarter-turn hue shift; useful for showing that backdrop filters can recolor, not just blur.", sampleLabel: "90" },
    { className: "backdrop-hue-rotate:180", guidance: "A half-turn shift that pushes colors toward their opposites.", sampleLabel: "180" },
  ];
  return <BackdropGuidedDemo title="backdrop-hue-rotate" intro="Rotates the hues of the content behind the panel." note="Hue rotation affects the backdrop through the overlay; it does not recolor the panel text itself." rows={rows} />;
}

export function BackdropInvertDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-invert:0", guidance: "The baseline: backdrop colors are unchanged.", sampleLabel: "0" },
    { className: "backdrop-invert:50", guidance: "A partial inversion that washes colors toward the middle.", sampleLabel: "50" },
    { className: "backdrop-invert:100", guidance: "A full color-channel inversion of the backdrop.", sampleLabel: "100" },
  ];
  return <BackdropGuidedDemo title="backdrop-invert" intro="Inverts the color channels of the content behind the panel." note="Invert is a strong visual treatment; use it when the overlay intentionally changes the scene behind it." rows={rows} />;
}

export function BackdropOpacityDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-opacity:25", sampleClassName: "backdrop-blur:4x backdrop-opacity:25", guidance: "Runs the backdrop blur at a faint 25% strength.", sampleLabel: "25" },
    { className: "backdrop-opacity:50", sampleClassName: "backdrop-blur:4x backdrop-opacity:50", guidance: "A balanced half-strength blur for subtle glass panels.", sampleLabel: "50" },
    { className: "backdrop-opacity:100", sampleClassName: "backdrop-blur:4x backdrop-opacity:100", guidance: "The full backdrop-filter strength.", sampleLabel: "100" },
  ];
  return <BackdropGuidedDemo title="backdrop-opacity" intro="Fades the strength of the backdrop filter functions." note="Backdrop opacity needs another backdrop filter to make the difference visible; these samples pair it with backdrop-blur:4x." rows={rows} />;
}

export function BackdropSaturateDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-saturate:50", guidance: "Softens the backdrop by cutting color intensity in half.", sampleLabel: "50" },
    { className: "backdrop-saturate:100", guidance: "The baseline: original backdrop saturation.", sampleLabel: "100" },
    { className: "backdrop-saturate:200", guidance: "Doubles the backdrop's color intensity under the panel.", sampleLabel: "200" },
  ];
  return <BackdropGuidedDemo title="backdrop-saturate" intro="Scales the color saturation of the content behind the panel." note="Saturation below 100 quiets color; values above 100 make the backdrop more vivid." rows={rows} />;
}

export function BackdropSepiaDemo() {
  const rows: BackdropDemoRow[] = [
    { className: "backdrop-sepia:0", guidance: "The baseline: no warm sepia cast.", sampleLabel: "0" },
    { className: "backdrop-sepia:50", guidance: "Adds a partial warm tone to the backdrop.", sampleLabel: "50" },
    { className: "backdrop-sepia:100", guidance: "Applies the full sepia effect to the content behind the panel.", sampleLabel: "100" },
  ];
  return <BackdropGuidedDemo title="backdrop-sepia" intro="Applies a warm sepia tone to the content behind the panel." note="Sepia can make backdrop content feel aged or muted without changing the foreground panel." rows={rows} />;
}
