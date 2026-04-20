export function ScreenReadersDemo() {
  return (
    <main
      style={{
        display: "grid",
        gap: 24,
        maxWidth: 720,
        padding: 24,
        color: "var(--color-foreground, #18181b)",
        background: "var(--color-background, #fff)",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <section
        style={{
          display: "grid",
          gap: 10,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 24, lineHeight: 1.2 }}>Screen Readers</h1>
        <p style={{ margin: 0, lineHeight: 1.6 }}>
          The badge below includes a hidden prefix in the DOM:
          <span className="sr:only">Screen reader only: </span>
          <strong className="code">Published</strong>
        </p>
      </section>

      <section
        style={{
          display: "grid",
          gap: 12,
          padding: 16,
          border: "1px solid #d4d4d8",
          borderRadius: 8,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18, lineHeight: 1.3 }}>sr:only</h2>
        <button
          data-recipe="button"
          type="button"
          style={{
            justifySelf: "start",
            padding: "10px 14px",
            border: "1px solid #a1a1aa",
            borderRadius: 6,
            background: "#f4f4f5",
            color: "#18181b",
            font: "inherit",
          }}
        >
          <span className="sr:only">Open account settings: </span>
          Edit profile
        </button>
      </section>

      <section
        style={{
          display: "grid",
          gap: 12,
          padding: 16,
          border: "1px solid #d4d4d8",
          borderRadius: 8,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18, lineHeight: 1.3 }}>sr:visible</h2>
        <p className="sr:only sr:visible" style={{ margin: 0, lineHeight: 1.6 }}>
          This line applies sr:only first and sr:visible after it, which is useful for checking the reset rule while developing the preset.
        </p>
      </section>
    </main>
  );
}
