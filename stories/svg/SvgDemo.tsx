import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

// Per-property demos: each renders above its property's reference list — paint and
// geometry utilities for SVG shapes.

export function FillDemo() {
  return (
    <DemoCanvas title="fill-color" intro="Fills an SVG shape with a color from the palette.">
      <DemoSection label="fill-color:violet-500" note="Fills the shape from the color palette.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="fill-color:violet-500" cx="40" cy="40" r="32" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FillOpacityDemo() {
  return (
    <DemoCanvas title="fill-opacity" intro="Sets the opacity of a shape's fill.">
      <DemoSection label="fill-color:cyan-500 fill-opacity:0.5" note="Half-transparent fill.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="fill-color:cyan-500 fill-opacity:0.5" cx="40" cy="40" r="32" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeDemo() {
  return (
    <DemoCanvas title="stroke-color" intro="Strokes an SVG shape's outline with a color from the palette.">
      <DemoSection label="stroke-color:pink-500 stroke-width:4 fill-color:transparent" note="Outlined shape with no fill.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="stroke-color:pink-500 stroke-width:4 fill-color:transparent" cx="40" cy="40" r="30" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeOpacityDemo() {
  return (
    <DemoCanvas title="stroke-opacity" intro="Sets the opacity of a shape's stroke.">
      <DemoSection label="stroke-color:violet-500 stroke-width:6 stroke-opacity:0.6 fill-color:none" note="Thick, semi-transparent stroke.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="stroke-color:violet-500 stroke-width:6 stroke-opacity:0.6 fill-color:none" cx="40" cy="40" r="28" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeDasharrayDemo() {
  return (
    <DemoCanvas title="stroke-dasharray" intro="Draws a dashed stroke from a dash/gap length list.">
      <DemoSection label="stroke-color:indigo-800 stroke-width:4 stroke-dasharray:[6_4] fill-color:transparent" note="Dashed stroke from a dash/gap list.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <rect className="stroke-color:indigo-800 stroke-width:4 stroke-dasharray:[6_4] fill-color:transparent" x="12" y="12" width="56" height="56" rx="8" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeDashoffsetDemo() {
  return (
    <DemoCanvas title="stroke-dashoffset" intro="Shifts where the dash pattern starts along the path.">
      <DemoSection label="stroke-color:pink-500 stroke-width:4 stroke-dasharray:[10_6] stroke-dashoffset:8 fill-color:transparent" note="Dash offset shifts where the pattern starts.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <rect className="stroke-color:pink-500 stroke-width:4 stroke-dasharray:[10_6] stroke-dashoffset:8 fill-color:transparent" x="12" y="12" width="56" height="56" rx="8" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeLinecapDemo() {
  return (
    <DemoCanvas title="stroke-linecap" intro="Shapes the ends of an open stroked path.">
      <DemoSection label="stroke-color:violet-500 stroke-width:10 stroke-linecap:round fill-color:none" note="Rounded line ends on an open path.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="stroke-color:violet-500 stroke-width:10 stroke-linecap:round fill-color:none" d="M16 56 L40 20 L64 56" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeLinejoinDemo() {
  return (
    <DemoCanvas title="stroke-linejoin" intro="Shapes the corner where two stroked segments meet.">
      <DemoSection label="stroke-color:cyan-500 stroke-width:10 stroke-linejoin:round fill-color:none" note="Rounded corner where two segments meet.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="stroke-color:cyan-500 stroke-width:10 stroke-linejoin:round fill-color:none" d="M16 56 L40 20 L64 56" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeMiterlimitDemo() {
  return (
    <DemoCanvas title="stroke-miterlimit" intro="Caps how far a miter join can extend before it falls back to a bevel.">
      <DemoSection label="stroke-color:amber-400 stroke-width:10 stroke-linejoin:bevel stroke-miterlimit:1 fill-color:none" note="Beveled join, flattened with a low miter limit.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="stroke-color:amber-400 stroke-width:10 stroke-linejoin:bevel stroke-miterlimit:1 fill-color:none" d="M16 56 L40 20 L64 56" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FillRuleDemo() {
  return (
    <DemoCanvas title="fill-rule" intro="Decides which overlapping regions of a path are filled.">
      <DemoSection label="fill-color:pink-500 fill-rule:evenodd" note="Even-odd rule decides which overlapping regions are filled.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="fill-color:pink-500 fill-rule:evenodd" d="M40 8 L72 64 L8 64 Z M40 32 L56 56 L24 56 Z" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function StrokeWidthDemo() {
  return (
    <DemoCanvas title="stroke-width" intro="Sets the thickness of a shape's stroke.">
      <DemoSection label="stroke-color:violet-500 stroke-width:4 fill-color:transparent" note="A thicker stroke outlines the shape.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="stroke-color:violet-500 stroke-width:4 fill-color:transparent" cx="40" cy="40" r="30" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ClipRuleDemo() {
  return (
    <DemoCanvas title="clip-rule" intro="Decides which overlapping regions of a clip path are kept.">
      <DemoSection label="fill-color:cyan-500 clip-rule:evenodd" note="Even-odd rule carves a hole out of the overlapping region.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="fill-color:cyan-500 clip-rule:evenodd" d="M40 8 L72 64 L8 64 Z M40 32 L56 56 L24 56 Z" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PaintOrderDemo() {
  return (
    <DemoCanvas title="paint-order" intro="Controls the order fill, stroke, and markers are painted in.">
      <DemoSection label="fill-color:violet-500 stroke-color:white stroke-width:6 paint-order:[stroke_fill]" note="Paints the stroke first so the fill sits on top of it.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="fill-color:violet-500 stroke-color:white stroke-width:6 paint-order:[stroke_fill]" cx="40" cy="40" r="28" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}
