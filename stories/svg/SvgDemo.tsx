import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

export function SvgDemo() {
  return (
    <DemoCanvas title="SVG" intro="fill, stroke, stroke-width, and stroke-dasharray utilities applied to SVG shapes.">
      <DemoSection label="fill-color:violet-06" note="Fills the shape from the palette.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="fill-color:violet-06" cx="40" cy="40" r="32" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:pink-06 stroke-width:4 fill-color:transparent" note="Outlines the shape.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle className="stroke-color:pink-06 stroke-width:4 fill-color:transparent" cx="40" cy="40" r="30" />
        </svg>
      </DemoSection>

      <DemoSection label="stroke-color:violet-06 stroke-width:4 stroke-dasharray:[6_4] fill-color:transparent" note="Dashed stroke.">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <rect className="stroke-color:violet-06 stroke-width:4 stroke-dasharray:[6_4] fill-color:transparent" x="12" y="12" width="56" height="56" rx="8" />
        </svg>
      </DemoSection>
    </DemoCanvas>
  );
}
