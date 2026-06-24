import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 12 } as const;

// A 2x2 checker upscaled, so image-rendering is visibly different.
const tinyChecker = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2' height='2'%3E%3Crect width='1' height='1' fill='%237c3aed'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%237c3aed'/%3E%3C/svg%3E\")";

// Per-property demos: each renders above its property's reference table.

export function ImageRenderingDemo() {
  return (
    <DemoCanvas title="image-rendering" intro="How the browser scales raster images — smoothing vs. preserving hard pixel edges.">
      <DemoSection label="image-rendering:pixelated" note="Upscaled image keeps hard pixel edges instead of smoothing them.">
        <div className="image-rendering:pixelated" style={{ width: 96, height: 96, backgroundImage: tinyChecker, backgroundSize: "100% 100%", borderRadius: 6 }} />
      </DemoSection>

      <DemoSection label="image-rendering:edge" note="crisp-edges: preserves contrast and edges when scaling, without the strict nearest-neighbor of pixelated.">
        <div className="image-rendering:edge" style={{ width: 96, height: 96, backgroundImage: tinyChecker, backgroundSize: "100% 100%", borderRadius: 6 }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function WillChangeDemo() {
  return (
    <DemoCanvas title="will-change" intro="Hints which properties will animate so the browser can prepare ahead of time. No visible change.">
      <DemoSection label="will-change:transform" note="Hints the browser to promote the element to its own compositing layer ahead of an animation. No visible change.">
        <div className="will-change:transform" style={{ ...frame, display: "inline-block" }}>
          promoted layer
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextRenderingDemo() {
  return (
    <DemoCanvas title="text-rendering" intro="Hints whether to optimize text for speed, legibility, or geometric precision. Subtle at best.">
      <DemoSection label="text-rendering:legibility" note="Asks the browser to prefer legibility (ligatures, kerning) over rendering speed. Subtle at best.">
        <p className="text-rendering:legibility" style={{ ...frame, margin: 0 }}>
          Affluent typography — fi fl ffi
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ImageOrientationDemo() {
  return (
    <DemoCanvas title="image-orientation" intro="Controls how the engine rotates/flips an image. from-image honors the source's EXIF orientation; an angle or flip applies a manual rotation. The visible effect needs a rotated or EXIF-tagged source — the checker here has no orientation data, so this is illustrative.">
      <DemoSection label="image-orientation:from-image" note="Respects the orientation metadata baked into the image (EXIF).">
        <div className="image-orientation:from-image" style={{ width: 96, height: 96, backgroundImage: tinyChecker, backgroundSize: "100% 100%", borderRadius: 6 }} />
      </DemoSection>
      <DemoSection label="image-orientation:[90deg_flip]" note="A manual 90° rotation plus a horizontal flip, combined via [a_b].">
        <div className="image-orientation:[90deg_flip]" style={{ width: 96, height: 96, backgroundImage: tinyChecker, backgroundSize: "100% 100%", borderRadius: 6 }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function ViewTransitionNameDemo() {
  return (
    <DemoCanvas title="view-transition-name" intro="Tags an element with a name so the View Transitions API can animate it independently between two document states. The animation happens during a cross-document/SPA transition, so this is illustrative — the name just marks the element.">
      <DemoSection label="view-transition-name:header" note="Marks this element as the 'header' transition group; a startViewTransition() then animates it independently.">
        <div className="view-transition-name:header" style={{ ...frame, display: "inline-block" }}>
          tagged: header
        </div>
      </DemoSection>
      <DemoSection label="view-transition-name:none" note="Opts the element out of being its own transition group (the default).">
        <div className="view-transition-name:none" style={{ ...frame, display: "inline-block" }}>
          untagged
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
