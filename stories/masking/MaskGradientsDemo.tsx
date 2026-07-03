import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { MaskGuidance } from "./maskingGuidance";

// A filled, photo-like backdrop so the mask's transparency reads against the page.
const filled = { width: 280, height: 88, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;

// Gradient masks fade an element's own pixels to transparent: each box is a solid
// fill, and the mask carves away the parts that reach the `…-to:transparent` stop.
// Stops are `…-from:` / `…-via:` / `…-to:` — only their alpha matters (black = keep,
// transparent = hide). Each type page renders above its property's reference list.

export function MaskLinearDemo() {
  return (
    <DemoCanvas title="mask-linear" intro="Linear gradient mask — fades along a straight line. `mask-linear:<angle>` accepts numbers, CSS angle units, or bracketed exact CSS. The stop tokens set alpha: black/white/current keep pixels, transparent hides them.">
      <MaskGuidance property="mask-linear" note="Linear mask tokens assemble one mask-image layer: enable the layer, set an angle, then add from/via/to color stops." />
      <DemoSection label="mask-linear:90  from:black → to:transparent" note="90° fades out to the right — opaque on the left.">
        <div className="mask-linear:90 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear:0  …" note="Rotated to 0° it fades upward instead.">
        <div className="mask-linear:0 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear:45  …" note="A diagonal fade.">
        <div className="mask-linear:45 mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear:[0.5turn]  …" note="Bracketed values pass exact CSS through, useful when a token needs a unit such as turn/rad/grad.">
        <div className="mask-linear:[0.5turn] mask-linear-from:black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear-from:$fade|black" note="A CSS variable stop can carry a clear fallback after `|`, so the mask still works before the variable is defined.">
        <div className="mask-linear:90 mask-linear-from:$fade|black mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear-from:[rgba(0,0,0,.85)]" note="Arbitrary color values work too. In masks, the alpha channel controls how much of the element remains visible.">
        <div className="mask-linear:90 mask-linear-from:[rgba(0,0,0,.85)] mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear-via:black  mask-linear-via:50%" note="A transparent → black → transparent run keeps an opaque band in the middle; the second `via` token pins the middle stop at 50%.">
        <div className="mask-linear:90 mask-linear-from:transparent mask-linear-via:black mask-linear-via:50% mask-linear-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear-to:transparent  mask-linear-to:70%" note="Color and position stops are separate tokens: this keeps the fade transparent by 70% instead of at the far edge.">
        <div className="mask-linear:90 mask-linear-from:black mask-linear-to:transparent mask-linear-to:70%" style={filled} />
      </DemoSection>

      <DemoSection label="mask-linear-via:black  (three-stop)" note="Without an explicit position, the browser distributes the middle stop between `from` and `to`.">
        <div className="mask-linear:90 mask-linear-from:transparent mask-linear-via:black mask-linear-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskRadialDemo() {
  return (
    <DemoCanvas title="mask-radial" intro="Radial gradient mask — fades outward from a center point. `mask-radial:` controls shape or size, `mask-radial-at:` moves the origin, and the stop tokens again describe visible vs hidden alpha.">
      <MaskGuidance property="mask-radial" note="Radial mask tokens assemble one radial layer: choose shape or size, move the center, then add visible and hidden stops." />
      <DemoSection label="mask-radial  from:black → to:transparent" note="Opaque at the center, fading out to the edges — a vignette.">
        <div className="mask-radial mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial:circle  …" note="A circular reach instead of an ellipse stretched to the box.">
        <div className="mask-radial:circle mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial:closest-side  …" note="`closest-side` stops the radial mask at the nearest box side, so it feels tighter.">
        <div className="mask-radial:closest-side mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial:farthest-corner  …" note="`farthest-corner` stretches the mask until it reaches the farthest corner, making a softer full-box fade.">
        <div className="mask-radial:farthest-corner mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial:circle mask-radial:[120px]  …" note="Shape and size are separate tokens: circle plus a fixed 120px reach emits a valid radial-gradient size.">
        <div className="mask-radial:circle mask-radial:[120px] mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial:circle  mask-radial-at:top-left  …" note="`mask-radial-at:` moves the center — here to the top-left corner.">
        <div className="mask-radial:circle mask-radial-at:top-left mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial-at:bottom-right  …" note="Moving the origin to the bottom-right shows how the same stop colors can reveal a different part of the element.">
        <div className="mask-radial:circle mask-radial-at:bottom-right mask-radial-from:black mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-radial-via:$mid|black  mask-radial-via:45%" note="The middle stop can come from a CSS variable with a fallback, and a position token pins the ring's radius.">
        <div className="mask-radial mask-radial-from:transparent mask-radial-via:$mid|black mask-radial-via:45% mask-radial-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="from:transparent  via:black  to:transparent" note="A three-stop radial keeps an opaque ring between a hidden center and hidden edges.">
        <div className="mask-radial mask-radial-from:transparent mask-radial-via:black mask-radial-to:transparent" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskConicDemo() {
  return (
    <DemoCanvas title="mask-conic" intro="Conic gradient mask — opacity sweeps around a center point like a clock hand. `mask-conic:<angle>` rotates the start, `mask-conic-at:` moves the pivot, and stop positions choose where the sweep changes.">
      <MaskGuidance property="mask-conic" note="Conic mask tokens assemble a clock-like sweep: enable the layer, rotate it, move the pivot, then set color stops." />
      <DemoSection label="mask-conic  from:black → to:transparent" note="Opacity sweeps from opaque around to transparent.">
        <div className="mask-conic mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic:90  …" note="A start angle rotates where the sweep begins.">
        <div className="mask-conic:90 mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic:[0.25turn]  …" note="Exact CSS angle values are useful for turns/grad/rad units; 0.25turn is a quarter rotation.">
        <div className="mask-conic:[0.25turn] mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic-at:top-left  …" note="`mask-conic-at:` pivots the sweep off-center.">
        <div className="mask-conic mask-conic-at:top-left mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic-at:bottom-right  …" note="The pivot can move to any named corner, shifting where the fan of visibility opens.">
        <div className="mask-conic mask-conic-at:bottom-right mask-conic-from:black mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic-via:$sweep|black  mask-conic-via:60%" note="A variable middle stop with a fallback keeps the example predictable while still showing runtime theming.">
        <div className="mask-conic mask-conic-from:transparent mask-conic-via:$sweep|black mask-conic-via:60% mask-conic-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-conic-to:transparent  mask-conic-to:75%" note="A position stop can end the fade before the sweep completes the full circle.">
        <div className="mask-conic mask-conic-from:black mask-conic-to:transparent mask-conic-to:75%" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaskEdgesDemo() {
  return (
    <DemoCanvas title="mask-edges" intro="Directional edge fades — the most common mask. `mask-t/b/l/r` fade one side; `mask-x/y` fade both ends of an axis. Use color stops for visibility and percentage/spacing stops to control how far the fade travels.">
      <MaskGuidance property="mask-edges" note="Edge mask tokens build common one-side and two-side fades with from/to stops for each direction." />
      <DemoSection label="mask-b-from:black  mask-b-to:transparent" note="Fades out toward the bottom — the classic 'fade the end of a scroll area' effect.">
        <div className="mask-b-from:black mask-b-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-b-from:20%  mask-b-to:80%" note="Position stops make the bottom fade start after 20% and finish by 80%, leaving a clearer middle.">
        <div className="mask-b-from:black mask-b-from:20% mask-b-to:transparent mask-b-to:80%" style={filled} />
      </DemoSection>

      <DemoSection label="mask-t-from:black  mask-t-to:transparent" note="Fades out toward the top.">
        <div className="mask-t-from:black mask-t-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-r-from:black  mask-r-to:transparent" note="Fades out toward the right.">
        <div className="mask-r-from:black mask-r-to:transparent" style={filled} />
      </DemoSection>

      <DemoSection label="mask-l-from:4  mask-l-to:80%" note="Spacing stops also work: `4` maps to the spacing scale for a precise left-edge fade start.">
        <div className="mask-l-from:black mask-l-from:4 mask-l-to:transparent mask-l-to:80%" style={filled} />
      </DemoSection>

      <DemoSection label="mask-x-from:transparent  mask-x-to:black" note="The x-axis helper fades both left and right edges in symmetrically.">
        <div className="mask-x-from:transparent mask-x-to:black" style={filled} />
      </DemoSection>

      <DemoSection label="mask-x-from:20%  mask-x-to:80%" note="The x-axis position stops apply to both left and right masks, keeping both sides balanced.">
        <div className="mask-x-from:transparent mask-x-from:20% mask-x-to:black mask-x-to:80%" style={filled} />
      </DemoSection>

      <DemoSection label="mask-y-from:transparent  mask-y-to:black" note="The y-axis helper fades both top and bottom edges in.">
        <div className="mask-y-from:transparent mask-y-to:black" style={filled} />
      </DemoSection>

      <DemoSection label="mask-y-from:15%  mask-y-to:85%" note="Vertical position stops let a scroll or media block keep a strong center while both ends fade.">
        <div className="mask-y-from:transparent mask-y-from:15% mask-y-to:black mask-y-to:85%" style={filled} />
      </DemoSection>
    </DemoCanvas>
  );
}
