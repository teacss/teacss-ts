import type { ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { GuidedBorderSection } from "./BordersDemo";

// A gradient border needs a width — `border-width:4` here. The interior stays
// transparent; the gradient paints the 4px border. (border-image ignores
// border-radius, so these stay square.) Stops are `border-from:` / `-via:` / `-to:`.
const box = { width: 200, height: 56, display: "grid", placeItems: "center", fontFamily: "ui-monospace, monospace", fontSize: 12, color: "color-mix(in oklab, currentColor 60%, transparent)" } as const;

function GradientBorderCanvas({ property, intro, children }: { property: string; intro: string; children: ReactNode }) {
  return (
    <DemoCanvas title={property} intro={intro}>
      <GuidedBorderSection property={property} label={`${property}:`} note="Each generated gradient-border token is listed here with a plain-English effect; hover a token to inspect the emitted border-image CSS.">
        {children}
      </GuidedBorderSection>
    </DemoCanvas>
  );
}

export function BorderLinearDemo() {
  return (
    <GradientBorderCanvas
      property="border-linear"
      intro="A linear-gradient border. The direction is a side/corner keyword (`border-linear-to:`) or a numeric angle (`border-linear:<deg>`); pair with a width (`border-width:` / `border`) and `border-from:`/`border-to:` stops. These use CSS `border-image`, so the border stays square even if the element has a radius."
    >
      <DemoSection label="border-width:4  border-linear  from:violet-500 → to:pink-500" note="Bare `border-linear` runs top → bottom.">
        <div className="border-width:4 border-linear border-from:violet-500 border-to:pink-500" style={box}>
          default ↓
        </div>
      </DemoSection>
      <DemoSection label="border-linear-to:right  …" note="`border-linear-to:` aims the line at a side — left → right.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:pink-500" style={box}>
          to right →
        </div>
      </DemoSection>
      <DemoSection label="border-linear-to:bottom-right  …" note="Corner keywords work too, so the border gradient can move diagonally.">
        <div className="border-width:4 border-linear-to:bottom-right border-from:cyan-500 border-to:indigo-800" style={box}>
          bottom-right
        </div>
      </DemoSection>
      <DemoSection label="border-linear:45  …" note="A numeric angle sets the exact direction.">
        <div className="border-width:4 border-linear:45 border-from:amber-400 border-to:pink-500" style={box}>
          angle 45°
        </div>
      </DemoSection>
      <DemoSection label="border-via:cyan-500  (three-stop)" note="A `border-via:` middle stop blends through a third color.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-via:cyan-500 border-to:pink-500" style={box}>
          from → via → to
        </div>
      </DemoSection>
      <DemoSection label="border-linear:oklch  …" note="Interpolation keywords choose how colors blend; `oklch` gives a more even color path than the default sRGB blend.">
        <div className="border-width:4 border-linear-to:right border-linear:oklch border-from:cyan-500 border-to:pink-500" style={box}>
          oklch
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}

export function BorderRadialDemo() {
  return (
    <GradientBorderCanvas property="border-radial" intro="A radial-gradient border. `border-radial:` sets shape/size; `border-radial-at:` anchors the center.">
      <DemoSection label="border-radial  from:violet-500 → to:indigo-800" note="Bare radial radiates outward from the center.">
        <div className="border-width:4 border-radial border-from:violet-500 border-to:indigo-800" style={box}>
          radial
        </div>
      </DemoSection>
      <DemoSection label="border-radial:circle  …" note="`circle` forces a round reach.">
        <div className="border-width:4 border-radial:circle border-from:amber-400 border-to:pink-600" style={box}>
          circle
        </div>
      </DemoSection>
      <DemoSection label="border-radial:closest-side  …" note="Size keywords control how far the radial gradient reaches before the final color takes over.">
        <div className="border-width:4 border-radial:closest-side border-from:cyan-500 border-to:indigo-800" style={box}>
          closest-side
        </div>
      </DemoSection>
      <DemoSection label="border-radial-at:top-left  …" note="`border-radial-at:` moves the center to a corner.">
        <div className="border-width:4 border-radial:circle border-radial-at:top-left border-from:cyan-500 border-to:indigo-800" style={box}>
          at top-left
        </div>
      </DemoSection>
      <DemoSection label="border-radial-at:bottom-right  …" note="Moving the center changes where the strongest part of the border gradient starts.">
        <div className="border-width:4 border-radial:circle border-radial-at:bottom-right border-from:amber-400 border-to:pink-600" style={box}>
          bottom-right
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}

export function BorderConicDemo() {
  return (
    <GradientBorderCanvas property="border-conic" intro="A conic-gradient border. `border-conic:<deg>` rotates the start; `border-conic-at:` moves the center.">
      <DemoSection label="border-conic  from → via → to" note="Bare conic sweeps clockwise from the top.">
        <div className="border-width:4 border-conic border-from:violet-500 border-via:cyan-500 border-to:pink-500" style={box}>
          conic
        </div>
      </DemoSection>
      <DemoSection label="border-conic:90  …" note="A start angle rotates where the sweep begins.">
        <div className="border-width:4 border-conic:90 border-from:violet-500 border-via:cyan-500 border-to:pink-500" style={box}>
          start 90°
        </div>
      </DemoSection>
      <DemoSection label="border-conic-at:top-left  …" note="`border-conic-at:` pivots the sweep off-center.">
        <div className="border-width:4 border-conic border-conic-at:top-left border-from:amber-400 border-via:pink-500 border-to:indigo-800" style={box}>
          at top-left
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}

export function BorderFromDemo() {
  return (
    <GradientBorderCanvas property="border-from" intro="The start color stop of a gradient border. `border-from:<color>` (with optional `/NN` opacity); `border-from-position:` moves where it sits.">
      <DemoSection label="border-from:violet-500  →  border-to:pink-500" note="The from color anchors the start of the blend.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:pink-500" style={box}>
          from violet
        </div>
      </DemoSection>
      <DemoSection label="border-from:transparent  …" note="Starting from `transparent` fades the border in from nothing.">
        <div className="border-width:4 border-linear-to:right border-from:transparent border-to:violet-500" style={box}>
          transparent → solid
        </div>
      </DemoSection>
      <DemoSection label="border-from:violet-500/50  …" note="A `/NN` suffix makes the stop partially transparent, here at 50% opacity.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500/50 border-to:pink-500" style={box}>
          50% opacity
        </div>
      </DemoSection>
      <DemoSection label="border-from:$brand|#7c3aed  …" note="CSS variable fallback keeps the border visible when the theme variable is not defined.">
        <div className="border-width:4 border-linear-to:right border-from:$brand|#7c3aed border-to:pink-500" style={box}>
          var fallback
        </div>
      </DemoSection>
      <DemoSection label="border-from-position:25%  …" note="Pushing the start stop to 25% holds the from color across the first quarter.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-from-position:25% border-to:pink-500" style={box}>
          from @ 25%
        </div>
      </DemoSection>
      <DemoSection label="border-from-position:[10px]  …" note="Bracket values pass through exact CSS, useful when a stop needs a length instead of a percentage.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-from-position:[10px] border-to:pink-500" style={box}>
          from @ 10px
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}

export function BorderViaDemo() {
  return (
    <GradientBorderCanvas property="border-via" intro="The optional middle color stop — adding `border-via:` makes a three-color gradient border. `border-via-position:` slides it along.">
      <DemoSection label="border-from:violet-500  border-via:cyan-500  border-to:pink-500" note="The via color sits in the middle.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-via:cyan-500 border-to:pink-500" style={box}>
          from → via → to
        </div>
      </DemoSection>
      <DemoSection label="border-via:$accent|#22d3ee  …" note="Theme variables can drive the middle stop; the fallback is the visible default.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-via:$accent|#22d3ee border-to:pink-500" style={box}>
          via fallback
        </div>
      </DemoSection>
      <DemoSection label="border-via:[color-mix(in_oklab,#22d3ee_70%,white)]  …" note="Arbitrary CSS color functions work in brackets; underscores become spaces in the emitted CSS.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-via:[color-mix(in_oklab,#22d3ee_70%,white)] border-to:pink-500" style={box}>
          mixed via
        </div>
      </DemoSection>
      <DemoSection label="border-via-position:25%  …" note="Pulls the via stop toward the start.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-via:cyan-500 border-via-position:25% border-to:pink-500" style={box}>
          via @ 25%
        </div>
      </DemoSection>
      <DemoSection label="border-via-position:75%  …" note="Pushes the via stop toward the end.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-via:cyan-500 border-via-position:75% border-to:pink-500" style={box}>
          via @ 75%
        </div>
      </DemoSection>
      <DemoSection label="border-via-position:$stop|50%  …" note="A variable fallback lets a component move the middle stop while preserving a readable default.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-via:cyan-500 border-via-position:$stop|50% border-to:pink-500" style={box}>
          via var position
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}

export function BorderToDemo() {
  return (
    <GradientBorderCanvas property="border-to" intro="The end color stop of a gradient border. `border-to:<color>`; `border-to-position:` moves where it sits.">
      <DemoSection label="border-from:violet-500  →  border-to:pink-500" note="The to color anchors the end of the blend.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:pink-500" style={box}>
          to pink
        </div>
      </DemoSection>
      <DemoSection label="border-to:transparent  …" note="Ending at `transparent` fades the border out.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:transparent" style={box}>
          solid → transparent
        </div>
      </DemoSection>
      <DemoSection label="border-to:[rebeccapurple]  …" note="Bracket syntax accepts CSS named colors that are outside the TeaCSS palette.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:[rebeccapurple]" style={box}>
          arbitrary color
        </div>
      </DemoSection>
      <DemoSection label="border-to:$surface|transparent  …" note="A fallback color keeps the end stop explicit when the variable is missing.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:$surface|transparent" style={box}>
          variable end
        </div>
      </DemoSection>
      <DemoSection label="border-to-position:50%  …" note="Pulling the end stop to 50% reaches the to color by the middle.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:pink-500 border-to-position:50%" style={box}>
          to @ 50%
        </div>
      </DemoSection>
      <DemoSection label="border-to-position:[calc(100%-1rem)]  …" note="Arbitrary calc values work for precise offsets; TeaCSS restores the spacing in the emitted CSS.">
        <div className="border-width:4 border-linear-to:right border-from:violet-500 border-to:pink-500 border-to-position:[calc(100%-1rem)]" style={box}>
          to @ calc()
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}
