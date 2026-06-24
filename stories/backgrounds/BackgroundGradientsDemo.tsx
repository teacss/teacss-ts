import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 280, height: 72, borderRadius: 8, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;

// Per-property demos: each renders above its property's reference table. The
// gradient utilities compose from independent direction, color-stop, and
// stop-position classes that stack instead of overwriting.

export function GradientDemo() {
  return (
    <DemoCanvas title="gradient" intro="The gradient engine: linear, radial, and conic background images, plus sizing and interpolation variants.">
      <DemoSection label="bg-linear:45 bg-from:amber-05 bg-to:pink-06" note="A linear gradient at a numeric angle (degrees) instead of a side keyword.">
        <div className="bg-linear:45 bg-from:amber-05 bg-to:pink-06" style={swatch}>
          linear · angle 45
        </div>
      </DemoSection>

      <DemoSection label="bg-radial bg-from:violet-06 bg-to:indigo-09" note="A radial gradient radiating outward from the center.">
        <div className="bg-radial bg-from:violet-06 bg-to:indigo-09" style={swatch}>
          radial
        </div>
      </DemoSection>

      <DemoSection label="bg-conic bg-from:violet-06 bg-to:pink-06" note="A conic gradient sweeping around the center.">
        <div className="bg-conic bg-from:violet-06 bg-to:pink-06" style={swatch}>
          conic
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:closest-side bg-from:cyan-06 bg-to:indigo-09" note="A sizing keyword controls how far a radial gradient reaches.">
        <div className="bg-radial:closest-side bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          radial · closest-side
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:45 bg-linear:oklch bg-from:cyan-06 bg-to:pink-06" note="An interpolation keyword: oklch gives a more even color path than the sRGB default.">
        <div className="bg-linear:45 bg-linear:oklch bg-from:cyan-06 bg-to:pink-06" style={swatch}>
          oklch interpolation
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GradientStopsDemo() {
  return (
    <DemoCanvas title="gradient-stops" intro="Color stops — from / via / to — set the colors the gradient blends through.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" note="Two stops: the gradient blends straight from the from color to the to color.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" style={swatch}>
          from → to
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" note="Adding via inserts a middle stop, so the blend passes through a third color.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>
          from → via → to
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" note="The same three-stop structure with a different palette.">
        <div className="bg-linear-to:right bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" style={swatch}>
          warm → cool
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:transparent bg-to:violet-06" note="A from-transparent stop fades the gradient in from nothing.">
        <div className="bg-linear-to:right bg-from:transparent bg-to:violet-06" style={{ ...swatch, background: "#1e1b4b" }}>
          transparent → solid
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgLinearToDemo() {
  return (
    <DemoCanvas title="bg-linear-to" intro="Direction of a linear gradient — a side or corner keyword.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" note="Flows toward the right edge.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" style={swatch}>
          to:right
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:bottom bg-from:violet-06 bg-to:pink-06" note="Flows toward the bottom edge.">
        <div className="bg-linear-to:bottom bg-from:violet-06 bg-to:pink-06" style={swatch}>
          to:bottom
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:top-right bg-from:cyan-06 bg-to:indigo-09" note="Direction can be a corner, not just a side.">
        <div className="bg-linear-to:top-right bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          to:top-right
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:bottom-left bg-from:amber-05 bg-to:pink-07" note="The opposite corner direction.">
        <div className="bg-linear-to:bottom-left bg-from:amber-05 bg-to:pink-07" style={swatch}>
          to:bottom-left
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgRadialAtDemo() {
  return (
    <DemoCanvas title="bg-radial-at" intro="Anchors the center of a radial gradient at a named position.">
      <DemoSection label="bg-radial bg-radial-at:center bg-from:amber-05 bg-to:pink-07" note="Centered — the gradient radiates from the middle of the box.">
        <div className="bg-radial bg-radial-at:center bg-from:amber-05 bg-to:pink-07" style={swatch}>
          at center
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle bg-radial-at:top-left bg-from:amber-05 bg-to:pink-07" note="A circle shape anchored at the top-left corner.">
        <div className="bg-radial:circle bg-radial-at:top-left bg-from:amber-05 bg-to:pink-07" style={swatch}>
          circle @ top-left
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle bg-radial-at:bottom-right bg-from:cyan-06 bg-to:indigo-09" note="The same circle anchored at the opposite corner.">
        <div className="bg-radial:circle bg-radial-at:bottom-right bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          circle @ bottom-right
        </div>
      </DemoSection>

      <DemoSection label="bg-radial bg-radial-at:top bg-from:violet-06 bg-to:indigo-09" note="Anchored to a side keyword rather than a corner.">
        <div className="bg-radial bg-radial-at:top bg-from:violet-06 bg-to:indigo-09" style={swatch}>
          at top
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgConicAtDemo() {
  return (
    <DemoCanvas title="bg-conic-at" intro="Anchors the center of a conic gradient at a named position.">
      <DemoSection label="bg-conic bg-conic-at:center bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" note="Centered — the sweep pivots around the middle of the box.">
        <div className="bg-conic bg-conic-at:center bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" style={swatch}>
          at center
        </div>
      </DemoSection>

      <DemoSection label="bg-conic:90 bg-conic-at:center bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" note="A numeric start angle rotates where the sweep begins.">
        <div className="bg-conic:90 bg-conic-at:center bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" style={swatch}>
          start 90deg
        </div>
      </DemoSection>

      <DemoSection label="bg-conic bg-conic-at:top-left bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" note="Anchored at the top-left corner so the sweep pivots off-center.">
        <div className="bg-conic bg-conic-at:top-left bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>
          at top-left
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgViaPositionDemo() {
  return (
    <DemoCanvas title="bg-via-position" intro="Moves the middle (via) color stop along the gradient axis.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-via-position:25% bg-to:pink-06" note="Pulls the via stop in to 25%, so the cyan band sits near the start.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-via-position:25% bg-to:pink-06" style={swatch}>
          via @ 25%
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-via-position:50% bg-to:pink-06" note="Centered via stop (the default position).">
        <div className="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-via-position:50% bg-to:pink-06" style={swatch}>
          via @ 50%
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-via-position:75% bg-to:pink-06" note="Pushes the via stop out to 75%, so the cyan band sits near the end.">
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

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-to:pink-06 bg-to-position:75%" note="A later end stop spreads the blend across more of the axis.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06 bg-to-position:75%" style={swatch}>
          to @ 75%
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-to:pink-06 bg-to-position:100%" note="The end stop reaches the far edge — a full-width blend.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06 bg-to-position:100%" style={swatch}>
          to @ 100%
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgFromPositionDemo() {
  return (
    <DemoCanvas title="bg-from-position" intro="Moves the start (from) color stop along the gradient axis, holding the solid band before it.">
      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-from-position:0% bg-to:pink-06" note="The start stop sits at the edge — a full-width blend (the default).">
        <div className="bg-linear-to:right bg-from:violet-06 bg-from-position:0% bg-to:pink-06" style={swatch}>
          from @ 0%
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-from-position:25% bg-to:pink-06" note="Pushes the start stop in to 25%, holding solid violet across the first quarter.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-from-position:25% bg-to:pink-06" style={swatch}>
          from @ 25%
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right bg-from:violet-06 bg-from-position:25% bg-to:pink-06 bg-to-position:75%" note="Combining from and to positions pushes both solid bands inward, widening the blend in the middle.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-from-position:25% bg-to:pink-06 bg-to-position:75%" style={swatch}>
          from 25% · to 75%
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
