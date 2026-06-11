import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

export function ScreenReadersDemo() {
  return (
    <DemoCanvas title="Accessibility" intro="Screen-reader utilities hide or reveal content for assistive technology without affecting visual layout.">
      <DemoSection label="sr:only" note="Hidden visually, still present in the accessibility tree.">
        <p style={{ margin: 0, lineHeight: 1.6 }}>
          <span className="sr:only">Screen reader only: </span>
          <strong className="code">Published</strong>
        </p>
      </DemoSection>

      <DemoSection label="sr:only (in a control)" note="A hidden prefix gives the button extra context for screen readers.">
        <button
          data-recipe="button"
          type="button"
          style={{ justifySelf: "start", padding: "10px 14px", border: "1px solid #a1a1aa", borderRadius: 6, background: "#f4f4f5", color: "#18181b", font: "inherit" }}
        >
          <span className="sr:only">Open account settings: </span>
          Edit profile
        </button>
      </DemoSection>

      <DemoSection label="sr:only sr:visible" note="sr:visible resets sr:only — useful for checking the reset rule while developing the preset.">
        <p className="sr:only sr:visible" style={{ margin: 0, lineHeight: 1.6 }}>
          This line applies sr:only first and sr:visible after it.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
