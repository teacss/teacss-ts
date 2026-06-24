import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 280, height: 72, borderRadius: 8, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;

// Per-property demos: each renders above its property's reference table. The
// gradient utilities compose from independent direction, color-stop, and
// stop-position classes that stack instead of overwriting.

export function GradientDemo() {
  return (
    <DemoCanvas title="gradient" intro="The gradient engine: linear, radial, and conic background images, plus sizing and interpolation variants.">
      <DemoSection label="bg-linear:45 bg-from:amber-05 bg-to:pink-06" note="Numeric angle (degrees) instead of a side keyword.">
        <div className="bg-linear:45 bg-from:amber-05 bg-to:pink-06" style={swatch}>
          angle 45
        </div>
      </DemoSection>

      <DemoSection label="bg-radial bg-from:violet-06 bg-to:indigo-09" note="Radial gradient radiating from the center.">
        <div className="bg-radial bg-from:violet-06 bg-to:indigo-09" style={swatch}>
          radial
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:closest-side bg-from:cyan-06 bg-to:indigo-09" note="Sizing keyword controls how far the gradient reaches.">
        <div className="bg-radial:closest-side bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          closest-side
        </div>
      </DemoSection>

      <DemoSection label="bg-conic bg-from:violet-06 bg-to:pink-06" note="Conic gradient sweeping around the center.">
        <div className="bg-conic bg-from:violet-06 bg-to:pink-06" style={swatch}>
          conic
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:45 bg-linear:oklch bg-from:cyan-06 bg-to:pink-06" note="oklch interpolation gives a more even color path than the sRGB default.">
        <div className="bg-linear:45 bg-linear:oklch bg-from:cyan-06 bg-to:pink-06" style={swatch}>
          oklch interp
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GradientStopsDemo() {
  return (
    <DemoCanvas title="gradient-stops" intro="Color stops — from / via / to — set the colors the gradient blends through.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" note="Three-stop gradient with a middle via color.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>
          from / via / to
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgLinearToDemo() {
  return (
    <DemoCanvas title="bg-linear-to" intro="Direction of a linear gradient — a side or a corner keyword.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" note="Linear gradient flowing toward the right edge.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" style={swatch}>
          to:right
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:bottom-right bg-from:cyan-06 bg-to:indigo-09" note="Direction can be a corner, not just a side.">
        <div className="bg-linear-to:bottom-right bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          to:bottom-right
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgRadialAtDemo() {
  return (
    <DemoCanvas title="bg-radial-at" intro="Anchors the center of a radial gradient at a named position.">
      <DemoSection label="bg-radial:circle bg-radial-at:top-left bg-from:amber-05 bg-to:pink-07" note="Circle shape positioned at the top-left corner.">
        <div className="bg-radial:circle bg-radial-at:top-left bg-from:amber-05 bg-to:pink-07" style={swatch}>
          radial circle @ top-left
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgConicAtDemo() {
  return (
    <DemoCanvas title="bg-conic-at" intro="Anchors the center of a conic gradient at a named position.">
      <DemoSection label="bg-conic:90 bg-conic-at:center bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" note="Conic starting at 90deg, anchored at center, three stops.">
        <div className="bg-conic:90 bg-conic-at:center bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" style={swatch}>
          conic 90deg
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgViaPositionDemo() {
  return (
    <DemoCanvas title="bg-via-position" intro="Moves the middle (via) color stop along the gradient axis.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-via-position:75% bg-to:pink-06" note="Pushes the via stop out to 75%, so the cyan band sits near the right end instead of the center.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-via-position:75% bg-to:pink-06" style={swatch}>
          via @ 75%
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgToPositionDemo() {
  return (
    <DemoCanvas title="bg-to-position" intro="Moves the end (to) color stop along the gradient axis.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-to:pink-06 bg-to-position:50%" note="Pulls the to stop in to 50%, so the gradient reaches solid pink by the middle and holds it across the rest.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06 bg-to-position:50%" style={swatch}>
          to @ 50%
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgFromPositionDemo() {
  return (
    <DemoCanvas title="bg-from-position" intro="Stop positions push the solid color bands inward along the gradient axis.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-from-position:25% bg-to:pink-06 bg-to-position:75%" note="Stop positions push the solid bands inward, widening the blend in the middle.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-from-position:25% bg-to:pink-06 bg-to-position:75%" style={swatch}>
          stop positions
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
