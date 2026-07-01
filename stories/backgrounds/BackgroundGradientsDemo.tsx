import type { ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import type { GeneratedVocabTable } from "../_shared/generatedGuidance";
import tables from "../_vocab/tables.generated.json";

const swatch = { width: 280, height: 72, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;
const backgroundsTable = tables.backgrounds as GeneratedVocabTable;

function gradientColorStopGuidance(stop: "from" | "via" | "to", value: string) {
  const label = stop === "from" ? "start" : stop === "via" ? "middle" : "end";
  if (value === "transparent") return `Makes the ${label} color stop transparent.`;
  if (value === "current") return `Uses currentColor for the ${label} color stop.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for the ${label} color stop.`;
  return `Uses the ${value} palette color for the ${label} color stop.`;
}

function gradientGuidance(property: string, value: string, className: string) {
  if (property === "bg-linear") {
    if (className === "bg-linear") return "Creates a default top-to-bottom linear gradient.";
    if (className.startsWith("bg-linear-to:")) return `Points the linear gradient toward ${value.replace("-", " ")}.`;
    if (value === "oklch") return "Blends gradient colors through OKLCH for a more perceptual color path.";
    if (value === "longer") return "Uses the longer hue interpolation path for hue-aware gradient blending.";
    return `Sets the linear gradient angle to ${value}.`;
  }

  if (property === "bg-radial") {
    if (className === "bg-radial") return "Creates the default centered radial gradient.";
    if (className.startsWith("bg-radial-at:")) return `Moves the radial gradient center to ${value.replace("-", " ")}.`;
    if (value === "circle" || value === "ellipse") return `Uses a ${value} radial gradient shape.`;
    return `Uses the ${value} radial size keyword.`;
  }

  if (property === "bg-conic") {
    if (className === "bg-conic") return "Creates the default centered conic gradient sweep.";
    if (className.startsWith("bg-conic-at:")) return `Moves the conic gradient center to ${value.replace("-", " ")}.`;
    return `Starts the conic gradient sweep at ${value}.`;
  }

  if (property === "bg-from" || property === "bg-via" || property === "bg-to") {
    const stop = property.slice("bg-".length) as "from" | "via" | "to";
    if (className.includes("-position:")) return `Places the ${stop} stop at ${value} along the gradient line.`;
    return gradientColorStopGuidance(stop, value);
  }

  return `Sets ${property} to ${value}.`;
}

function GradientGuidance({ property }: { property: string }) {
  return (
    <GeneratedRuleGuidanceSection
      table={backgroundsTable}
      property={property}
      label={`${property}:`}
      note="Each generated gradient token is listed here with a plain-English effect; hover a token to inspect the emitted CSS."
      guidance={(value, className) => gradientGuidance(property, value, className)}
      anchorPrefix={`backgrounds-${property}`}
    />
  );
}

function GradientCanvas({ property, intro, children }: { property: string; intro: string; children: ReactNode }) {
  return (
    <DemoCanvas title={property} intro={intro}>
      <GradientGuidance property={property} />
      {children}
    </DemoCanvas>
  );
}

// Per-property demos: each renders above its property's reference list. The
// gradient utilities compose from independent direction, color-stop, and
// stop-position classes that stack instead of overwriting.

// Every gradient needs at least two color stops (`bg-from:` / `bg-to:`, optional
// `bg-via:`) to be visible — see the gradient-stops page. These type pages pair
// each geometry variant with stops so the effect actually shows.

export function BgLinearDemo() {
  return (
    <GradientCanvas property="bg-linear" intro="Linear gradient — colors blend along a straight line. The direction is a side/corner keyword (`bg-linear-to:`) or a numeric angle (`bg-linear:<deg>`); pair with `bg-from:`/`bg-to:` color stops.">
      <DemoSection label="bg-linear  bg-from:violet-500 bg-to:pink-500" note="Bare `bg-linear` defaults to top → bottom.">
        <div className="bg-linear bg-from:violet-500 bg-to:pink-500" style={swatch}>
          default ↓
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right  …" note="`bg-linear-to:` aims the line at a side — here, left → right.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:pink-500" style={swatch}>
          to right →
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:bottom-right  …" note="The direction can be a corner, not just a side.">
        <div className="bg-linear-to:bottom-right bg-from:cyan-500 bg-to:indigo-800" style={swatch}>
          to bottom-right ↘
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:45  …" note="A numeric angle (degrees) sets the exact direction — 45° points up-and-to-the-right.">
        <div className="bg-linear:45 bg-from:amber-400 bg-to:pink-500" style={swatch}>
          angle 45°
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:135  …" note="135° points down-and-to-the-right.">
        <div className="bg-linear:135 bg-from:cyan-500 bg-to:violet-600" style={swatch}>
          angle 135°
        </div>
      </DemoSection>

      <DemoSection label="bg-linear-to:right  bg-via:cyan-500  …" note="A `bg-via:` middle stop blends through a third color.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-via:cyan-500 bg-to:pink-500" style={swatch}>
          from → via → to
        </div>
      </DemoSection>

      <DemoSection label="bg-linear:oklch  …" note="An interpolation keyword (`bg-linear:oklch`) blends in a wider gamut for a more even color path than the sRGB default.">
        <div className="bg-linear-to:right bg-linear:oklch bg-from:cyan-500 bg-to:pink-500" style={swatch}>
          oklch interpolation
        </div>
      </DemoSection>
    </GradientCanvas>
  );
}

export function BgRadialDemo() {
  return (
    <GradientCanvas property="bg-radial" intro="Radial gradient — colors blend outward from a center point. `bg-radial:` sets the shape (circle/ellipse) or size (closest-side, farthest-corner, …); `bg-radial-at:` anchors the center.">
      <DemoSection label="bg-radial  bg-from:violet-500 bg-to:indigo-800" note="Bare `bg-radial` is an ellipse reaching the farthest corner, centered.">
        <div className="bg-radial bg-from:violet-500 bg-to:indigo-800" style={swatch}>
          default ellipse
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle  …" note="`circle` forces a perfectly round gradient instead of stretching to the box.">
        <div className="bg-radial:circle bg-from:amber-400 bg-to:pink-600" style={swatch}>
          circle
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:closest-side  …" note="A size keyword controls how far the gradient reaches — `closest-side` ends at the nearest edge.">
        <div className="bg-radial:closest-side bg-from:cyan-500 bg-to:indigo-800" style={swatch}>
          closest-side
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle  bg-radial-at:top-left  …" note="`bg-radial-at:` moves the center — here to the top-left corner.">
        <div className="bg-radial:circle bg-radial-at:top-left bg-from:amber-400 bg-to:pink-600" style={swatch}>
          at top-left
        </div>
      </DemoSection>

      <DemoSection label="bg-radial:circle  bg-radial-at:bottom-right  …" note="The same circle anchored at the opposite corner.">
        <div className="bg-radial:circle bg-radial-at:bottom-right bg-from:cyan-500 bg-to:indigo-800" style={swatch}>
          at bottom-right
        </div>
      </DemoSection>

      <DemoSection label="bg-from:amber-300 bg-to:transparent" note="Fading to `transparent` makes a soft spotlight over whatever is behind.">
        <div className="bg-radial:circle bg-radial-at:center bg-from:amber-300 bg-to:transparent" style={{ ...swatch, backgroundColor: "#1e1b4b" }}>
          spotlight
        </div>
      </DemoSection>
    </GradientCanvas>
  );
}

export function BgConicDemo() {
  return (
    <GradientCanvas property="bg-conic" intro="Conic gradient — colors sweep around a center point like a clock. `bg-conic:<deg>` rotates where the sweep starts; `bg-conic-at:` anchors the center.">
      <DemoSection label="bg-conic  bg-from:violet-500 bg-via:cyan-500 bg-to:pink-500" note="Bare `bg-conic` sweeps clockwise starting from the top (0°), centered.">
        <div className="bg-conic bg-from:violet-500 bg-via:cyan-500 bg-to:pink-500" style={swatch}>
          default sweep
        </div>
      </DemoSection>

      <DemoSection label="bg-conic:90  …" note="A numeric start angle rotates where the sweep begins — 90° starts from the right.">
        <div className="bg-conic:90 bg-from:violet-500 bg-via:cyan-500 bg-to:pink-500" style={swatch}>
          start 90°
        </div>
      </DemoSection>

      <DemoSection label="bg-conic-at:top-left  …" note="`bg-conic-at:` moves the pivot off-center, here to the top-left.">
        <div className="bg-conic bg-conic-at:top-left bg-from:violet-500 bg-via:cyan-500 bg-to:pink-500" style={swatch}>
          at top-left
        </div>
      </DemoSection>

      <DemoSection label="bg-from:amber-400 bg-via:pink-500 bg-to:indigo-800" note="Different palette — the from color reappears at the end of the sweep, so a seam shows unless the first and last colors match.">
        <div className="bg-conic bg-from:amber-400 bg-via:pink-500 bg-to:indigo-800" style={swatch}>
          warm sweep
        </div>
      </DemoSection>
    </GradientCanvas>
  );
}

export function BgFromDemo() {
  return (
    <GradientCanvas property="bg-from" intro="The start color stop — where the gradient begins. `bg-from:<color>` sets the color (with optional `/NN` opacity); `bg-from-position:` moves where it sits.">
      <DemoSection label="bg-from:violet-500  bg-to:pink-500" note="The from color anchors the start of the blend.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:pink-500" style={swatch}>
          from violet
        </div>
      </DemoSection>

      <DemoSection label="bg-from:transparent  …" note="Starting from `transparent` fades the gradient in from nothing — useful over a background.">
        <div className="bg-linear-to:right bg-from:transparent bg-to:violet-500" style={{ ...swatch, backgroundColor: "#1e1b4b" }}>
          transparent → solid
        </div>
      </DemoSection>

      <DemoSection label="bg-from:violet-500/50  …" note="A `/NN` suffix sets the stop's opacity (here 50%).">
        <div className="bg-linear-to:right bg-from:violet-500/50 bg-to:pink-500" style={{ ...swatch, backgroundColor: "#1e1b4b" }}>
          50% opacity start
        </div>
      </DemoSection>

      <DemoSection label="bg-from:$brand|#7c3aed  …" note="A CSS variable can provide the color; the `|` fallback keeps the gradient visible when `--brand` is not set.">
        <div className="bg-linear-to:right bg-from:$brand|#7c3aed bg-to:pink-500" style={swatch}>
          var fallback
        </div>
      </DemoSection>

      <DemoSection label="bg-from-position:25%  …" note="Pushing the start stop in to 25% holds solid violet across the first quarter, then blends.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-from-position:25% bg-to:pink-500" style={swatch}>
          from @ 25%
        </div>
      </DemoSection>

      <DemoSection label="bg-from-position:[10px]  …" note="Bracket values pass through exact CSS, useful when the stop needs a length instead of a percentage.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-from-position:[10px] bg-to:pink-500" style={swatch}>
          from @ 10px
        </div>
      </DemoSection>
    </GradientCanvas>
  );
}

export function BgViaDemo() {
  return (
    <GradientCanvas property="bg-via" intro="The optional middle color stop — adding `bg-via:` makes a three-color gradient. `bg-via-position:` slides it along the axis.">
      <DemoSection label="bg-from:violet-500  bg-via:cyan-500  bg-to:pink-500" note="The via color sits in the middle, so the blend passes through a third color.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-via:cyan-500 bg-to:pink-500" style={swatch}>
          from → via → to
        </div>
      </DemoSection>

      <DemoSection label="bg-via:$accent|#22d3ee  …" note="CSS variable fallback works for the middle stop too, keeping theme-driven gradients predictable.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-via:$accent|#22d3ee bg-to:pink-500" style={swatch}>
          via var fallback
        </div>
      </DemoSection>

      <DemoSection label="bg-via:[color-mix(in_oklab,#22d3ee_70%,white)]  …" note="Bracket syntax allows a complete CSS color function; underscores become spaces inside the emitted value.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-via:[color-mix(in_oklab,#22d3ee_70%,white)] bg-to:pink-500" style={swatch}>
          mixed via stop
        </div>
      </DemoSection>

      <DemoSection label="bg-via-position:25%  …" note="Pulls the via stop in to 25%, so the cyan band sits near the start.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-via:cyan-500 bg-via-position:25% bg-to:pink-500" style={swatch}>
          via @ 25%
        </div>
      </DemoSection>

      <DemoSection label="bg-via-position:75%  …" note="Pushes the via stop out to 75%, so the cyan band sits near the end.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-via:cyan-500 bg-via-position:75% bg-to:pink-500" style={swatch}>
          via @ 75%
        </div>
      </DemoSection>

      <DemoSection label="bg-via-position:$stop|50%  …" note="A variable fallback lets a theme or component move the middle stop while keeping a clear default.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-via:cyan-500 bg-via-position:$stop|50% bg-to:pink-500" style={swatch}>
          via var position
        </div>
      </DemoSection>
    </GradientCanvas>
  );
}

export function BgToDemo() {
  return (
    <GradientCanvas property="bg-to" intro="The end color stop — where the gradient finishes. `bg-to:<color>` sets the color; `bg-to-position:` moves where it sits.">
      <DemoSection label="bg-from:violet-500  bg-to:pink-500" note="The to color anchors the end of the blend.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:pink-500" style={swatch}>
          to pink
        </div>
      </DemoSection>

      <DemoSection label="bg-to:transparent  …" note="Ending at `transparent` fades the gradient out to nothing.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:transparent" style={{ ...swatch, backgroundColor: "#1e1b4b" }}>
          solid → transparent
        </div>
      </DemoSection>

      <DemoSection label="bg-to:[rebeccapurple]  …" note="Bracket syntax accepts a named CSS color that is not part of the TeaCSS palette.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:[rebeccapurple]" style={swatch}>
          arbitrary color
        </div>
      </DemoSection>

      <DemoSection label="bg-to:$surface|transparent  …" note="When the variable is missing, the fallback color still makes the final stop explicit.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:$surface|transparent" style={{ ...swatch, backgroundColor: "#1e1b4b" }}>
          variable end stop
        </div>
      </DemoSection>

      <DemoSection label="bg-to-position:50%  …" note="Pulling the end stop in to 50% reaches solid pink by the middle, then holds it.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:pink-500 bg-to-position:50%" style={swatch}>
          to @ 50%
        </div>
      </DemoSection>

      <DemoSection label="bg-to-position:100%  …" note="The end stop reaches the far edge — a full-width blend.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:pink-500 bg-to-position:100%" style={swatch}>
          to @ 100%
        </div>
      </DemoSection>

      <DemoSection label="bg-to-position:[calc(100%-1rem)]  …" note="Arbitrary calc values work for precise offsets; TeaCSS restores the spacing in the emitted CSS.">
        <div className="bg-linear-to:right bg-from:violet-500 bg-to:pink-500 bg-to-position:[calc(100%-1rem)]" style={swatch}>
          to @ calc()
        </div>
      </DemoSection>
    </GradientCanvas>
  );
}
