import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const swatch = { width: 280, height: 72, borderRadius: 8, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;

// Per-property demos: each renders above its property's reference table. The
// gradient utilities compose from independent direction, color-stop, and
// stop-position classes that stack instead of overwriting.

// Every gradient needs at least two color stops (`bg-from:` / `bg-to:`, optional
// `bg-via:`) to be visible — see the gradient-stops page. These type pages pair
// each geometry variant with stops so the effect actually shows.

export function BgLinearDemo() {
  return (
    <DemoCanvas title="bg-linear" intro="Linear gradient — colors blend along a straight line. The direction is a side/corner keyword (`bg-linear-to:`) or a numeric angle (`bg-linear:<deg>`); pair with `bg-from:`/`bg-to:` color stops.">
      <DemoSection label="bg-linear  bg-from:violet-06 bg-to:pink-06" note="Bare `bg-linear` defaults to top → bottom.">
        <div className="bg-linear bg-from:violet-06 bg-to:pink-06" style={swatch}>
          default ↓
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right  …" note="`bg-linear-to:` aims the line at a side — here, left → right.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-to:pink-06" style={swatch}>
          to right →
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:bottom-right  …" note="The direction can be a corner, not just a side.">
        <div className="bg-linear-to:bottom-right bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          to bottom-right ↘
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:45  …" note="A numeric angle (degrees) sets the exact direction — 45° points up-and-to-the-right.">
        <div className="bg-linear:45 bg-from:amber-05 bg-to:pink-06" style={swatch}>
          angle 45°
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:135  …" note="135° points down-and-to-the-right.">
        <div className="bg-linear:135 bg-from:cyan-06 bg-to:violet-07" style={swatch}>
          angle 135°
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right  bg-via:cyan-06  …" note="A `bg-via:` middle stop blends through a third color.">
        <div className="bg-linear-to:right bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>
          from → via → to
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:oklch  …" note="An interpolation keyword (`bg-linear:oklch`) blends in a wider gamut for a more even color path than the sRGB default.">
        <div className="bg-linear-to:right bg-linear:oklch bg-from:cyan-06 bg-to:pink-06" style={swatch}>
          oklch interpolation
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgRadialDemo() {
  return (
    <DemoCanvas title="bg-radial" intro="Radial gradient — colors blend outward from a center point. `bg-radial:` sets the shape (circle/ellipse) or size (closest-side, farthest-corner, …); `bg-radial-at:` anchors the center.">
      <DemoSection label="bg-radial  bg-from:violet-06 bg-to:indigo-09" note="Bare `bg-radial` is an ellipse reaching the farthest corner, centered.">
        <div className="bg-radial bg-from:violet-06 bg-to:indigo-09" style={swatch}>
          default ellipse
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle  …" note="`circle` forces a perfectly round gradient instead of stretching to the box.">
        <div className="bg-radial:circle bg-from:amber-05 bg-to:pink-07" style={swatch}>
          circle
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:closest-side  …" note="A size keyword controls how far the gradient reaches — `closest-side` ends at the nearest edge.">
        <div className="bg-radial:closest-side bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          closest-side
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle  bg-radial-at:top-left  …" note="`bg-radial-at:` moves the center — here to the top-left corner.">
        <div className="bg-radial:circle bg-radial-at:top-left bg-from:amber-05 bg-to:pink-07" style={swatch}>
          at top-left
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle  bg-radial-at:bottom-right  …" note="The same circle anchored at the opposite corner.">
        <div className="bg-radial:circle bg-radial-at:bottom-right bg-from:cyan-06 bg-to:indigo-09" style={swatch}>
          at bottom-right
        </div>
      </DemoSection>

      <DemoSection label="bg-from:amber-04 bg-to:transparent" note="Fading to `transparent` makes a soft spotlight over whatever is behind.">
        <div className="bg-radial:circle bg-radial-at:center bg-from:amber-04 bg-to:transparent" style={{ ...swatch, backgroundColor: "#1e1b4b" }}>
          spotlight
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BgConicDemo() {
  return (
    <DemoCanvas title="bg-conic" intro="Conic gradient — colors sweep around a center point like a clock. `bg-conic:<deg>` rotates where the sweep starts; `bg-conic-at:` anchors the center.">
      <DemoSection label="bg-conic  bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" note="Bare `bg-conic` sweeps clockwise starting from the top (0°), centered.">
        <div className="bg-conic bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>
          default sweep
        </div>
      </DemoSection>

      <DemoSection label="bg-conic:90  …" note="A numeric start angle rotates where the sweep begins — 90° starts from the right.">
        <div className="bg-conic:90 bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>
          start 90°
        </div>
      </DemoSection>

      <DemoSection label="bg-conic-at:top-left  …" note="`bg-conic-at:` moves the pivot off-center, here to the top-left.">
        <div className="bg-conic bg-conic-at:top-left bg-from:violet-06 bg-via:cyan-06 bg-to:pink-06" style={swatch}>
          at top-left
        </div>
      </DemoSection>

      <DemoSection label="bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" note="Different palette — the from color reappears at the end of the sweep, so a seam shows unless the first and last colors match.">
        <div className="bg-conic bg-from:amber-05 bg-via:pink-06 bg-to:indigo-09" style={swatch}>
          warm sweep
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
        <div className="bg-linear-to:right bg-from:transparent bg-to:violet-06" style={{ ...swatch, backgroundColor: "#1e1b4b" }}>
          transparent → solid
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
