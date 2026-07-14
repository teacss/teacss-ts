import { type CSSProperties, type ReactNode, useState } from "react";
import { colors } from "../../packages-presets/preset-standard/src/themes/colors";
import { modes } from "../../packages-presets/preset-standard/src/themes/modes";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";

// A Radix-style color reference (radix-ui.com/colors): every named family as a
// 12-step row, rendered from the palette source. Light/dark is driven by the
// Storybook theme toolbar and passed in as `dark`.

const STEPS = ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;

const BANDS = [
  { label: "Backgrounds", range: "100 / 150", span: 2, example: "bg-color:gray-100" },
  { label: "Interactive", range: "200 / 300 / 400", span: 3, example: "bg-color:blue-300" },
  { label: "Borders", range: "500 / 600 / 700", span: 3, example: "border-color:blue-600" },
  { label: "Solid", range: "800 / 850", span: 2, example: "bg-color:red-800" },
  { label: "Text", range: "900 / 950", span: 2, example: "text-color:slate-950" },
] as const;

// Family order exactly as on radix-ui.com/colors.
const FAMILIES = ["gray", "mauve", "slate", "sage", "olive", "sand", "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "bronze", "gold", "brown", "orange", "amber", "yellow", "lime", "mint", "sky"];

const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const familyCount = FAMILIES.length;
const swatchCount = familyCount * STEPS.length;

type Ramp = Record<string, string>;
type Tone = {
  background: string;
  stickyBackground: string;
  foreground: string;
  muted: string;
  faint: string;
  hairline: string;
  panel: string;
};

const toneFor = (dark: boolean): Tone => ({
  background: dark ? "#0a0a0b" : "transparent",
  stickyBackground: dark ? "#0a0a0b" : "#fff",
  foreground: dark ? "#ededee" : "#18181b",
  muted: dark ? "color-mix(in oklab, #fff 62%, transparent)" : "color-mix(in oklab, #000 55%, transparent)",
  faint: dark ? "color-mix(in oklab, #fff 42%, transparent)" : "color-mix(in oklab, #000 42%, transparent)",
  hairline: dark ? "color-mix(in oklab, #fff 12%, transparent)" : "color-mix(in oklab, #000 10%, transparent)",
  panel: dark ? "color-mix(in oklab, #fff 4%, transparent)" : "transparent",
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

function PaletteStats({ tone }: { tone: Tone }) {
  const statRow: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8 };
  const statPill: CSSProperties = { display: "inline-flex", gap: 6, alignItems: "baseline", border: `1px solid ${tone.hairline}`, padding: "4px 8px", fontFamily: mono, fontSize: 12, color: tone.muted, background: tone.panel };
  const statValue: CSSProperties = { color: tone.foreground };

  return (
    <section style={statRow} aria-label="palette totals">
      <span style={statPill}>
        <span style={statValue}>{familyCount}</span>
        <span>families</span>
      </span>
      <span style={statPill}>
        <span style={statValue}>{STEPS.length}</span>
        <span>steps each</span>
      </span>
      <span style={statPill}>
        <span style={statValue}>{swatchCount}</span>
        <span>swatches</span>
      </span>
    </section>
  );
}

function BandGuide({ tone }: { tone: Tone }) {
  return (
    <section style={{ display: "grid", gap: 10 }} aria-label="palette usage bands">
      <CompactHeader tone={tone} title="Usage bands" note="The same 12-step bands apply across every color prefix." />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
        {BANDS.map((band) => (
          <div key={band.label} data-band={band.label} style={{ display: "grid", gap: 4, border: `1px solid ${tone.hairline}`, background: tone.panel, padding: "9px 10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
              <span style={{ fontSize: 12.5, fontWeight: 650, color: tone.foreground }}>{band.label}</span>
              <span style={{ fontFamily: mono, fontSize: 11.5, color: tone.faint, whiteSpace: "nowrap" }}>{band.range}</span>
            </div>
            <code style={{ fontFamily: mono, fontSize: 11.5, color: tone.muted, overflowWrap: "anywhere" }}>{band.example}</code>
          </div>
        ))}
      </div>
    </section>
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
  const red500 = rampOf("red", dark)["500"];
  const blue600 = rampOf("blue", dark)["600"];
  const slate100 = rampOf("slate", dark)["100"];
  const slate950 = rampOf("slate", dark)["950"];
  const sampleGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 };
  const sample: CSSProperties = { minHeight: 72, padding: 12, display: "grid", alignContent: "end", fontFamily: mono, fontSize: 12, border: `1px solid ${tone.hairline}` };
  const reference = (
    <div style={{ display: "grid", gap: 16, minWidth: 0 }}>
      <PaletteStats tone={tone} />
      <PaletteGrid dark={dark} tone={tone} copiedToken={copiedToken} onCopied={setCopiedToken} />
    </div>
  );

  return (
    <section style={{ display: "grid", gap: 20, fontFamily: sans, color: tone.foreground, width: "100%", minWidth: 0, background: tone.background, padding: "8px 0 0" }}>
      <DemoCanvasWithReference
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
        examplesNote="Learn the palette in two dimensions: the property prefix decides what is colored, while the family and numbered step choose the color and intended contrast role."
        reference={reference}
        referenceNote={`All ${swatchCount} theme tokens grouped by ${familyCount} color families and the shared 12-step usage bands. Click any swatch to copy its bg-color class.`}
      >
        <DemoSection label="bg-color:gray-100 … text-color:slate-950" note="The numbered bands have the same purpose in every family: low steps for surfaces, middle steps for interaction and borders, solid steps for fills, and high steps for text.">
          <BandGuide tone={tone} />
        </DemoSection>
        <DemoSection label="bg-color:red-500 / border-color:blue-600 / text-color:slate-950" note="Keep the family-step value and change only the property prefix. This makes one palette usable for backgrounds, borders, text, outlines, decorations, and every other color rule.">
          <div style={sampleGrid}>
            <div style={{ ...sample, color: "#18181b", background: red500 }}>bg-color:red-500</div>
            <div style={{ ...sample, borderColor: blue600 }}>border-color:blue-600</div>
            <div style={{ ...sample, color: slate950, background: slate100 }}>text-color:slate-950</div>
          </div>
        </DemoSection>
        <DemoSection label="bg-color:red-500/50" note="Append /opacity to a theme color when the same hue needs controlled transparency. The base token remains red-500; /50 applies 50% alpha.">
          <div style={{ ...sample, position: "relative", overflow: "hidden", background: "repeating-linear-gradient(45deg, #fff 0 8px, #e5e7eb 8px 16px)" }}>
            <div style={{ position: "absolute", inset: 0, background: `color-mix(in oklab, ${red500} 50%, transparent)` }} />
            <code style={{ position: "relative", color: "#18181b" }}>50% opacity</code>
          </div>
        </DemoSection>
      </DemoCanvasWithReference>
    </section>
  );
}
