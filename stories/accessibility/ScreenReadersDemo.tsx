import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

// Per-property demos: each renders above its property's reference table.

export function ScreenReaderDemo() {
  return (
    <DemoCanvas title="screen-reader" intro="Hide content visually while keeping it for assistive technology, and reset that hiding.">
      <DemoSection label="sr:only" note="Visually hidden but still read by screen readers — adds context that sighted users get from layout.">
        <p style={{ margin: 0, lineHeight: 1.6 }}>
          <span className="sr:only">Screen reader only: </span>
          <strong className="code">Published</strong>
        </p>
      </DemoSection>

      <DemoSection label="sr:only (in a control)" note="A hidden prefix gives an icon button a meaningful label for screen readers.">
        <button
          data-recipe="button"
          type="button"
          style={{ justifySelf: "start", padding: "10px 14px", border: "1px solid color-mix(in oklab, currentColor 18%, transparent)", borderRadius: 6, background: "color-mix(in oklab, currentColor 5%, transparent)", color: "inherit", font: "inherit" }}
        >
          <span className="sr:only">Open account settings: </span>
          Edit profile
        </button>
      </DemoSection>

      <DemoSection label="sr:only sr:visible" note="sr:visible resets sr:only, returning the element to the normal visual flow. Useful for skip-links that appear on focus.">
        <p className="sr:only sr:visible" style={{ margin: 0, lineHeight: 1.6 }}>
          This line applies sr:only first and sr:visible after it, so it stays visible.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ForcedColorAdjustDemo() {
  return (
    <DemoCanvas title="forced-color-adjust" intro="Opt an element out of OS high-contrast / forced-colors overrides, keeping your chosen colors.">
      <DemoSection label="forced-color-adjust:none" note="Opts the element out of Windows High Contrast / forced-colors mode, keeping your chosen colors. No visible change unless forced colors are active.">
        <div className="forced-color-adjust:none" style={{ padding: 12, borderRadius: 6, color: "#fff", background: "linear-gradient(135deg,#7c3aed,#ec4899)" }}>
          keeps this gradient even in forced-colors mode
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
