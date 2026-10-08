import { PropertyIntro } from "@teacss/storybooks/standard/DemoCanvas";
import { type CSSProperties, useEffect, useState } from "react";
import { colors } from "../../../packages-presets/preset-standard/src/themes/colors";
import { modes } from "../../../packages-presets/preset-standard/src/themes/modes";

// A Radix-style color reference (radix-ui.com/colors): every named family as a
// 12-step row, rendered from the palette source. Light/dark is driven by the
// Storybook theme toolbar and passed in as `dark`.

export const STEPS = ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;

const RADIX_BANDS: readonly PaletteBand[] = [
  { label: "Backgrounds", span: 2 },
  { label: "Interactive", span: 3 },
  { label: "Borders", span: 3 },
  { label: "Solid", span: 2 },
  { label: "Text", span: 2 },
];

// Step roles are shared by every family in a group and hold in both appearances.
const NEUTRAL_ROLES: StepRoles = {
  "100": "App background",
  "150": "Subtle background: sidebar, card, striped row",
  "200": "Element background: input, secondary button",
  "300": "Hovered element background",
  "400": "Active / selected element background",
  "500": "Subtle border: non-interactive divider",
  "600": "Element border: input, card outline",
  "700": "Hovered border",
  "800": "Solid fill: neutral button, tag",
  "850": "Hovered solid fill",
  "900": "Low-contrast text: secondary, caption, placeholder",
  "950": "High-contrast text: body, heading",
};
const PRIMARY_ROLES: StepRoles = {
  "100": "Tinted background",
  "150": "Subtle tinted background: callout, selected row",
  "200": "Accent element background: badge, soft button",
  "300": "Hovered accent background",
  "400": "Active / pressed accent background",
  "500": "Subtle accent border",
  "600": "Accent element border",
  "700": "Hovered accent border",
  "800": "Brand solid fill: primary button, solid badge",
  "850": "Hovered solid fill",
  "900": "Low-contrast accent text: link, label on a tinted background",
  "950": "High-contrast accent text",
};

// Radix palette family order, split by the role that selects each family; TeaCSS
// ink leads the primary families and Yiplex yip follows lime, its hue neighbour.
const PALETTE_GROUPS: readonly PaletteGroup[] = [
  { title: "neutral", note: "Low-chroma surfaces, borders and text; select one with @neutral.", families: ["gray", "mauve", "slate", "sage", "olive", "sand"], roles: NEUTRAL_ROLES },
  {
    title: "primary",
    note: "Accent families for actions and emphasis; select one with @primary or another color role.",
    families: ["ink", "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "bronze", "gold", "brown", "orange", "amber", "yellow", "lime", "yip", "mint", "sky"],
    roles: PRIMARY_ROLES,
    rolesNote: "amber, yellow, lime, mint and sky have bright 800/850 fills in both modes, as do ink and yip in dark mode: pair bright fills with dark text, neutral-950 in light mode and neutral-100 in dark mode. Other fills take white text.",
  },
];
const FAMILIES = PALETTE_GROUPS.flatMap((group) => group.families);

const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

type Ramp = Record<string, string>;
export type PaletteBand = { label: string; span: number };
export type StepRoles = Record<(typeof STEPS)[number], string>;
export type PaletteGroup = { title?: string; note?: string; families: readonly string[]; roles?: StepRoles; rolesNote?: string };
export type Tone = {
  background: string;
  stickyBackground: string;
  foreground: string;
  muted: string;
  hairline: string;
};

export const toneFor = (dark: boolean): Tone => ({
  background: dark ? "#0a0a0b" : "#fff",
  stickyBackground: dark ? "#0a0a0b" : "#fff",
  foreground: dark ? "#ededee" : "#18181b",
  muted: dark ? "color-mix(in oklab, #fff 62%, transparent)" : "color-mix(in oklab, #000 55%, transparent)",
  hairline: dark ? "color-mix(in oklab, #fff 12%, transparent)" : "color-mix(in oklab, #000 10%, transparent)",
});

const rampOf = (family: string, dark: boolean): Ramp => {
  const light = (colors as Record<string, Ramp>)[family] ?? {};
  return dark ? ((modes.dark.colors as Record<string, Ramp>)[family] ?? light) : light;
};

export type PaletteCopyState = { status: "idle" | "copying" | "copied" | "failed"; token: string };
type WriteText = (text: string) => Promise<void> | void;

async function writeClipboard(text: string) {
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
  await navigator.clipboard.writeText(text);
}

/** One palette owns one request sequence, including retries of the same token. */
export function createPaletteCopy(onChange: (state: PaletteCopyState) => void, writeText: WriteText = writeClipboard) {
  let request = 0;
  return {
    cancel() {
      request++;
    },
    async copy(token: string) {
      const current = ++request;
      onChange({ status: "copying", token });
      try {
        await writeText(token);
        if (request === current) onChange({ status: "copied", token });
      } catch {
        if (request === current) onChange({ status: "failed", token });
      }
    },
  };
}

/**
 * A family × step swatch matrix. `groups` split the families under titled rows;
 * `bands` labels step groups when the families share their role layout.
 */
export function PaletteGrid({ groups, bands = [], label, dark, tone, copyState, onCopy }: { groups: readonly PaletteGroup[]; bands?: readonly PaletteBand[]; label: string; dark: boolean; tone: Tone; copyState: PaletteCopyState; onCopy: (token: string) => void }) {
  const grid: CSSProperties = { display: "grid", gridTemplateColumns: "76px repeat(12, minmax(40px, 1fr))", gap: 4, alignItems: "stretch", minWidth: 620 };
  const bandHead: CSSProperties = { fontFamily: sans, fontSize: 11, fontWeight: 650, color: tone.foreground, padding: "0 0 5px", borderBottom: `1px solid ${tone.hairline}` };
  const numHead: CSSProperties = { fontFamily: mono, fontSize: 10.5, color: tone.foreground, textAlign: "center", padding: "3px 0 2px" };
  const famLabel: CSSProperties = { position: "sticky", left: 0, zIndex: 1, background: tone.stickyBackground, fontFamily: mono, fontSize: 12, color: tone.muted, display: "flex", alignItems: "center", justifyContent: "flex-end", textAlign: "right", padding: "0 8px 0 0", whiteSpace: "nowrap" };
  const swatch: CSSProperties = { minHeight: 34, border: `1px solid ${tone.hairline}`, padding: 0, cursor: "copy" };
  const groupHead: CSSProperties = { margin: 0, gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 12px", padding: "14px 0 4px", borderBottom: `1px solid ${tone.hairline}` };

  return (
    <section style={{ display: "grid", gap: 10, minWidth: 0 }} aria-label={label}>
      <div role="status" aria-live="polite" aria-atomic="true" style={{ minHeight: 20, fontSize: 13 }}>
        {copyState.status === "copying" ? `Copying ${copyState.token}…` : copyState.status === "copied" ? `Copied ${copyState.token}` : copyState.status === "failed" ? "Copy failed. Select the token below and copy it manually." : "Select a swatch to copy its background utility."}
      </div>
      {copyState.status === "failed" ? (
        <label style={{ display: "grid", gap: 6, fontSize: 13 }}>
          Token to copy manually
          <input readOnly value={copyState.token} onFocus={(event) => event.currentTarget.select()} style={{ width: "100%", boxSizing: "border-box", padding: 10, color: tone.foreground, background: tone.background, border: `1px solid ${tone.hairline}`, fontFamily: mono }} />
        </label>
      ) : null}
      <div style={{ width: "100%", minWidth: 0, overflowX: "auto", overflowY: "hidden", paddingBottom: 1 }}>
        <div style={grid}>
          {bands.length ? <div style={famLabel} /> : null}
          {bands.map((band) => (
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
          {groups.flatMap((group) => [
            group.title ? (
              <h2 key={`${group.title}-group`} data-palette-group={group.title} style={groupHead}>
                <span style={{ fontFamily: sans, fontSize: 14, fontWeight: 650, color: tone.foreground }}>{group.title}</span>
                {group.note ? <span style={{ fontFamily: sans, fontSize: 12, color: tone.muted }}>{group.note}</span> : null}
              </h2>
            ) : null,
            ...group.families.flatMap((family) => {
              const ramp = rampOf(family, dark);
              return [
                <div key={`${family}-label`} style={famLabel}>
                  {family}
                </div>,
                ...STEPS.map((step) => {
                  const value = ramp[step] ?? "transparent";
                  const cls = `bg-color:${family}-${step}`;
                  return <button key={`${family}-${step}`} type="button" title={`${cls} -> ${value}`} onClick={() => onCopy(cls)} aria-busy={copyState.status === "copying" && copyState.token === cls} aria-label={`Copy ${cls}`} data-token={cls} style={{ ...swatch, background: value }} />;
                }),
              ];
            }),
          ])}
        </div>
      </div>
    </section>
  );
}

/** One step → role table; `stepLabel` names the token shown for each step. */
export function StepRoleTable({ caption, roles, stepLabel = (step) => step, tone, ...attributes }: { caption: string; roles: StepRoles; stepLabel?: (step: (typeof STEPS)[number]) => string; tone: Tone } & Record<`data-${string}`, string>) {
  const cell: CSSProperties = { padding: "6px 10px 6px 0", borderBottom: `1px solid ${tone.hairline}`, textAlign: "left", verticalAlign: "top" };
  return (
    <table {...attributes} style={{ borderCollapse: "collapse", fontSize: 13, color: tone.foreground, width: "100%", maxWidth: 640 }}>
      <caption style={{ textAlign: "left", fontWeight: 650, padding: "0 0 6px" }}>{caption}</caption>
      <thead>
        <tr>
          <th scope="col" style={{ ...cell, color: tone.muted, fontWeight: 500 }}>
            Step
          </th>
          <th scope="col" style={{ ...cell, color: tone.muted, fontWeight: 500 }}>
            Role
          </th>
        </tr>
      </thead>
      <tbody>
        {STEPS.map((step) => (
          <tr key={step}>
            <td style={{ ...cell, fontFamily: mono }}>{stepLabel(step)}</td>
            <td style={cell}>{roles[step]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ColorsPalette({ dark = false }: { dark?: boolean }) {
  const [copyState, setCopyState] = useState<PaletteCopyState>({ status: "idle", token: "" });
  const [clipboard] = useState(() => createPaletteCopy(setCopyState));
  useEffect(() => clipboard.cancel, [clipboard]);
  const tone = toneFor(dark);

  return (
    <section style={{ display: "grid", gap: 20, fontFamily: sans, color: tone.foreground, colorScheme: dark ? "dark" : "light", width: "100%", minWidth: 0, background: tone.background, padding: "8px 0 0" }}>
      <PropertyIntro
        title="palette"
        intro={
          <>
            TeaCSS provides {FAMILIES.length} named color families with 12 purpose-oriented steps each. Reuse the same family-step token after any color property prefix, and choose a step by its intended role rather than by memorizing a hex value. Color values follow the{" "}
            <a href="https://www.w3.org/TR/css-color-4/" target="_blank" rel="noreferrer">
              W3C CSS Color specification
            </a>
            .
          </>
        }
      />
      <PaletteGrid groups={PALETTE_GROUPS} bands={RADIX_BANDS} label="palette matrix" dark={dark} tone={tone} copyState={copyState} onCopy={(token) => void clipboard.copy(token)} />
      {PALETTE_GROUPS.map((group) =>
        group.roles && group.title ? (
          <section key={group.title} style={{ display: "grid", gap: 8 }}>
            <StepRoleTable caption={`${group.title} step roles (light and dark)`} roles={group.roles} tone={tone} data-palette-roles={group.title} />
            {group.rolesNote ? <p style={{ margin: 0, maxWidth: "70ch", fontSize: 13, color: tone.muted, lineHeight: 1.6 }}>{group.rolesNote}</p> : null}
          </section>
        ) : null,
      )}
    </section>
  );
}
