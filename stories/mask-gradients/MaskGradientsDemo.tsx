import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

// A filled, photo-like backdrop so the mask's transparency reads against the page.
const filled = { width: 280, height: 88, borderRadius: 8, background: "linear-gradient(135deg,#7c3aed,#ec4899)" } as const;

// Per-property demos: each renders above its property's reference table. Gradient
// masks fade an element's own pixels to transparent — each box is a solid fill and
// the mask carves away the parts that reach the transparent stops.

export function MaskGradientDemo() {
  return (
    <DemoCanvas title="mask-gradient" intro="Linear, radial, and conic gradient masks (plus edge helpers) that fade a solid fill to transparent.">
      <DemoSection label="mask-linear:90 mask-linear-from:black mask-linear-to:transparent" note="Linear mask at 90deg — opaque on the left, fading out to the right.">
        <div className="mask-linear:90 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear:0 mask-linear-from:black mask-linear-to:transparent" note="Same mask rotated to 0deg fades upward instead.">
        <div className="mask-linear:0 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial mask-radial-from:black mask-radial-to:transparent" note="Radial mask — opaque at the center, fading outward to the edges.">
        <div className="mask-radial mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic mask-conic-from:black mask-conic-to:transparent" note="Conic mask — opacity sweeps around the center.">
        <div className="mask-conic mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-b-from:black mask-b-to:transparent" note="Edge mask — fades toward the bottom (directional helper).">
        <div className="mask-b-from:black mask-b-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-t-from:black mask-t-to:transparent" note="Edge mask fading toward the top.">
        <div className="mask-t-from:black mask-t-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-r-from:black mask-r-to:transparent" note="Edge mask fading toward the right.">
        <div className="mask-r-from:black mask-r-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-x-from:transparent mask-x-to:black" note="x-axis edge mask — both left and right edges fade in symmetrically.">
        <div className="mask-x-from:transparent mask-x-to:black" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskStopsDemo() {
  return (
    <DemoCanvas title="mask-stops" intro="Color stops — from / via / to — set where the mask is opaque versus transparent.">
      <DemoSection label="mask-linear:90 mask-linear-from:transparent mask-linear-via:black mask-linear-to:transparent" note="Three-stop mask — transparent edges, opaque core (a spotlight band).">
        <div className="mask-linear:90 mask-linear-from:transparent mask-linear-via:black mask-linear-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskRadialAtDemo() {
  return (
    <DemoCanvas title="mask-radial-at" intro="Anchors the center of a radial mask at a named position.">
      <DemoSection label="mask-radial mask-radial-at:top-left mask-radial-from:black mask-radial-to:transparent" note="Radial center repositioned to the top-left corner.">
        <div className="mask-radial mask-radial-at:top-left mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskConicAtDemo() {
  return (
    <DemoCanvas title="mask-conic-at" intro="Anchors the center of a conic mask at a named position.">
      <DemoSection label="mask-conic:90 mask-conic-at:center mask-conic-from:black mask-conic-to:transparent" note="Conic mask starting at 90deg, anchored at center.">
        <div className="mask-conic:90 mask-conic-at:center mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}
