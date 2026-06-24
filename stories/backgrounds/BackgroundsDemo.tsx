import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 220, height: 64, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;
const tile = { backgroundImage: "linear-gradient(45deg,#7c3aed 25%,transparent 25%,transparent 75%,#7c3aed 75%),linear-gradient(45deg,#7c3aed 25%,transparent 25%,transparent 75%,#7c3aed 75%)", backgroundSize: "24px 24px", backgroundPosition: "0 0,12px 12px" } as const;
const photo = { backgroundImage: "linear-gradient(135deg,#7c3aed,#22d3ee,#facc15)" } as const;

// Per-property demos: each renders above its property's reference table.

export function BackgroundColorDemo() {
  return (
    <DemoCanvas title="background-color" intro="Background color and per-color alpha from the palette.">
      <DemoSection label="bg-color:blue-06" note="Background color from the palette.">
        <div className="bg-color:blue-06" style={swatch}>
          bg-color:blue-06
        </div>
      </DemoSection>

      <DemoSection label="bg-color:violet-06" note="Any palette token works as a fill.">
        <div className="bg-color:violet-06" style={swatch}>
          bg-color:violet-06
        </div>
      </DemoSection>

      <DemoSection label="bg-color:blue-06/50" note="Palette color at 50% alpha.">
        <div className="bg-color:blue-06/50" style={{ ...swatch, color: "#1e1b4b" }}>
          50% alpha
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundRepeatDemo() {
  return (
    <DemoCanvas title="background-repeat" intro="Controls how the image tiles across the box.">
      <DemoSection label="bg-repeat:repeat-x" note="Tiles the image along one axis only.">
        <div className="bg-repeat:repeat-x" style={{ ...swatch, ...tile, backgroundRepeat: undefined, color: "#fff" }}>
          repeat-x
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundPositionDemo() {
  return (
    <DemoCanvas title="background-position" intro="Anchors the background image within the box.">
      <DemoSection label="bg-position:top-left bg-repeat:no-repeat" note="Anchors a single image to a corner.">
        <div className="bg-position:top-left bg-repeat:no-repeat" style={{ ...swatch, ...photo, backgroundRepeat: undefined, backgroundSize: "120px auto" }}>
          top-left
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundSizeDemo() {
  return (
    <DemoCanvas title="background-size" intro="Scales the background image relative to the box.">
      <DemoSection label="bg-size:cover bg-repeat:no-repeat" note="Scales the image to fill the box.">
        <div className="bg-size:cover bg-repeat:no-repeat" style={{ ...swatch, ...photo, backgroundRepeat: undefined }}>
          cover
        </div>
      </DemoSection>

      <DemoSection label="bg-size:contain bg-repeat:no-repeat" note="Scales the image to fit inside the box.">
        <div className="bg-size:contain bg-repeat:no-repeat" style={{ ...swatch, background: "#1e1b4b", ...photo, backgroundRepeat: undefined }}>
          contain
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundClipDemo() {
  return (
    <DemoCanvas title="background-clip" intro="Clips the painting area of the background.">
      <DemoSection label="bg-clip:text text-color:transparent" note="Clips the background to the text glyphs.">
        <div className="bg-clip:text text-color:transparent bg-image:[linear-gradient(90deg,#7c3aed,#ec4899)]" style={{ fontSize: 40, fontWeight: 800 }}>
          clipped
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundOriginDemo() {
  return (
    <DemoCanvas title="background-origin" intro="Sets the positioning area of the background.">
      <DemoSection label="bg-origin:content-box" note="Positions the background relative to the content box.">
        <div className="bg-origin:content-box bg-color:emerald-06 bg-repeat:no-repeat" style={{ ...swatch, padding: 16, backgroundClip: "content-box" }}>
          content-box
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundImageDemo() {
  return (
    <DemoCanvas title="background-image" intro="Sets the background image layer — here an arbitrary CSS gradient value.">
      <DemoSection label="bg-image:[linear-gradient(135deg,#7c3aed,#ec4899)]" note="An arbitrary linear-gradient supplied as the background image.">
        <div className="bg-image:[linear-gradient(135deg,#7c3aed,#ec4899)]" style={swatch}>
          bg-image
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundAttachmentDemo() {
  return (
    <DemoCanvas title="background-attachment" intro="Controls whether the background scrolls with the element or stays fixed to the viewport.">
      <DemoSection label="bg-attachment:local" note="local pins the background to the scrolled content, so it scrolls with the inner text. Scroll the box.">
        <div className="bg-attachment:local bg-repeat:no-repeat" style={{ ...swatch, ...photo, width: 260, height: 96, overflowY: "auto", backgroundSize: "260px auto" }}>
          <div style={{ height: 240, padding: 8 }}>scroll me — the gradient scrolls with the content</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BackgroundBlendModeDemo() {
  return (
    <DemoCanvas title="background-blend-mode" intro="Blends background layers with the background color.">
      <DemoSection label="bg-blend:multiply" note="Blends the background image with the background color.">
        <div className="bg-blend:multiply bg-color:emerald-06 bg-image:[linear-gradient(135deg,#7c3aed,#facc15)]" style={swatch}>
          multiply
        </div>
      </DemoSection>

      <DemoSection label="bg-blend:overlay" note="Overlay blend between image layers and color.">
        <div className="bg-blend:overlay bg-color:blue-06 bg-image:[linear-gradient(135deg,#ec4899,#facc15)]" style={swatch}>
          overlay
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
