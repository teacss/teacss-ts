import { PropertyIntro } from "@teacss/storybooks/standard/DemoCanvas";
import { type CSSProperties, useEffect, useState } from "react";
import { createPaletteCopy, type PaletteCopyState, PaletteGrid, STEPS, toneFor } from "./ColorsPalette";

// Brand palettes are physical palettes whose steps follow their own brand
// roles instead of the Radix step layout, so they stay out of the palette page.

type StepRoles = Record<(typeof STEPS)[number], string>;
type Brand = { name: string; owner: string; summary: string; light: StepRoles; dark: StepRoles };

export const BRANDS: readonly Brand[] = [
  {
    name: "ink",
    owner: "Yiplex paper",
    summary: "Yiplex's warm paper neutral and TeaCSS's default primary: unbleached paper grounds and hairlines, neutral strokes, olive-gray text and publishing ink.",
    light: {
      "100": "Paper canvas",
      "150": "Letter card and panel",
      "200": "Secondary button hover",
      "300": "1px hairline grid",
      "400": "Control and input outline",
      "500": "Medium neutral stroke, chart axis",
      "600": "Strong neutral divider, ruler",
      "700": "Technical metadata text",
      "800": "Secondary body text",
      "850": "Dark neutral label, byline seal",
      "900": "Immersive footer ground",
      "950": "Body ink",
    },
    dark: {
      "100": "Carbon canvas",
      "150": "Panel and card",
      "200": "Secondary control hover",
      "300": "1px hairline grid",
      "400": "Control and input outline",
      "500": "Neutral stroke",
      "600": "Strong neutral divider",
      "700": "Technical metadata text",
      "800": "Secondary heading text",
      "850": "High-contrast neutral text",
      "900": "Display heading text",
      "950": "Heading and body text",
    },
  },
  {
    name: "yip",
    owner: "Yiplex",
    summary: "Yiplex's brand palette: one lime hue from tinted grounds to moss ink, with the brand lime anchor at 500 and the solid moss anchor at 850.",
    light: {
      "100": "Lime-tinted base ground",
      "150": "Raised surface, card, zebra stripe",
      "200": "Subtle interactive fill",
      "300": "Hovered fill, faint divider",
      "400": "Track line, weak secondary stroke",
      "500": "Brand lime anchor / primary CTA",
      "600": "Active outline, pressed CTA, chart line",
      "700": "Metadata text",
      "800": "Secondary solid badge",
      "850": "Brand solid moss anchor",
      "900": "Immersive footer ground",
      "950": "Body ink",
    },
    dark: {
      "100": "Carbon base ground",
      "150": "Raised surface, card, zebra stripe",
      "200": "Subtle interactive fill",
      "300": "Hovered fill, faint divider",
      "400": "Track line, weak secondary stroke",
      "500": "Anti-halation lime anchor / primary CTA",
      "600": "Active outline, pressed CTA, chart line",
      "700": "Metadata text",
      "800": "Secondary text",
      "850": "High-visibility reversed solid CTA",
      "900": "Display text",
      "950": "High-contrast text",
    },
  },
];

function StepRoleTable({ brand, dark, foreground, muted, hairline }: { brand: Brand; dark: boolean; foreground: string; muted: string; hairline: string }) {
  const roles = dark ? brand.dark : brand.light;
  const cell: CSSProperties = { padding: "6px 10px 6px 0", borderBottom: `1px solid ${hairline}`, textAlign: "left", verticalAlign: "top" };
  return (
    <table data-brand-roles={brand.name} style={{ borderCollapse: "collapse", fontSize: 13, color: foreground, width: "100%", maxWidth: 560 }}>
      <caption style={{ textAlign: "left", fontWeight: 650, padding: "0 0 6px" }}>
        {brand.name} step roles ({dark ? "dark" : "light"})
      </caption>
      <thead>
        <tr>
          <th scope="col" style={{ ...cell, color: muted, fontWeight: 500 }}>
            Step
          </th>
          <th scope="col" style={{ ...cell, color: muted, fontWeight: 500 }}>
            Role
          </th>
        </tr>
      </thead>
      <tbody>
        {STEPS.map((step) => (
          <tr key={step}>
            <td style={{ ...cell, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }}>{`${brand.name}-${step}`}</td>
            <td style={cell}>{roles[step]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function BrandsPalette({ dark = false }: { dark?: boolean }) {
  const [copyState, setCopyState] = useState<PaletteCopyState>({ status: "idle", token: "" });
  const [clipboard] = useState(() => createPaletteCopy(setCopyState));
  useEffect(() => clipboard.cancel, [clipboard]);
  const tone = toneFor(dark);

  return (
    <section style={{ display: "grid", gap: 20, fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif", color: tone.foreground, colorScheme: dark ? "dark" : "light", width: "100%", minWidth: 0, background: tone.background, padding: "8px 0 0" }}>
      <PropertyIntro
        title="brands"
        intro={
          <>
            TeaCSS ships {BRANDS.length} brand {BRANDS.length === 1 ? "palette" : "palettes"} next to the standard palette. They use the same 12 steps and tokens, such as
            <code> bg-color:yip-500</code>, but each step follows the brand's own role instead of the standard palette layout. Pick steps by the role tables below and select a brand through a role such as <code>primary</code>. Color values follow the{" "}
            <a href="https://www.w3.org/TR/css-color-4/" target="_blank" rel="noreferrer">
              W3C CSS Color specification
            </a>
            .
          </>
        }
      />
      <PaletteGrid families={BRANDS.map((brand) => brand.name)} label="brand matrix" dark={dark} tone={tone} copyState={copyState} onCopy={(token) => void clipboard.copy(token)} />
      {BRANDS.map((brand) => (
        <section key={brand.name} style={{ display: "grid", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>
            {brand.name} · {brand.owner}
          </h2>
          <p style={{ margin: 0, maxWidth: "70ch", color: tone.muted, lineHeight: 1.6 }}>{brand.summary}</p>
          <StepRoleTable brand={brand} dark={dark} foreground={tone.foreground} muted={tone.muted} hairline={tone.hairline} />
        </section>
      ))}
    </section>
  );
}
