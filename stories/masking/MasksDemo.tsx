import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const filled = { width: 140, height: 140, background: "linear-gradient(135deg,#7c3aed,#ec4899)" } as const;
// A small tiled disc mask so repeat / size / position have something to act on.
const tile = "mask-image:[radial-gradient(circle_at_center,black_45%,transparent_55%)]";

// Per-property demos: each renders above its property's reference table. These are
// the static mask properties — clip, origin, repeat, type, mode, composite, size,
// position, the raw mask-image, and clip-path.

export function MaskClipDemo() {
  return (
    <DemoCanvas title="mask-clip" intro="Clip and origin boxes confine where the mask is painted within an element's box model.">
      <DemoSection label={`mask-clip:content-box mask-origin:content-box ${tile}`} note="Clip and origin boxes both confine the mask to the content box.">
        <div className={`mask-clip:content-box mask-origin:content-box ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskRepeatDemo() {
  return (
    <DemoCanvas title="mask-repeat" intro="Controls whether the mask image tiles across the box.">
      <DemoSection label={`mask-repeat:space mask-size:[40px_40px] ${tile}`} note="Tiles the disc mask across the box with even spacing.">
        <div className={`mask-repeat:space mask-size:[40px_40px] ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskTypeDemo() {
  return (
    <DemoCanvas title="mask-type" intro="On SVG <mask> elements, chooses alpha vs luminance interpretation.">
      <DemoSection label={`mask-type:alpha ${tile}`} note="mask-type applies to SVG <mask> elements — alpha vs luminance interpretation.">
        <div className={`mask-type:alpha ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskModeDemo() {
  return (
    <DemoCanvas title="mask-mode" intro="Selects whether the mask's alpha or luminance drives the cut.">
      <DemoSection label={`mask-mode:luminance ${tile}`} note="Luminance mode uses the mask's brightness (not alpha) as the cut.">
        <div className={`mask-mode:luminance ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskCompositeDemo() {
  return (
    <DemoCanvas title="mask-composite" intro="Controls how stacked mask layers combine.">
      <DemoSection label="mask-composite:exclude mask-image:[radial-gradient(circle,black_50%,transparent_55%)] mask-image:[linear-gradient(black,black)]" note="Composite controls how stacked mask layers combine (here, exclude punches a hole).">
        <div className="mask-composite:exclude mask-image:[radial-gradient(circle,black_50%,transparent_55%)]" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskSizeDemo() {
  return (
    <DemoCanvas title="mask-size" intro="Sizes the mask image — keyword (cover/contain) or explicit dimensions.">
      <DemoSection label={`mask-repeat:no-repeat mask-size:cover ${tile}`} note="Single disc stretched to cover the box.">
        <div className={`mask-repeat:no-repeat mask-size:cover ${tile}`} style={filled} />
      </DemoSection>

      <DemoSection label={`mask-repeat:no-repeat mask-position:center mask-size:[60px_60px] ${tile}`} note="Mask centered with an explicit size.">
        <div className={`mask-repeat:no-repeat mask-position:center mask-size:[60px_60px] ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskPositionDemo() {
  return (
    <DemoCanvas title="mask-position" intro="Anchors the mask image within the box.">
      <DemoSection label={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} note="Mask sized to contain and anchored to the top-left.">
        <div className={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskImageDemo() {
  return (
    <DemoCanvas title="mask-image" intro="A raw mask image cuts the box down to the image's opaque regions.">
      <DemoSection label="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" note="A raw mask image cuts the box down to a soft disc.">
        <div className="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function ClipPathDemo() {
  return (
    <DemoCanvas title="clip-path" intro="Clips the box to a basic shape or polygon (no mask image involved).">
      <DemoSection label="clip-path:[circle(50%)]" note="Clips the box to a circle (no mask image involved).">
        <div className="clip-path:[circle(50%)]" style={filled} />
      </DemoSection>

      <DemoSection label="clip-path:[polygon(50%_0,100%_100%,0_100%)]" note="Clips to an arbitrary polygon (a triangle).">
        <div className="clip-path:[polygon(50%_0,100%_100%,0_100%)]" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskOriginDemo() {
  return (
    <DemoCanvas title="mask-origin" intro="Chooses which box (border / padding / content) the mask image is positioned against.">
      <DemoSection label={`mask-origin:content-box ${tile}`} note="Positions the mask from the content box, so the padding ring stays fully painted while the disc mask sits inside it.">
        <div className={`mask-origin:content-box ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />
      </DemoSection>
    </DemoCanvas>
  );
}

// mask-border longhands: a border-image acting as a mask. The visible effect needs an
// actual mask-border-source, so each demo pairs the longhand under test with a gradient source.
const borderedBox = { width: 140, height: 140, border: "20px solid #7c3aed", background: "linear-gradient(135deg,#7c3aed,#ec4899)" } as const;
const maskSrc = "mask-border-source:[linear-gradient(45deg,black,transparent)]";

export function MaskBorderSourceDemo() {
  return (
    <DemoCanvas title="mask-border-source" intro="The image whose edges are sliced into a mask applied to the element's border area (parallel to border-image-source).">
      <DemoSection label="mask-border-source:[linear-gradient(black,transparent)]" note="A gradient source fades the thick border out toward the bottom.">
        <div className="mask-border-source:[linear-gradient(black,transparent)] mask-border-slice:[20_fill]" style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderSliceDemo() {
  return (
    <DemoCanvas title="mask-border-slice" intro="Slices the source into nine regions (corners / edges / middle). fill keeps the middle region.">
      <DemoSection label="mask-border-slice:[20_fill]" note="A 20px slice on every side, with the middle filled.">
        <div className={`${maskSrc} mask-border-slice:[20_fill]`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderWidthDemo() {
  return (
    <DemoCanvas title="mask-border-width" intro="Width of the mask border (length / percentage / number multiple of border-width / auto).">
      <DemoSection label="mask-border-width:30px" note="Widens the masked border band beyond the border-width.">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-width:30px`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderOutsetDemo() {
  return (
    <DemoCanvas title="mask-border-outset" intro="Pushes the mask border outward beyond the border box by a length or number.">
      <DemoSection label="mask-border-outset:10" note="Outsets the masked border band outward from the box.">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-outset:10`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderRepeatDemo() {
  return (
    <DemoCanvas title="mask-border-repeat" intro="How the edge slices fill the border area: stretch / repeat / round / space (one or two keywords for horizontal / vertical).">
      <DemoSection label="mask-border-repeat:round" note="Tiles the edge slices, scaling them so a whole number fits.">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-repeat:round`} style={borderedBox} />
      </DemoSection>
      <DemoSection label="mask-border-repeat:[round_space]" note="Different horizontal / vertical repeat via [a_b].">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-repeat:[round_space]`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderModeDemo() {
  return (
    <DemoCanvas title="mask-border-mode" intro="Whether the source's luminance or its alpha channel defines the mask.">
      <DemoSection label="mask-border-mode:luminance" note="Bright source pixels keep the border; dark ones hide it.">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:luminance`} style={borderedBox} />
      </DemoSection>
      <DemoSection label="mask-border-mode:alpha" note="Uses the source alpha channel as the mask (the default).">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:alpha`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}
