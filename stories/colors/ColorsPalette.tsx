import { type CSSProperties, useEffect, useState } from "react";
import { colors } from "../../packages-presets/preset-standard/src/themes/colors";
import { modes } from "../../packages-presets/preset-standard/src/themes/modes";

// A Radix-style color reference (radix-ui.com/colors): every named family as a
// 12-step row, rendered from the palette source. Light/dark follows the Storybook
// toolbar theme toggle (addon-themes). Steps are the semantic numbers (v00.32):
// the column header spells out each band. Click a swatch to copy its `bg-color:<family>-<step>`.

const STEPS = ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;

// Semantic bands across the 12 steps (Radix usage scale), each spanning its columns.
const BANDS: { label: string; span: number }[] = [
  { label: "Backgrounds", span: 2 }, // 100 150
  { label: "Interactive", span: 3 }, // 200 300 400
  { label: "Borders", span: 3 }, //     500 600 700
  { label: "Solid", span: 2 }, //       800 850
  { label: "Text", span: 2 }, //        900 950
];

// Family sections, mirroring Radix's grouping (grays · colors · bright · metals).
const SECTIONS: { label: string; families: string[] }[] = [
  { label: "Grays", families: ["gray", "mauve", "slate", "sage", "olive", "sand"] },
  { label: "Colors", families: ["tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "orange"] },
  { label: "Bright", families: ["sky", "mint", "lime", "yellow", "amber"] },
  { label: "Metals", families: ["brown", "bronze", "gold"] },
];

const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

type Ramp = Record<string, string>;
const lightOf = (f: string): Ramp => (colors as Record<string, Ramp>)[f] ?? {};
const darkOf = (f: string): Ramp => (modes.dark.colors as Record<string, Ramp>)[f] ?? lightOf(f);

const copy = (text: string) => () => {
  try {
    navigator.clipboard?.writeText(text);
  } catch {}
};

// Follow the Storybook theme toggle (@storybook/addon-themes `withThemeByClassName`,
// which sets `class="dark"` / `"light"` on <html>). Reactive via a class observer.
function useDarkTheme(): boolean {
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const el = document.documentElement;
    const update = () => setDark(el.classList.contains("dark"));
    update();
    const obs = new MutationObserver(update);
    obs.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

function Grid({ dark }: { dark: boolean }) {
  const fg = dark ? "#e9e9ea" : "#1a1a1a";
  const muted = dark ? "color-mix(in oklab, #fff 50%, transparent)" : "color-mix(in oklab, #000 48%, transparent)";
  const hairline = dark ? "color-mix(in oklab, #fff 12%, transparent)" : "color-mix(in oklab, #000 9%, transparent)";
  const surface = dark ? "#111113" : "#ffffff";

  const grid: CSSProperties = { display: "grid", gridTemplateColumns: "64px repeat(12, minmax(0, 1fr))", gap: 0, alignItems: "stretch" };
  const cornerHead: CSSProperties = { fontFamily: sans, fontSize: 11, fontWeight: 600, color: muted, display: "flex", alignItems: "flex-end", padding: "0 6px 4px 0" };
  const bandHead: CSSProperties = { fontFamily: sans, fontSize: 11, fontWeight: 600, color: muted, padding: "0 0 4px", borderBottom: `1px solid ${hairline}` };
  const numHead: CSSProperties = { fontFamily: mono, fontSize: 10.5, color: muted, textAlign: "center", padding: "5px 0" };
  const famLabel: CSSProperties = { fontFamily: mono, fontSize: 12, color: fg, display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "0 8px 0 0", whiteSpace: "nowrap" };

  return (
    <div style={{ background: surface, color: fg, borderRadius: 10, border: `1px solid ${hairline}`, padding: 16, display: "grid", gap: 8 }}>
      <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 600, color: muted, letterSpacing: "0.04em", textTransform: "uppercase" }}>{dark ? "Dark" : "Light"}</div>
      <div style={grid}>
        {/* band header */}
        <div style={cornerHead} />
        {BANDS.map((b) => (
          <div key={b.label} style={{ ...bandHead, gridColumn: `span ${b.span}` }}>
            {b.label}
          </div>
        ))}
        {/* step-number header */}
        <div />
        {STEPS.map((s) => (
          <div key={s} style={numHead}>
            {s}
          </div>
        ))}
        {/* family rows */}
        {SECTIONS.flatMap((section) =>
          section.families.map((family) => {
            const ramp = dark ? darkOf(family) : lightOf(family);
            return [
              <div key={`${family}-label`} style={famLabel}>
                {family}
              </div>,
              ...STEPS.map((step) => {
                const value = ramp[step] ?? "transparent";
                const cls = `bg-color:${family}-${step}`;
                return <button key={`${family}-${step}`} type="button" title={`${cls}  →  ${value}`} onClick={copy(cls)} aria-label={cls} style={{ background: value, height: 34, border: "none", padding: 0, cursor: "copy", display: "block" }} />;
              }),
            ];
          }),
        )}
      </div>
    </div>
  );
}

export function ColorsPalette() {
  // Light/dark follows the Storybook toolbar theme toggle (addon-themes).
  const dark = useDarkTheme();
  return (
    <section style={{ display: "grid", gap: 18, fontFamily: sans, color: dark ? "#e9e9ea" : "#18181b", maxWidth: 980, background: dark ? "#0a0a0b" : "#fcfcfc", padding: 22, borderRadius: 14, border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)"}` }}>
      <header style={{ display: "grid", gap: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em" }}>Colors</h2>
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: "color-mix(in oklab, currentColor 55%, transparent)", maxWidth: "64ch" }}>
          The named palette (Radix UI ramps, OKLCH). Each family is a 12-step scale whose number encodes its role — <code style={{ fontFamily: mono }}>100/150</code> backgrounds, <code style={{ fontFamily: mono }}>200/300/400</code> interactive, <code style={{ fontFamily: mono }}>500/600/700</code> borders,{" "}
          <code style={{ fontFamily: mono }}>800/850</code> solid, <code style={{ fontFamily: mono }}>900/950</code> text. Use via <code style={{ fontFamily: mono }}>bg-color:red-500</code> / <code style={{ fontFamily: mono }}>text-color:slate-950</code>. Click a swatch to copy its class. Toggle the toolbar theme to
          switch light / dark.
        </p>
      </header>
      <Grid dark={dark} />
    </section>
  );
}
