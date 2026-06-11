import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

// A filled photo-like backdrop so the mask's transparency is visible against the page.
const filled = { width: 240, height: 80, borderRadius: 8, background: "linear-gradient(135deg,#7c3aed,#ec4899)" } as const;

export function MaskGradientsDemo() {
  return (
    <DemoCanvas title="Mask Gradients" intro="gradient masks fade an element's own pixels to transparent. The colored fill is masked away toward the transparent stops.">
      <DemoSection label="mask-linear:to-r mask-linear-from:black mask-linear-to:transparent" note="Fades out left-to-right.">
        <div className="mask-linear:to-r mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial mask-radial-from:black mask-radial-to:transparent" note="Visible at the center, fading outward.">
        <div className="mask-radial mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-b-from:black mask-b-to:transparent" note="Edge fade toward the bottom (TeaCSS directional mask helper).">
        <div className="mask-b-from:black mask-b-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}
