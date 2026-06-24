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

export function ContainDemo() {
  return (
    <DemoCanvas title="contain" intro="Promises a subtree is independent so the engine can skip work elsewhere — layout, paint, content, and content-visibility. No visible change.">
      <DemoSection label="contain:layout" note="Promises the subtree's layout is independent of the rest of the page, so the browser can skip re-laying-out siblings. No visible change.">
        <div className="contain:layout" style={frame}>
          layout-contained subtree
        </div>
      </DemoSection>

      <DemoSection label="contain:paint" note="Clips painting to the element's box and skips painting it when fully off-screen. No visible change here.">
        <div className="contain:paint" style={frame}>
          paint-contained subtree
        </div>
      </DemoSection>

      <DemoSection label="contain:content" note="Shorthand for layout + paint + style containment — a self-contained rendering boundary. No visible change.">
        <div className="contain:content" style={frame}>
          content-contained subtree
        </div>
      </DemoSection>

      <DemoSection label="content-vis:auto" note="Skips rendering work for off-screen content until it scrolls near the viewport — a big win for long pages. No visible change.">
        <div className="content-vis:auto" style={frame}>
          visibility-optimized block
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
