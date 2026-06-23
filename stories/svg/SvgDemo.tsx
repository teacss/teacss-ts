import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

export function SvgDemo() {
  return (
    <DemoCanvas
      title="SVG"
      intro="paint and geometry utilities for SVG shapes — fill / stroke color from the palette, stroke width, dash patterns, line caps and joins, opacity, fill rule, and paint order."
    >
      <DemoSection label="fill-color:violet-06" note="Fills the shape from the color palette.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="fill-color:violet-06" cx="40" cy="40" r="32" />
        </svg>
      </DemoSection>

      <DemoSection label="fill-color:cyan-06 fill-opacity:0.5" note="Half-transparent fill.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="fill-color:cyan-06 fill-opacity:0.5" cx="40" cy="40" r="32" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:pink-06 stroke-width:4 fill-color:transparent" note="Outlined shape with no fill.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="stroke-color:pink-06 stroke-width:4 fill-color:transparent" cx="40" cy="40" r="30" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:violet-06 stroke-width:6 stroke-opacity:0.6 fill-color:none" note="Thick, semi-transparent stroke.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="stroke-color:violet-06 stroke-width:6 stroke-opacity:0.6 fill-color:none" cx="40" cy="40" r="28" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:indigo-09 stroke-width:4 stroke-dasharray:[6_4] fill-color:transparent" note="Dashed stroke from a dash/gap list.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <rect className="stroke-color:indigo-09 stroke-width:4 stroke-dasharray:[6_4] fill-color:transparent" x="12" y="12" width="56" height="56" rx="8" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:pink-06 stroke-width:4 stroke-dasharray:[10_6] stroke-dashoffset:8 fill-color:transparent" note="Dash offset shifts where the pattern starts.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <rect className="stroke-color:pink-06 stroke-width:4 stroke-dasharray:[10_6] stroke-dashoffset:8 fill-color:transparent" x="12" y="12" width="56" height="56" rx="8" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:violet-06 stroke-width:10 stroke-linecap:round fill-color:none" note="Rounded line ends on an open path.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="stroke-color:violet-06 stroke-width:10 stroke-linecap:round fill-color:none" d="M16 56 L40 20 L64 56" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:cyan-06 stroke-width:10 stroke-linejoin:round fill-color:none" note="Rounded corner where two segments meet.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="stroke-color:cyan-06 stroke-width:10 stroke-linejoin:round fill-color:none" d="M16 56 L40 20 L64 56" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:amber-05 stroke-width:10 stroke-linejoin:bevel stroke-miterlimit:1 fill-color:none" note="Beveled join, flattened with a low miter limit.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="stroke-color:amber-05 stroke-width:10 stroke-linejoin:bevel stroke-miterlimit:1 fill-color:none" d="M16 56 L40 20 L64 56" />
        </svg>
      </DemoSection>

      <DemoSection label="fill-color:pink-06 fill-rule:evenodd" note="Even-odd rule decides which overlapping regions are filled.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path className="fill-color:pink-06 fill-rule:evenodd" d="M40 8 L72 64 L8 64 Z M40 32 L56 56 L24 56 Z" />
        </svg>
      </DemoSection>

      <DemoSection label="fill-color:violet-06 stroke-color:white stroke-width:6 paint-order:[stroke_fill]" note="Paints the stroke first so the fill sits on top of it.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="fill-color:violet-06 stroke-color:white stroke-width:6 paint-order:[stroke_fill]" cx="40" cy="40" r="28" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}
