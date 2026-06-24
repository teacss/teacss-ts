import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

// A filled, photo-like backdrop so the mask's transparency reads against the page.
const filled = { width: 280, height: 88, borderRadius: 8, background: "linear-gradient(135deg,#7c3aed,#ec4899)" } as const;

// Gradient masks fade an element's own pixels to transparent: each box is a solid
// fill, and the mask carves away the parts that reach the `…-to:transparent` stop.
// Stops are `…-from:` / `…-via:` / `…-to:` — only their alpha matters (black = keep,
// transparent = hide). Each type page renders above its property's reference table.

export function MaskLinearDemo() {
  return (
    <DemoCanvas title="mask-linear" intro="Linear gradient mask — fades along a straight line. `mask-linear:<deg>` sets the angle; the `mask-linear-from:` / `-via:` / `-to:` stops set where it's opaque (black) vs hidden (transparent).">
      <DemoSection label="mask-linear:90  from:black → to:transparent" note="90° fades out to the right — opaque on the left.">
        <div className="mask-linear:90 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear:0  …" note="Rotated to 0° it fades upward instead.">
        <div className="mask-linear:0 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear:45  …" note="A diagonal fade.">
        <div className="mask-linear:45 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear-via:black  (three-stop)" note="A transparent → black → transparent run keeps an opaque band in the middle and hides both edges — a spotlight.">
        <div className="mask-linear:90 mask-linear-from:transparent mask-linear-via:black mask-linear-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskRadialDemo() {
  return (
    <DemoCanvas title="mask-radial" intro="Radial gradient mask — fades outward from a center point. `mask-radial:` sets shape/size; `mask-radial-at:` moves the center.">
      <DemoSection label="mask-radial  from:black → to:transparent" note="Opaque at the center, fading out to the edges — a vignette.">
        <div className="mask-radial mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial:circle  …" note="A circular reach instead of an ellipse stretched to the box.">
        <div className="mask-radial:circle mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial:circle  mask-radial-at:top-left  …" note="`mask-radial-at:` moves the center — here to the top-left corner.">
        <div className="mask-radial:circle mask-radial-at:top-left mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="from:transparent  via:black  to:transparent" note="A three-stop radial keeps an opaque ring between a hidden center and hidden edges.">
        <div className="mask-radial mask-radial-from:transparent mask-radial-via:black mask-radial-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskConicDemo() {
  return (
    <DemoCanvas title="mask-conic" intro="Conic gradient mask — opacity sweeps around a center point. `mask-conic:<deg>` rotates the start; `mask-conic-at:` moves the center.">
      <DemoSection label="mask-conic  from:black → to:transparent" note="Opacity sweeps from opaque around to transparent.">
        <div className="mask-conic mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic:90  …" note="A start angle rotates where the sweep begins.">
        <div className="mask-conic:90 mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic-at:top-left  …" note="`mask-conic-at:` pivots the sweep off-center.">
        <div className="mask-conic mask-conic-at:top-left mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskEdgesDemo() {
  return (
    <DemoCanvas title="mask-edges" intro="Directional edge fades — the most common mask. `mask-t/b/l/r` fade from one side; `mask-x/y` fade both ends of an axis. Each takes `-from:` / `-to:` stops (black = keep, transparent = hide).">
      <DemoSection label="mask-b-from:black  mask-b-to:transparent" note="Fades out toward the bottom — the classic 'fade the end of a scroll area' effect.">
        <div className="mask-b-from:black mask-b-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-t-from:black  mask-t-to:transparent" note="Fades out toward the top.">
        <div className="mask-t-from:black mask-t-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-r-from:black  mask-r-to:transparent" note="Fades out toward the right.">
        <div className="mask-r-from:black mask-r-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-x-from:transparent  mask-x-to:black" note="The x-axis helper fades both left and right edges in symmetrically.">
        <div className="mask-x-from:transparent mask-x-to:black" style={filled} />
      </DemoSection>

      <DemoSection label="mask-y-from:transparent  mask-y-to:black" note="The y-axis helper fades both top and bottom edges in.">
        <div className="mask-y-from:transparent mask-y-to:black" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}
