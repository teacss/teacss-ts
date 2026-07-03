import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { MaskGuidance } from "./maskingGuidance";

const filled = { width: 140, height: 140, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
// A small tiled disc mask so repeat / size / position have something to act on.
const tile = "mask-image:[radial-gradient(circle_at_center,black_45%,transparent_55%)]";

// Per-property demos: each renders above its property's reference list. These are
// the static mask properties — clip, origin, repeat, type, mode, composite, size,
// position, the raw mask-image, and clip-path.

export function MaskClipDemo() {
  return (
    <DemoCanvas title="mask-clip" intro="Clip and origin boxes confine where the mask is painted within an element's box model.">
      <MaskGuidance property="mask-clip" note="Choose which box limits mask painting. TeaCSS keeps the full CSS box names and shorter aliases such as content." />
      <DemoSection label={`mask-clip:content-box mask-origin:content-box ${tile}`} note="Clip and origin boxes both confine the mask to the content box.">
        <div className={`mask-clip:content-box mask-origin:content-box ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskRepeatDemo() {
  return (
    <DemoCanvas title="mask-repeat" intro="Controls whether the mask image tiles across the box.">
      <MaskGuidance property="mask-repeat" note="Repeat utilities decide whether the mask image tiles on both axes, one axis, or not at all." />
      <DemoSection label={`mask-repeat:space mask-size:[40px_40px] ${tile}`} note="Tiles the disc mask across the box with even spacing.">
        <div className={`mask-repeat:space mask-size:[40px_40px] ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskTypeDemo() {
  return (
    <DemoCanvas title="mask-type" intro="On SVG <mask> elements, chooses alpha vs luminance interpretation.">
      <MaskGuidance property="mask-type" note="mask-type belongs to SVG mask elements and chooses whether alpha or brightness defines the mask." />
      <DemoSection label={`mask-type:alpha ${tile}`} note="mask-type applies to SVG <mask> elements — alpha vs luminance interpretation.">
        <div className={`mask-type:alpha ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskModeDemo() {
  return (
    <DemoCanvas title="mask-mode" intro="Selects whether the mask's alpha or luminance drives the cut.">
      <MaskGuidance property="mask-mode" note="mask-mode controls how each mask layer is interpreted when the source could be alpha- or luminance-based." />
      <DemoSection label={`mask-mode:luminance ${tile}`} note="Luminance mode uses the mask's brightness (not alpha) as the cut.">
        <div className={`mask-mode:luminance ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskCompositeDemo() {
  return (
    <DemoCanvas title="mask-composite" intro="Controls how stacked mask layers combine.">
      <MaskGuidance property="mask-composite" note="Composite utilities explain how multiple mask layers combine before the final visible area is drawn." />
      <DemoSection label="mask-composite:exclude mask-image:[radial-gradient(...),linear-gradient(...)]" note="Composite controls how stacked mask layers combine; the single arbitrary mask-image token emits two comma-separated layers.">
        <div className="mask-composite:exclude mask-image:[radial-gradient(circle,black_50%,transparent_55%),linear-gradient(black,black)]" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskSizeDemo() {
  return (
    <DemoCanvas title="mask-size" intro="Sizes the mask image — keyword (cover/contain) or explicit dimensions.">
      <MaskGuidance property="mask-size" note="Size utilities scale the mask image relative to the element box." />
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
      <MaskGuidance property="mask-position" note="Position utilities anchor the mask image to an edge, corner, or the center of the mask positioning area." />
      <DemoSection label={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} note="Mask sized to contain and anchored to the top-left.">
        <div className={`mask-repeat:no-repeat mask-size:contain mask-position:top-left ${tile}`} style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskImageDemo() {
  return (
    <DemoCanvas title="mask-image" intro="A raw mask image cuts the box down to the image's opaque regions.">
      <MaskGuidance property="mask-image" note="The generated reference includes the explicit none value; arbitrary image values are shown in the concrete examples." />
      <DemoSection label="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" note="A raw mask image cuts the box down to a soft disc.">
        <div className="mask-image:[radial-gradient(circle,black_60%,transparent_70%)]" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function ClipPathDemo() {
  return (
    <DemoCanvas title="clip-path" intro="Clips the box to a basic shape or polygon (no mask image involved).">
      <MaskGuidance property="clip-path" note="clip-path trims geometry directly, unlike mask-image which uses image alpha or luminance." />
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
      <MaskGuidance property="mask-origin" note="Origin utilities choose the reference box used when positioning a mask image." />
      <DemoSection label={`mask-origin:content-box ${tile}`} note="Positions the mask from the content box, so the padding ring stays fully painted while the disc mask sits inside it.">
        <div className={`mask-origin:content-box ${tile}`} style={{ ...filled, padding: 24, boxSizing: "border-box" }} />
      </DemoSection>
    </DemoCanvas>
  );
}

// mask-border longhands: a border-image acting as a mask. The visible effect needs an
// actual mask-border-source, so each demo pairs the longhand under test with a gradient source.
const borderedBox = { width: 140, height: 140, border: "20px solid #0f766e", background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const maskSrc = "mask-border-source:[linear-gradient(45deg,black,transparent)]";

export function MaskBorderSourceDemo() {
  return (
    <DemoCanvas title="mask-border-source" intro="The image whose edges are sliced into a mask applied to the element's border area (parallel to border-image-source).">
      <MaskGuidance property="mask-border-source" note="The source image is sliced into the mask border, similar to border-image-source." />
      <DemoSection label="mask-border-source:[linear-gradient(black,transparent)]" note="A gradient source fades the thick border out toward the bottom.">
        <div className="mask-border-source:[linear-gradient(black,transparent)] mask-border-slice:[20_fill]" style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderSliceDemo() {
  return (
    <DemoCanvas title="mask-border-slice" intro="Slices the source into nine regions (corners / edges / middle). fill keeps the middle region.">
      <MaskGuidance property="mask-border-slice" note="Slice values divide the source into corners, edges, and an optional filled center." />
      <DemoSection label="mask-border-slice:[20_fill]" note="A 20px slice on every side, with the middle filled.">
        <div className={`${maskSrc} mask-border-slice:[20_fill]`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderWidthDemo() {
  return (
    <DemoCanvas title="mask-border-width" intro="Width of the mask border (length / percentage / number multiple of border-width / auto).">
      <MaskGuidance property="mask-border-width" note="Width values control how much space the sliced mask border occupies." />
      <DemoSection label="mask-border-width:30px" note="Widens the masked border band beyond the border-width.">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-width:30px`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderOutsetDemo() {
  return (
    <DemoCanvas title="mask-border-outset" intro="Pushes the mask border outward beyond the border box by a length or number.">
      <MaskGuidance property="mask-border-outset" note="Outset values push the mask border area outside the border box." />
      <DemoSection label="mask-border-outset:10" note="Outsets the masked border band outward from the box.">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-outset:10`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskBorderRepeatDemo() {
  return (
    <DemoCanvas title="mask-border-repeat" intro="How the edge slices fill the border area: stretch / repeat / round / space (one or two keywords for horizontal / vertical).">
      <MaskGuidance property="mask-border-repeat" note="Repeat values decide how the sliced edge pieces fill the mask border area." />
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
      <MaskGuidance property="mask-border-mode" note="Mode values choose whether mask-border-source uses alpha or brightness to create the mask." />
      <BrowserGatedCssNote property="mask-border-mode" value="luminance" effect="a guaranteed live alpha-vs-luminance comparison" />
      <DemoSection label="mask-border-mode:luminance" note="Bright source pixels keep the border; dark ones hide it.">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:luminance`} style={borderedBox} />
      </DemoSection>
      <DemoSection label="mask-border-mode:alpha" note="Uses the source alpha channel as the mask (the default).">
        <div className={`${maskSrc} mask-border-slice:[20_fill] mask-border-mode:alpha`} style={borderedBox} />
      </DemoSection>
    </DemoCanvas>
  );
}
