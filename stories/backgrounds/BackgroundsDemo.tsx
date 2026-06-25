import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 220, height: 64, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;

// A small dotted source image, used to show how repeat / position / size / origin
// reshape one tile. Transparent gaps let the box surface show through.
const dot = {
  backgroundImage: "radial-gradient(circle at center, #7c3aed 0 6px, transparent 6px)",
  backgroundSize: "28px 28px",
} as const;
// A single decorative tile (no repeat), used for position / size demos.
const photo = { backgroundImage: "linear-gradient(135deg,#7c3aed,#22d3ee,#facc15)" } as const;
const dark = { background: "#1e1b4b" } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating its representative values.

export function BackgroundColorDemo() {
  return (
    <DemoCanvas title="background-color" intro="Solid fill from the palette, plus per-color alpha. The full palette lives in the shared Colors section.">
      <DemoSection label="bg-color:blue-500" note="Any palette token works as a fill.">
        <div className="bg-color:blue-500" style={swatch}>
          blue-500
        </div>
      </DemoSection>

      <DemoSection label="bg-color:violet-500" note="A different hue from the same scale.">
        <div className="bg-color:violet-500" style={swatch}>
          violet-500
        </div>
      </DemoSection>

      <DemoSection label="bg-color:blue-500/50" note="A trailing /NN applies that percent alpha to the fill.">
        <div className="bg-color:blue-500/50" style={{ ...swatch, color: "#1e1b4b" }}>
          50% alpha
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundRepeatDemo() {
  return (
    <DemoCanvas title="background-repeat" intro="Controls how a single source image tiles across the box.">
      <DemoSection label="bg-repeat:repeat" note="Tiles on both axes (the default).">
        <div className="bg-repeat:repeat" style={{ ...swatch, ...dot, backgroundRepeat: undefined }}>
          repeat
        </div>
      </DemoSection>

      <DemoSection label="bg-repeat:repeat-x" note="Tiles along the horizontal axis only.">
        <div className="bg-repeat:repeat-x" style={{ ...swatch, ...dot, backgroundRepeat: undefined }}>
          repeat-x
        </div>
      </DemoSection>

      <DemoSection label="bg-repeat:repeat-y" note="Tiles along the vertical axis only.">
        <div className="bg-repeat:repeat-y" style={{ ...swatch, ...dot, backgroundRepeat: undefined }}>
          repeat-y
        </div>
      </DemoSection>

      <DemoSection label="bg-repeat:no-repeat" note="Paints the image once.">
        <div className="bg-repeat:no-repeat" style={{ ...swatch, ...dot, backgroundRepeat: undefined }}>
          no-repeat
        </div>
      </DemoSection>

      <DemoSection label="bg-repeat:space" note="Repeats whole tiles, distributing leftover space evenly between them.">
        <div className="bg-repeat:space" style={{ ...swatch, ...dot, backgroundRepeat: undefined }}>
          space
        </div>
      </DemoSection>

      <DemoSection label="bg-repeat:round" note="Repeats whole tiles, stretching each one so they fill the box exactly.">
        <div className="bg-repeat:round" style={{ ...swatch, ...dot, backgroundRepeat: undefined }}>
          round
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundPositionDemo() {
  const base = { ...swatch, ...photo, backgroundRepeat: undefined, backgroundSize: "96px auto" } as const;
  return (
    <DemoCanvas title="background-position" intro="Anchors a single (non-repeating) background image within the box.">
      <DemoSection label="bg-position:center bg-repeat:no-repeat" note="Centers the image on both axes.">
        <div className="bg-position:center bg-repeat:no-repeat" style={base}>
          center
        </div>
      </DemoSection>

      <DemoSection label="bg-position:top bg-repeat:no-repeat" note="Pins the image to the top edge.">
        <div className="bg-position:top bg-repeat:no-repeat" style={base}>
          top
        </div>
      </DemoSection>

      <DemoSection label="bg-position:bottom bg-repeat:no-repeat" note="Pins the image to the bottom edge.">
        <div className="bg-position:bottom bg-repeat:no-repeat" style={base}>
          bottom
        </div>
      </DemoSection>

      <DemoSection label="bg-position:top-left bg-repeat:no-repeat" note="Anchors the image to the top-left corner.">
        <div className="bg-position:top-left bg-repeat:no-repeat" style={base}>
          top-left
        </div>
      </DemoSection>

      <DemoSection label="bg-position:bottom-right bg-repeat:no-repeat" note="Anchors the image to the bottom-right corner.">
        <div className="bg-position:bottom-right bg-repeat:no-repeat" style={base}>
          bottom-right
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundSizeDemo() {
  const base = { ...swatch, ...dark, ...photo, backgroundRepeat: undefined } as const;
  return (
    <DemoCanvas title="background-size" intro="Scales the background image relative to the box.">
      <DemoSection label="bg-size:cover bg-repeat:no-repeat" note="Scales the image up until it fully covers the box, cropping any overflow.">
        <div className="bg-size:cover bg-repeat:no-repeat" style={base}>
          cover
        </div>
      </DemoSection>

      <DemoSection label="bg-size:contain bg-repeat:no-repeat" note="Scales the image to fit entirely inside the box, leaving any gaps.">
        <div className="bg-size:contain bg-repeat:no-repeat" style={base}>
          contain
        </div>
      </DemoSection>

      <DemoSection label="bg-size:auto bg-repeat:no-repeat" note="Keeps the image at its intrinsic size (here a 64px gradient tile).">
        <div className="bg-size:auto bg-repeat:no-repeat" style={{ ...base, ...dot }}>
          auto
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundClipDemo() {
  const fill = { ...photo, backgroundRepeat: "no-repeat" } as const;
  return (
    <DemoCanvas title="background-clip" intro="Limits how far the background paints toward the box edges.">
      <DemoSection label="bg-clip:border-box" note="Background fills out to the outer border edge (the default).">
        <div className="bg-clip:border-box" style={{ ...swatch, ...fill, width: 220, border: "8px dashed rgba(255,255,255,0.5)", borderRadius: 6 }}>
          border-box
        </div>
      </DemoSection>

      <DemoSection label="bg-clip:padding-box" note="Background stops at the inner edge of the border.">
        <div className="bg-clip:padding-box" style={{ ...swatch, ...fill, width: 220, border: "8px dashed rgba(255,255,255,0.5)", borderRadius: 6 }}>
          padding-box
        </div>
      </DemoSection>

      <DemoSection label="bg-clip:content-box" note="Background paints only behind the content, inside the padding.">
        <div className="bg-clip:content-box" style={{ ...swatch, ...fill, width: 220, padding: 14, border: "8px dashed rgba(255,255,255,0.5)", borderRadius: 6 }}>
          content-box
        </div>
      </DemoSection>

      <DemoSection label="bg-clip:text text-color:transparent" note="Clips the background to the text glyphs, painting the gradient through the letters.">
        <div className="bg-clip:text text-color:transparent bg-image:[linear-gradient(90deg,#7c3aed,#ec4899)]" style={{ fontSize: 40, fontWeight: 800 }}>
          clipped
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundOriginDemo() {
  // A non-repeating image sized to one corner makes the positioning area visible.
  // The same dashed border frames each box so the shift in origin reads clearly.
  const frame = { ...swatch, width: 220, padding: 16, border: "8px dashed rgba(255,255,255,0.45)", borderRadius: 6, backgroundClip: "border-box" } as const;
  const tile = { ...photo, backgroundRepeat: "no-repeat", backgroundSize: "64px 64px" } as const;
  return (
    <DemoCanvas title="background-origin" intro="Sets which box edge the background image is positioned from.">
      <DemoSection label="bg-origin:border-box" note="Image origin is the outer border edge.">
        <div className="bg-origin:border-box" style={{ ...frame, ...tile }}>
          border-box
        </div>
      </DemoSection>

      <DemoSection label="bg-origin:padding-box" note="Image origin is the inner border edge (the default).">
        <div className="bg-origin:padding-box" style={{ ...frame, ...tile }}>
          padding-box
        </div>
      </DemoSection>

      <DemoSection label="bg-origin:content-box" note="Image origin is the content edge, inset by the padding.">
        <div className="bg-origin:content-box" style={{ ...frame, ...tile }}>
          content-box
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundImageDemo() {
  return (
    <DemoCanvas title="background-image" intro="Sets the background image layer — an arbitrary CSS value such as a gradient.">
      <DemoSection label="bg-image:[linear-gradient(135deg,#7c3aed,#ec4899)]" note="A linear gradient supplied as the background image.">
        <div className="bg-image:[linear-gradient(135deg,#7c3aed,#ec4899)]" style={swatch}>
          linear-gradient
        </div>
      </DemoSection>

      <DemoSection label="bg-image:[radial-gradient(circle,#7c3aed,#22d3ee)]" note="A radial gradient in the same arbitrary-value slot.">
        <div className="bg-image:[radial-gradient(circle,#7c3aed,#22d3ee)]" style={swatch}>
          radial-gradient
        </div>
      </DemoSection>

      <DemoSection label="bg-image:none" note="Clears any image layer, leaving only the background color.">
        <div className="bg-image:none bg-color:violet-500" style={swatch}>
          none
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundAttachmentDemo() {
  return (
    <DemoCanvas title="background-attachment" intro="Controls whether the background scrolls with content, with the element, or stays fixed.">
      <DemoSection label="bg-attachment:local" note="Pins the background to the scrolled content, so it scrolls with the inner text. Scroll the box.">
        <div className="bg-attachment:local bg-repeat:no-repeat" style={{ ...swatch, ...photo, width: 260, height: 96, overflowY: "auto", backgroundSize: "260px auto" }}>
          <div style={{ height: 240, padding: 8 }}>scroll me — the gradient scrolls with the content</div>
        </div>
      </DemoSection>

      <DemoSection label="bg-attachment:scroll" note="Fixes the background to the element itself, so it stays put while content scrolls. Scroll the box.">
        <div className="bg-attachment:scroll bg-repeat:no-repeat" style={{ ...swatch, ...photo, width: 260, height: 96, overflowY: "auto", backgroundSize: "260px auto" }}>
          <div style={{ height: 240, padding: 8 }}>scroll me — the gradient stays fixed to the box</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
