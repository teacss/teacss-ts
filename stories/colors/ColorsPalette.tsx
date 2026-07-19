import { type CSSProperties, type ReactNode, useState } from "react";
import { colors } from "../../packages-presets/preset-standard/src/themes/colors";
import { modes } from "../../packages-presets/preset-standard/src/themes/modes";
import { PropertyIntro } from "../_shared/DemoCanvas";

// A Radix-style color reference (radix-ui.com/colors): every named family as a
// 12-step row, rendered from the palette source. Light/dark is driven by the
// Storybook theme toolbar and passed in as `dark`.

const STEPS = ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;

const BANDS = [
  { label: "Backgrounds", span: 2 },
  { label: "Interactive", span: 3 },
  { label: "Borders", span: 3 },
  { label: "Solid", span: 2 },
  { label: "Text", span: 2 },
] as const;

// Family order exactly as on radix-ui.com/colors.
const FAMILIES = ["gray", "mauve", "slate", "sage", "olive", "sand", "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "bronze", "gold", "brown", "orange", "amber", "yellow", "lime", "mint", "sky"];

const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

type Ramp = Record<string, string>;
type Tone = {
  background: string;
  stickyBackground: string;
  foreground: string;
  muted: string;
  faint: string;
  hairline: string;
};

const toneFor = (dark: boolean): Tone => ({
  background: dark ? "#0a0a0b" : "transparent",
  stickyBackground: dark ? "#0a0a0b" : "#fff",
  foreground: dark ? "#ededee" : "#18181b",
  muted: dark ? "color-mix(in oklab, #fff 62%, transparent)" : "color-mix(in oklab, #000 55%, transparent)",
  faint: dark ? "color-mix(in oklab, #fff 42%, transparent)" : "color-mix(in oklab, #000 42%, transparent)",
  hairline: dark ? "color-mix(in oklab, #fff 12%, transparent)" : "color-mix(in oklab, #000 10%, transparent)",
});

const rampOf = (family: string, dark: boolean): Ramp => {
  const light = (colors as Record<string, Ramp>)[family] ?? {};
  return dark ? ((modes.dark.colors as Record<string, Ramp>)[family] ?? light) : light;
};

function textColorForStep(step: string) {
  return Number(step) >= 600 ? "#fff" : "#18181b";
}

export async function copyToken(text: string, onCopied: (text: string) => void, writeText: (text: string) => Promise<void> | void = (value) => navigator.clipboard?.writeText(value)) {
  onCopied(text);
  try {
    await writeText(text);
  } catch {}
}

function CompactHeader({ tone, title, note, aside }: { tone: Tone; title: string; note: ReactNode; aside?: ReactNode }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "end", flexWrap: "wrap" }}>
      <div style={{ display: "grid", gap: 3 }}>
        <h3 style={{ margin: 0, fontSize: 13, fontWeight: 650, color: tone.foreground }}>{title}</h3>
        <p style={{ margin: 0, color: tone.muted, fontSize: 12.5, lineHeight: 1.5, maxWidth: "72ch" }}>{note}</p>
      </div>
      {aside ? <span style={{ fontFamily: mono, fontSize: 11.5, color: tone.faint, whiteSpace: "nowrap" }}>{aside}</span> : null}
    </div>
  );
}

function PaletteGrid({ dark, tone, copiedToken, onCopied }: { dark: boolean; tone: Tone; copiedToken: string; onCopied: (token: string) => void }) {
  const grid: CSSProperties = { display: "grid", gridTemplateColumns: "76px repeat(12, minmax(40px, 1fr))", gap: 4, alignItems: "stretch", minWidth: 620 };
  const bandHead: CSSProperties = { fontFamily: sans, fontSize: 11, fontWeight: 650, color: tone.faint, padding: "0 0 5px", borderBottom: `1px solid ${tone.hairline}` };
  const numHead: CSSProperties = { fontFamily: mono, fontSize: 10.5, color: tone.faint, textAlign: "center", padding: "3px 0 2px" };
  const famLabel: CSSProperties = { position: "sticky", left: 0, zIndex: 1, background: tone.stickyBackground, fontFamily: mono, fontSize: 12, color: tone.muted, display: "flex", alignItems: "center", justifyContent: "flex-end", textAlign: "right", padding: "0 8px 0 0", whiteSpace: "nowrap" };
  const swatch: CSSProperties = { minHeight: 34, border: `1px solid ${tone.hairline}`, padding: 0, cursor: "copy", display: "grid", placeItems: "center", fontFamily: mono, fontSize: 10.5, lineHeight: 1 };

  return (
    <section style={{ display: "grid", gap: 10, minWidth: 0 }} aria-label="palette matrix">
      <CompactHeader tone={tone} title="Palette matrix" note="Every named family is shown in source order." aside={copiedToken ? `copied ${copiedToken}` : undefined} />
      <div style={{ width: "100%", minWidth: 0, overflowX: "auto", overflowY: "hidden", paddingBottom: 1 }}>
        <div style={grid}>
          <div style={famLabel} />
          {BANDS.map((band) => (
            <div key={band.label} style={{ ...bandHead, gridColumn: `span ${band.span}` }}>
              {band.label}
            </div>
          ))}
          <div style={famLabel} />
          {STEPS.map((step) => (
            <div key={step} style={numHead}>
              {step}
            </div>
          ))}
          {FAMILIES.flatMap((family) => {
            const ramp = rampOf(family, dark);
            return [
              <div key={`${family}-label`} style={famLabel}>
                {family}
              </div>,
              ...STEPS.map((step) => {
                const value = ramp[step] ?? "transparent";
                const cls = `bg-color:${family}-${step}`;
                return (
                  <button key={`${family}-${step}`} type="button" title={`${cls} -> ${value}`} onClick={() => void copyToken(cls, onCopied)} aria-label={`Copy ${cls}`} data-token={cls} style={{ ...swatch, background: value, color: textColorForStep(step) }}>
                    {step}
                  </button>
                );
              }),
            ];
          })}
        </div>
      </div>
    </section>
  );
}

export function ColorsPalette({ dark = false }: { dark?: boolean }) {
  const [copiedToken, setCopiedToken] = useState("");
  const tone = toneFor(dark);

  return (
    <section style={{ display: "grid", gap: 20, fontFamily: sans, color: tone.foreground, width: "100%", minWidth: 0, background: tone.background, padding: "8px 0 0" }}>
      <PropertyIntro
        title="palette"
        intro={
          <>
            TeaCSS provides 31 named color families with 12 purpose-oriented steps each. Reuse the same family-step token after any color property prefix, and choose a step by its intended role rather than by memorizing a hex value. Color values follow the{" "}
            <a href="https://www.w3.org/TR/css-color-4/" target="_blank" rel="noreferrer">
              W3C CSS Color specification
            </a>
            .
          </>
        }
      />
      <PaletteGrid dark={dark} tone={tone} copiedToken={copiedToken} onCopied={setCopiedToken} />
    </section>
  );
}
