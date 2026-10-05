import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "@teacss/storybooks/standard/generatedGuidance";
import type { RuleReferenceGroup } from "@teacss/storybooks/standard/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups } from "@teacss/storybooks/standard/StandardStorySections";
import { referenceRows } from "@teacss/storybooks/standard/tokenReferenceRows";
import type { CSSProperties, ReactNode } from "react";
import gradientsGeneratedTable from "../_vocab/tables.generated/gradients.json";

type GradientSurface = "bg" | "border";
type GradientPage = {
  property: "background-gradient" | "border-gradient";
  typePrefix: "bg-g" | "border-g";
  scope: GradientSurface;
  intro: ReactNode;
  referenceNote: ReactNode;
  sourceHint: string;
};

type GradientSample = {
  className: string;
  children: ReactNode;
};

const gradientsTable = gradientsGeneratedTable as GeneratedVocabTable;
const sampleBaseStyle: CSSProperties = {
  alignItems: "center",
  boxSizing: "border-box",
  color: "#fff",
  display: "grid",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 12,
  height: 72,
  justifyItems: "center",
  lineHeight: 1.25,
  minWidth: 190,
  padding: "10px 14px",
  textAlign: "center",
};
const backgroundSampleStyle: CSSProperties = { ...sampleBaseStyle };
const borderSampleStyle: CSSProperties = {
  ...sampleBaseStyle,
  background: "color-mix(in oklab, currentColor 4%, transparent)",
  borderStyle: "solid",
  borderWidth: 6,
  color: "color-mix(in oklab, currentColor 70%, transparent)",
};
const sharedSampleStyle: CSSProperties = {
  ...backgroundSampleStyle,
  borderStyle: "solid",
  borderWidth: 6,
};
const maskSampleStyle: CSSProperties = {
  ...sampleBaseStyle,
  background: "linear-gradient(135deg, var(--color-primary-900), var(--color-neutral-900))",
};
const pages: Record<GradientPage["property"], GradientPage> = {
  "background-gradient": {
    property: "background-gradient",
    typePrefix: "bg-g",
    scope: "bg",
    intro: "Generated background gradients use `bg-g:*` for the image type and `bg-g-*` for background-only overrides. Shared `g-*` components and stops are included here and collected in common-gradient.",
    referenceNote: "Background gradient types, shared g-* values, and bg-g-* component and indexed-stop overrides.",
    sourceHint:
      "bg-g:linear bg-g:radial bg-g:conic bg-g:repeating-linear bg-g:repeating-radial bg-g:repeating-conic bg-g-to:left bg-g-angle:45deg bg-g-from:45deg bg-g-at:top-right bg-g-pivot:top-right bg-g-shape:circle bg-g-in:oklch-longer bg-g-1-color:teal-500 bg-g-1-color:cyan-500 bg-g-5-position:100% bg-g-5-angle:180deg bg-g-5:none bg-g-9-color:amber-400 bg-g-9-color:pink-600",
  },
  "border-gradient": {
    property: "border-gradient",
    typePrefix: "border-g",
    scope: "border",
    intro: "Generated border gradients use `border-g:*` for `border-image-source` and `border-g-*` for border-only overrides. Shared `g-*` components and stops are included here and collected in common-gradient. Add border width/style tokens to make the border visible.",
    referenceNote: "Border gradient types, shared g-* values, and border-g-* component and indexed-stop overrides.",
    sourceHint:
      "border-g:linear border-g:radial border-g:conic border-g:repeating-linear border-g:repeating-radial border-g:repeating-conic border-g-to:left border-g-angle:45deg border-g-from:45deg border-g-at:top-right border-g-pivot:top-right border-g-shape:circle border-g-in:oklch-longer border-g-1-color:teal-500 border-g-1-color:cyan-500 border-g-5-position:100% border-g-5-angle:180deg border-g-5:none border-g-9-color:amber-400 border-g-9-color:pink-600",
  },
};

function sampleStyleFor(scope: GradientSurface): CSSProperties {
  if (scope === "bg") return backgroundSampleStyle;
  return borderSampleStyle;
}

function classFor(page: GradientPage, tokens: string) {
  const setup = page.scope === "border" ? "border-width:6 border-style:solid" : "";
  return `${setup} ${tokens}`.trim();
}

function GradientSamples({ page, samples }: { page: GradientPage; samples: readonly GradientSample[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={classFor(page, sample.className)} style={sampleStyleFor(page.scope)}>
            {sample.children}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function SharedGradientSamples({ samples }: { samples: readonly GradientSample[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.className} style={sharedSampleStyle}>
            {sample.children}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function MaskGradientSamples({ samples }: { samples: readonly GradientSample[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.className} style={maskSampleStyle}>
            {sample.children}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function scopeToken(page: GradientPage, token: string) {
  return `${page.scope}-${token}`;
}

function baseSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  const repeatingRadial =
    page.scope === "bg" ? `${prefix}:repeating-radial bg-color:slate-950 g-shape:[circle_closest-side] g-at:[50%_75%] g-1-color:white g-9-color:transparent g-9-position:52%` : `${prefix}:repeating-radial g-shape:[circle_closest-side] g-at:[50%_75%] g-1-color:white g-9-color:slate-950 g-9-position:52%`;
  return [
    { className: `${prefix}:linear g-to:right g-1-color:teal-500 g-9-color:pink-500`, children: "linear" },
    { className: `${prefix}:radial g-shape:circle g-at:center g-1-color:cyan-500 g-9-color:slate-950`, children: "radial" },
    { className: `${prefix}:conic g-from:90deg g-pivot:center g-1-color:teal-500 g-1-angle:0deg g-9-color:pink-500 g-9-angle:360deg`, children: "conic" },
    { className: `${prefix}:repeating-linear g-angle:45deg g-1-color:teal-500 g-5-color:cyan-400 g-5-position:35% g-9-color:pink-500 g-9-position:70%`, children: "repeating linear" },
    { className: repeatingRadial, children: "repeating radial" },
    { className: `${prefix}:repeating-conic g-from:45deg g-in:oklch-longer g-1-color:teal-500 g-1-angle:0deg g-5-color:amber-400 g-5-angle:120deg g-9-color:pink-600 g-9-angle:240deg`, children: "repeating conic" },
  ];
}

function sharedComponentSamples(): GradientSample[] {
  return [
    { className: "bg-g:linear border-g:linear g-to:right g-1-color:teal-500 g-9-color:pink-500", children: "shared linear" },
    { className: "bg-g:linear border-g:linear mask-g-linear:on g-to:right g-1-color:white g-9-color:transparent", children: "shared across three surfaces" },
    { className: "bg-g:radial border-g:radial g-shape:[40px_60%] g-at:[50%_75%] g-1-color:white g-9-color:teal-900", children: "shared radial" },
    { className: "bg-g:conic border-g:conic g-from:0.5turn g-pivot:top-right g-1-color:cyan-500 g-1-angle:0deg g-9-color:pink-600 g-9-angle:360deg", children: "shared conic" },
    { className: "bg-g:linear border-g:conic g-angle:45deg g-from:90deg g-pivot:center g-1-color:teal-500 g-1-position:0% g-1-angle:0deg g-9-color:pink-500 g-9-position:100% g-9-angle:360deg", children: "different surface types" },
    { className: "bg-g:linear border-g:linear g-to:$to|[to_right] g-1-color:teal-500 g-9-color:pink-500", children: "variable direction" },
    { className: "bg-g:conic border-g:conic g-from:$from|[from_45deg] g-pivot:$pivot|[at_center] g-1-color:cyan-500 g-1-angle:0deg g-9-color:pink-600 g-9-angle:360deg", children: "variable conic start / pivot" },
    { className: "bg-g:radial border-g:radial g-shape:circle g-at:$at|[at_center] g-1-color:white g-9-color:teal-900", children: "variable center" },
    { className: "bg-g:radial border-g:radial g-shape:$shape|[circle_closest-side] g-at:center g-1-color:cyan-400 g-9-color:slate-950", children: "variable shape / size" },
    { className: "bg-g:linear border-g:linear g-angle:45deg g-in:$in|[in_oklch_longer_hue] g-1-color:teal-500 g-9-color:pink-600", children: "variable interpolation" },
  ];
}

function sharedStopSamples(): GradientSample[] {
  return [
    { className: "bg-g:linear border-g:linear g-1-color:teal-500 g-5-color:amber-400 g-5-position:50% g-9-color:pink-600", children: "indexed positions" },
    { className: "bg-g:linear border-g:linear g-1-color:teal-500 g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9-color:pink-600", children: "many stops" },
    { className: "bg-g:linear border-g:conic g-1-color:teal-500 g-1-position:0% g-1-angle:0deg g-5-color:amber-400 g-5-position:50% g-5-angle:180deg g-9-color:pink-600 g-9-position:100% g-9-angle:360deg", children: "position + angle" },
    { className: "bg-g:linear border-g:linear g-1-color:teal-500 g-5:none g-9-color:pink-600", children: "disabled stop" },
    { className: "bg-g:linear border-g:linear g-1:none g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9:none", children: "disabled endpoints" },
  ];
}

function surfaceComponentOverrideSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-to:right ${scopeToken(page, "g-to:left")} g-1-color:teal-500 g-9-color:pink-500`, children: "linear direction" },
    { className: `${prefix}:conic g-from:0deg ${scopeToken(page, "g-from:45deg")} g-pivot:center ${scopeToken(page, "g-pivot:top-right")} g-1-color:teal-500 g-1-angle:0deg g-9-color:pink-600 g-9-angle:360deg`, children: "conic start / pivot" },
    { className: `${prefix}:radial g-shape:ellipse ${scopeToken(page, "g-shape:circle")} g-at:center ${scopeToken(page, "g-at:top-right")} g-1-color:white g-9-color:teal-900`, children: "radial geometry" },
    { className: `${prefix}:linear g-angle:0deg ${scopeToken(page, "g-angle:45deg")} g-in:oklab ${scopeToken(page, "g-in:oklch-longer")} g-1-color:teal-500 g-9-color:pink-600`, children: "linear angle / interpolation" },
  ];
}

function surfaceStopOverrideSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-1-color:teal-500 ${scopeToken(page, "g-1-color:cyan-500")} g-9-color:pink-600`, children: "stop override" },
    { className: `${prefix}:linear g-1-color:teal-500 g-5-color:amber-400 g-5-position:50% ${scopeToken(page, "g-5-position:100%")} g-9-color:pink-600`, children: "position override" },
    { className: `${prefix}:conic g-1-color:teal-500 g-1-angle:0deg g-5-color:amber-400 g-5-angle:0deg ${scopeToken(page, "g-5-angle:180deg")} g-9-color:pink-600 g-9-angle:360deg`, children: "angle override" },
    { className: `${prefix}:linear g-1-color:teal-500 g-5-color:amber-400 g-5-position:50% ${scopeToken(page, "g-5:none")} g-9-color:pink-600`, children: "scoped disable" },
  ];
}

function maskSingleFamilySamples(): GradientSample[] {
  return [
    { className: "mask-g-linear:on mask-g-linear-to:right mask-g-linear-1-color:black mask-g-linear-9-color:transparent", children: "linear" },
    { className: "mask-g-radial:on mask-g-radial-shape:circle mask-g-radial-at:center mask-g-radial-1-color:black mask-g-radial-9-color:transparent", children: "radial" },
    { className: "mask-g-conic:on mask-g-conic-from:45deg mask-g-conic-pivot:center mask-g-conic-1-color:black mask-g-conic-9-color:transparent", children: "conic" },
  ];
}

function maskSingleLayerSamples(): GradientSample[] {
  return [
    { className: "mask-g:linear g-to:right g-1-color:black g-9-color:transparent", children: "linear" },
    { className: "mask-g:radial g-shape:circle g-at:center g-1-color:black g-9-color:transparent", children: "radial" },
    { className: "mask-g:conic g-from:45deg g-pivot:center g-1-color:black g-1-angle:0deg g-9-color:transparent g-9-angle:360deg", children: "conic" },
  ];
}

function maskFamilyCombinationSamples(): GradientSample[] {
  return [
    {
      className: "mask-g-linear:on mask-g-radial:on mask-g-linear-to:right mask-g-linear-1-color:black mask-g-linear-9-color:transparent mask-g-radial-shape:circle mask-g-radial-at:center mask-g-radial-1-color:black mask-g-radial-7-color:transparent mask-g-radial-7-position:70% mask-g-radial-9:none",
      children: "linear × radial",
    },
    { className: "mask-g-linear:on mask-g-conic:on mask-g-linear-angle:45deg mask-g-conic-from:90deg mask-g-conic-pivot:center mask-g-1-color:black mask-g-9-color:transparent", children: "linear × conic" },
    { className: "mask-g-radial:on mask-g-conic:on mask-g-radial-shape:circle mask-g-radial-at:center mask-g-conic-from:45deg mask-g-conic-pivot:center mask-g-1-color:black mask-g-9-color:transparent", children: "radial × conic" },
    {
      className:
        "mask-g-linear:on mask-g-radial:on mask-g-conic:on mask-g-1-color:black mask-g-9-color:transparent mask-g-linear-angle:45deg mask-g-radial-shape:circle mask-g-radial-at:center mask-g-conic-from:45deg mask-g-conic-pivot:center mask-g-conic-1-color:transparent mask-g-conic-5-color:black mask-g-conic-5-angle:50% mask-g-conic-9-color:transparent",
      children: "three active families",
    },
  ];
}

function maskSharedFallbackSamples(): GradientSample[] {
  return [
    { className: "mask-g-linear:on g-to:$to|[to_right] g-1-color:black g-9-color:transparent", children: "shared variable direction" },
    { className: "mask-g-linear:on g-angle:$angle|45deg g-in:$in|[in_oklch_longer_hue] g-1-color:black g-9-color:transparent", children: "shared angle / interpolation" },
    { className: "mask-g-radial:on g-shape:$shape|[circle_closest-side] g-at:$at|[at_center] g-1-color:black g-9-color:transparent", children: "shared radial geometry" },
    { className: "mask-g-conic:on g-from:$from|[from_45deg] g-pivot:$pivot|[at_center] g-1-color:black g-1-angle:0deg g-9-color:transparent g-9-angle:360deg", children: "shared conic geometry" },
    { className: "mask-g-linear:on g-1-color:black g-3-color:transparent g-3-position:30% g-6-color:black g-6-position:60% g-9-color:transparent", children: "shared 1–9 stops" },
  ];
}

function maskSurfaceOverrideSamples(): GradientSample[] {
  return [
    { className: "mask-g-linear:on g-to:right mask-g-to:left g-1-color:black mask-g-9-color:transparent", children: "mask linear direction" },
    { className: "mask-g-linear:on g-angle:0deg mask-g-angle:$angle|45deg g-1-color:black mask-g-9-color:transparent", children: "mask linear angle" },
    { className: "mask-g-radial:on g-shape:ellipse mask-g-shape:[circle_farthest-side] g-at:center mask-g-at:top-right g-1-color:black mask-g-9-color:transparent", children: "mask radial geometry" },
    { className: "mask-g-conic:on g-from:0deg mask-g-from:45deg g-pivot:center mask-g-pivot:top-right g-1-color:black g-1-angle:0deg mask-g-9-color:transparent mask-g-9-angle:360deg", children: "mask conic geometry" },
    { className: "mask-g-linear:on g-in:oklab mask-g-in:oklch-longer g-1-color:transparent mask-g-1-color:black g-9-color:black mask-g-9-color:transparent", children: "mask interpolation / colors" },
    { className: "mask-g-conic:on g-5-color:black g-5-angle:90deg mask-g-5-angle:180deg mask-g-5:none g-1-color:black g-9-color:transparent", children: "mask stop disable" },
  ];
}

function maskFamilyComponentSamples(): GradientSample[] {
  return [
    { className: "mask-g-linear:on g-to:right mask-g-to:left mask-g-linear-angle:45deg mask-g-linear-in:oklab mask-g-1-color:black mask-g-9-color:transparent", children: "linear family wins" },
    { className: "mask-g-radial:on g-shape:ellipse mask-g-shape:closest-side mask-g-radial-shape:$shape|[circle_farthest-side] g-at:center mask-g-radial-at:$at|[at_top_right] mask-g-radial-in:oklch-longer mask-g-1-color:black mask-g-9-color:transparent", children: "radial family wins" },
    { className: "mask-g-conic:on g-from:0deg mask-g-from:30deg mask-g-conic-from:$from|[from_45deg] g-pivot:center mask-g-conic-pivot:$pivot|[at_top_right] mask-g-conic-in:srgb mask-g-1-color:black mask-g-1-angle:0deg mask-g-9-color:transparent mask-g-9-angle:360deg", children: "conic family wins" },
    {
      className: "mask-g-linear:on mask-g-radial:on mask-g-conic:on mask-g-linear-angle:30deg mask-g-radial-shape:circle mask-g-radial-at:center mask-g-conic-from:60deg mask-g-conic-pivot:center mask-g-linear-in:oklab mask-g-radial-in:oklch-longer mask-g-conic-in:srgb mask-g-1-color:black mask-g-9-color:transparent",
      children: "independent family components",
    },
  ];
}

function maskFamilyStopSamples(): GradientSample[] {
  return [
    { className: "mask-g-linear:on mask-g-radial:on g-1-color:black mask-g-1-color:transparent mask-g-linear-1-color:black mask-g-radial-1-color:white g-9-color:transparent", children: "shared → mask → family colors" },
    {
      className:
        "mask-g-linear:on mask-g-linear-1-color:black mask-g-linear-1-position:0% mask-g-linear-2-color:transparent mask-g-linear-2-position:12.5% mask-g-linear-3-color:black mask-g-linear-3-position:25% mask-g-linear-4-color:transparent mask-g-linear-4-position:37.5% mask-g-linear-5-color:black mask-g-linear-5-position:50% mask-g-linear-6-color:transparent mask-g-linear-6-position:62.5% mask-g-linear-7-color:black mask-g-linear-7-position:75% mask-g-linear-8-color:transparent mask-g-linear-8-position:87.5% mask-g-linear-9-color:black mask-g-linear-9-position:100%",
      children: "all linear positions · 1–9",
    },
    {
      className:
        "mask-g-conic:on mask-g-conic-1-color:black mask-g-conic-1-angle:0deg mask-g-conic-2-color:transparent mask-g-conic-2-angle:45deg mask-g-conic-3-color:black mask-g-conic-3-angle:90deg mask-g-conic-4-color:transparent mask-g-conic-4-angle:135deg mask-g-conic-5-color:black mask-g-conic-5-angle:180deg mask-g-conic-6-color:transparent mask-g-conic-6-angle:225deg mask-g-conic-7-color:black mask-g-conic-7-angle:270deg mask-g-conic-8-color:transparent mask-g-conic-8-angle:315deg mask-g-conic-9-color:black mask-g-conic-9-angle:360deg",
      children: "all conic angles · 1–9",
    },
    { className: "mask-g-linear:on mask-g-linear-1-color:black mask-g-linear-3-color:black mask-g-linear-3-position:30% mask-g-linear-6-color:transparent mask-g-linear-6-position:60% mask-g-linear-9-color:transparent", children: "linear intermediate stops" },
    { className: "mask-g-radial:on mask-g-radial-1-color:black mask-g-radial-4-color:black mask-g-radial-4-position:40% mask-g-radial-6-color:transparent mask-g-radial-6-position:60% mask-g-radial-9-color:transparent", children: "radial intermediate stops" },
    { className: "mask-g-conic:on mask-g-conic-1-color:transparent mask-g-conic-1-angle:0deg mask-g-conic-5-color:black mask-g-conic-5-angle:180deg mask-g-conic-8-color:transparent mask-g-conic-8-angle:315deg mask-g-conic-9:none", children: "conic angles / none" },
    { className: "mask-g-linear:on mask-g-radial:on mask-g-conic:on mask-g-linear-5-color:black mask-g-linear-5-position:50% mask-g-radial-5:none mask-g-conic-5-color:black mask-g-conic-5-angle:180deg mask-g-1-color:black mask-g-9-color:transparent", children: "independent family stops" },
  ];
}

function maskBoundarySamples(): GradientSample[] {
  return [
    { className: "mask-g-linear-angle:45deg mask-g-linear-1-color:black mask-g-linear-9-color:transparent", children: "state only · no activator" },
    { className: "mask-g-linear:on mask-g-linear-angle:45deg mask-g-linear-1-color:black mask-g-linear-9-color:transparent", children: "state + activator" },
    { className: "mask-image:[radial-gradient(circle,black,transparent)]", children: "custom complete source" },
    { className: "mask-g-linear:on mask-image:[radial-gradient(circle,black,transparent)]", children: "custom source replaces generated" },
    { className: "mask-g-linear:on mask-g-radial:on mask-composite:exclude mask-g-1-color:black mask-g-9-color:transparent", children: "explicit composite override" },
  ];
}

function sharedExampleGroups(): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: "g-* shared components",
      note: "Direction, center, radial shape/size, interpolation, and component variables can feed background, border, and mask gradients on the same element.",
      samples: sharedComponentSamples(),
    },
    {
      title: "g-1 ... g-9 shared stops",
      note: "Indexed colors and type-specific positions are shared. Index 1 defaults to 0%, index 5 to 50%, and index 9 to 100%; indexes 2 through 8 keep their tens-percentage defaults. Position and angle fields can coexist when two surfaces use different gradient types.",
      samples: sharedStopSamples(),
    },
  ];
}

function surfaceExampleGroups(page: GradientPage): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: page.property,
      note: "The six type values select linear, radial, conic, and repeating gradient functions.",
      samples: baseSamples(page),
    },
    {
      title: `${page.scope}-g-* component overrides`,
      note: `Linear direction, conic start, radial geometry, and interpolation can override shared g-* components only for this surface.`,
      samples: surfaceComponentOverrideSamples(page),
    },
    {
      title: `${page.scope}-g-N-* indexed stop overrides`,
      note: `Color, linear/radial position, conic angle, and stop disabling can override shared indexed stops only for this surface.`,
      samples: surfaceStopOverrideSamples(page),
    },
  ];
}

function maskExampleGroups(): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: "Single-layer type selectors",
      note: "mask-g:<type> owns one mask-image source. The three values share one merge key, so the later type wins.",
      samples: maskSingleLayerSamples(),
    },
    {
      title: "Single family activators",
      note: "Each mask-g-<family>:on activator enables exactly one slot. Inactive slots stay opaque and neutral.",
      samples: maskSingleFamilySamples(),
    },
    {
      title: "Family combinations",
      note: "Every two-family pair and the three-family stack coexist in fixed linear → radial → conic order with intersection.",
      samples: maskFamilyCombinationSamples(),
    },
    {
      title: "Shared g-* fallback",
      note: "Shared components, variables, arbitrary fragments, interpolation, and indexed stops feed every active mask family unless a narrower scope overrides them.",
      samples: maskSharedFallbackSamples(),
    },
    {
      title: "Mask-surface overrides",
      note: "mask-g-* overrides shared g-* state for every active mask family. Direction/angle, geometry, interpolation, stop fields, and none remain separate concepts.",
      samples: maskSurfaceOverrideSamples(),
    },
    {
      title: "Family component overrides",
      note: "mask-g-linear-*, mask-g-radial-*, and mask-g-conic-* are the narrowest component scope and can configure each family independently.",
      samples: maskFamilyComponentSamples(),
    },
    {
      title: "Family stop overrides",
      note: "All indexes 1 through 9 are available. Linear/radial use position, conic uses angle, and family-local none disables only that family's indexed stop.",
      samples: maskFamilyStopSamples(),
    },
    {
      title: "Activation and source boundaries",
      note: "State tokens do not activate a family. Use mask-image:[…] for one complete custom source; generated sources and standard mask-image/composite utilities follow normal source ownership and merge rules.",
      samples: maskBoundarySamples(),
    },
  ];
}

function gradientGuidance(value: string, className: string) {
  const sharedClassName = className.replace(/^(?:bg|border|mask)-(?=g-)/, "");
  const maskFamily = className.match(/^mask-g-(linear|radial|conic)$/)?.[1];
  if (maskFamily != null) return `Activates the generated mask gradient family ${maskFamily}.`;
  if (className.startsWith("mask-g:")) return `Selects the single generated mask gradient type ${value}.`;
  if (className.startsWith("bg-g:") || className.startsWith("border-g:")) return `Selects the generated gradient type ${value}.`;
  if (sharedClassName.startsWith("g-to")) return value.startsWith("$") ? `Reads a complete linear side/corner fragment from ${value}, including the to keyword.` : `Sets the linear side/corner direction to ${value}.`;
  if (sharedClassName.startsWith("g-angle")) return value.startsWith("$") ? `Reads a linear angle fragment from ${value}.` : `Sets the linear angle to ${value}.`;
  if (sharedClassName.startsWith("g-from")) return value.startsWith("$") ? `Reads a complete conic start fragment from ${value}, including the from keyword.` : `Sets the conic start angle to ${value}.`;
  if (sharedClassName.startsWith("g-at")) return value.startsWith("$") ? `Reads a complete radial center-position fragment from ${value}, including the at keyword.` : `Sets the radial center position to ${value}.`;
  if (sharedClassName.startsWith("g-pivot")) return value.startsWith("$") ? `Reads a complete conic pivot-position fragment from ${value}, including the at keyword.` : `Sets the conic pivot position to ${value}.`;
  if (sharedClassName.startsWith("g-shape")) return value.startsWith("$") ? `Reads a radial shape/size fragment from ${value}; at and in belong to separate components.` : `Sets the radial shape/size fragment to ${value}.`;
  if (sharedClassName.startsWith("g-in")) return value.startsWith("$") ? `Reads a complete interpolation fragment from ${value}, including the in keyword.` : `Sets gradient interpolation to ${value}.`;
  if (/^g-\d-color/.test(sharedClassName)) return `Sets this stop color to ${value}.`;
  if (/^g-\d-(?:position|angle)/.test(sharedClassName)) return `Sets this stop position to ${value}.`;
  if (/^g-\d:none$/.test(sharedClassName)) return "Disables this indexed stop.";
  return `Sets ${className} to ${value}.`;
}

function rowsFor(page: GradientPage) {
  return rowsForGeneratedGuidance(gradientsTable, page.property, gradientGuidance);
}

function rowStarts(row: GeneratedGuidanceRow, prefixes: readonly string[]) {
  return prefixes.some((prefix) => row.className === prefix || row.className.startsWith(`${prefix}:`));
}

function rowUsesScope(row: GeneratedGuidanceRow, scope: GradientSurface) {
  return row.className.startsWith(`${scope}-g-`);
}

function rowUsesAnyScope(row: GeneratedGuidanceRow) {
  return /^(?:bg|border|mask)-g-/.test(row.className);
}

function sharedTokenReference() {
  const rows = rowsFor(pages["background-gradient"]);
  const sharedComponentRows = rows.filter((row) => rowStarts(row, ["g-to", "g-angle", "g-from", "g-at", "g-pivot", "g-shape", "g-in"]) && !rowUsesAnyScope(row));
  const sharedStopRows = rows.filter((row) => /^g-\d(?:-(?:color|position|angle))?:/.test(row.className));
  const groups: RuleReferenceGroup[] = [
    {
      title: "Shared gradient components",
      dataValue: "shared-gradient-components",
      rows: [],
      sections: [
        { title: "Linear side / corner · g-to", dataValue: "linear-to", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-to"]))) },
        { title: "Linear angle · g-angle", dataValue: "linear-angle", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-angle"]))) },
        { title: "Radial shape / size · g-shape", dataValue: "radial-shape-size", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-shape"]))) },
        { title: "Radial position · g-at", dataValue: "radial-position", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-at"]))) },
        { title: "Conic pivot · g-pivot", dataValue: "conic-pivot", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-pivot"]))) },
        { title: "Conic start angle · g-from", dataValue: "conic-start-angle", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-from"]))) },
        { title: "Color interpolation · g-in", dataValue: "color-interpolation", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-in"]))) },
      ],
    },
    {
      title: "Shared indexed stops · g-1 ... g-9",
      dataValue: "shared-indexed-stops",
      rows: [],
      sections: [
        { title: "Stop color · g-N-color", dataValue: "stop-color", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-color:/.test(row.className))) },
        { title: "Linear / radial position · g-N-position", dataValue: "linear-radial-stop-position", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-position:/.test(row.className))) },
        { title: "Conic angle · g-N-angle", dataValue: "conic-stop-angle", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-angle:/.test(row.className))) },
        { title: "Disable indexed stop · g-N:none", dataValue: "stop-disable", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d:none$/.test(row.className))) },
      ],
    },
  ];

  return <TokenReferenceGroups anchorPrefix="common-gradient" groups={groups} />;
}

function surfaceTokenReference(page: GradientPage) {
  const rows = rowsFor(page);
  const typeRows = rows.filter((row) => row.className.startsWith(`${page.typePrefix}:`));
  const scopedComponentRows = rows.filter((row) => rowStarts(row, [`${page.scope}-g-to`, `${page.scope}-g-angle`, `${page.scope}-g-from`, `${page.scope}-g-at`, `${page.scope}-g-pivot`, `${page.scope}-g-shape`, `${page.scope}-g-in`]) && rowUsesScope(row, page.scope));
  const scopedStopRows = rows.filter((row) => /^(?:bg|border)-g-\d(?:-(?:color|position|angle))?:/.test(row.className) && rowUsesScope(row, page.scope));
  const groups: RuleReferenceGroup[] = [
    {
      title: `${page.scope} gradient types`,
      dataValue: `${page.scope}-gradient-types`,
      rows: [],
      sections: [
        { title: "Linear, radial, and conic", dataValue: "basic-gradient-types", rows: referenceRows(typeRows.filter((row) => !row.value.startsWith("repeating-"))) },
        { title: "Repeating gradients", dataValue: "repeating-gradient-types", rows: referenceRows(typeRows.filter((row) => row.value.startsWith("repeating-"))) },
      ],
    },
    {
      title: `${page.scope}-g-* component overrides`,
      dataValue: `${page.scope}-component-overrides`,
      rows: [],
      sections: [
        { title: `Linear side / corner · ${page.scope}-g-to`, dataValue: `${page.scope}-linear-to`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-to`]))) },
        { title: `Linear angle · ${page.scope}-g-angle`, dataValue: `${page.scope}-linear-angle`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-angle`]))) },
        { title: `Radial shape / size · ${page.scope}-g-shape`, dataValue: `${page.scope}-radial-shape-size`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-shape`]))) },
        { title: `Radial position · ${page.scope}-g-at`, dataValue: `${page.scope}-radial-position`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-at`]))) },
        { title: `Conic pivot · ${page.scope}-g-pivot`, dataValue: `${page.scope}-conic-pivot`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-pivot`]))) },
        { title: `Conic start angle · ${page.scope}-g-from`, dataValue: `${page.scope}-conic-start-angle`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-from`]))) },
        { title: `Color interpolation · ${page.scope}-g-in`, dataValue: `${page.scope}-color-interpolation`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-in`]))) },
      ],
    },
    {
      title: `${page.scope}-g-N-* indexed stop overrides`,
      dataValue: `${page.scope}-indexed-stop-overrides`,
      rows: [],
      sections: [
        { title: `Stop color · ${page.scope}-g-N-color`, dataValue: `${page.scope}-stop-color`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d-color:/.test(row.className))) },
        { title: `Linear / radial position · ${page.scope}-g-N-position`, dataValue: `${page.scope}-linear-radial-stop-position`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d-position:/.test(row.className))) },
        { title: `Conic angle · ${page.scope}-g-N-angle`, dataValue: `${page.scope}-conic-stop-angle`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d-angle:/.test(row.className))) },
        { title: `Disable indexed stop · ${page.scope}-g-N:none`, dataValue: `${page.scope}-stop-disable`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d:none$/.test(row.className))) },
      ],
    },
  ];

  return <TokenReferenceGroups anchorPrefix={page.property} groups={groups} />;
}

function maskTokenReference() {
  const rows = rowsForGeneratedGuidance(gradientsTable, "mask-gradient", gradientGuidance);
  const singleLayerTypeRows = rows.filter((row) => row.className.startsWith("mask-g:"));
  const familyActivatorRows = rows.filter((row) => /^mask-g-(?:linear|radial|conic):on$/.test(row.className));
  const componentRows = rows.filter((row) => rowStarts(row, ["mask-g-to", "mask-g-angle", "mask-g-from", "mask-g-at", "mask-g-pivot", "mask-g-shape", "mask-g-in"]));
  const stopRows = rows.filter((row) => /^mask-g-\d(?:-(?:color|position|angle))?:/.test(row.className));
  const familyComponentRows = rows.filter((row) => /^mask-g-(?:linear|radial|conic)-(?:to|angle|shape|at|from|pivot|in):/.test(row.className));
  const familyStopRows = rows.filter((row) => /^mask-g-(?:linear|radial|conic)-\d(?:-(?:color|position|angle))?:/.test(row.className));
  const groups: RuleReferenceGroup[] = [
    {
      title: "Mask gradient types",
      dataValue: "mask-gradient-types",
      rows: [],
      sections: [
        { title: "Single-layer selectors · later type wins", dataValue: "single-layer-gradient-types", rows: referenceRows(singleLayerTypeRows) },
        { title: "Fixed family activators · linear → radial → conic", dataValue: "fixed-family-gradient-types", rows: referenceRows(familyActivatorRows) },
      ],
    },
    {
      title: "mask-g-* component overrides",
      dataValue: "mask-component-overrides",
      rows: [],
      sections: [
        { title: "Linear side / corner · mask-g-to", dataValue: "mask-linear-to", rows: referenceRows(componentRows.filter((row) => rowStarts(row, ["mask-g-to"]))) },
        { title: "Linear angle · mask-g-angle", dataValue: "mask-linear-angle", rows: referenceRows(componentRows.filter((row) => rowStarts(row, ["mask-g-angle"]))) },
        { title: "Radial shape / size · mask-g-shape", dataValue: "mask-radial-shape-size", rows: referenceRows(componentRows.filter((row) => rowStarts(row, ["mask-g-shape"]))) },
        { title: "Radial position · mask-g-at", dataValue: "mask-radial-position", rows: referenceRows(componentRows.filter((row) => rowStarts(row, ["mask-g-at"]))) },
        { title: "Conic pivot · mask-g-pivot", dataValue: "mask-conic-pivot", rows: referenceRows(componentRows.filter((row) => rowStarts(row, ["mask-g-pivot"]))) },
        { title: "Conic start angle · mask-g-from", dataValue: "mask-conic-start-angle", rows: referenceRows(componentRows.filter((row) => rowStarts(row, ["mask-g-from"]))) },
        { title: "Color interpolation · mask-g-in", dataValue: "mask-color-interpolation", rows: referenceRows(componentRows.filter((row) => rowStarts(row, ["mask-g-in"]))) },
        { title: "Linear family components · mask-g-linear-*", dataValue: "mask-linear-family-components", rows: referenceRows(familyComponentRows.filter((row) => row.className.startsWith("mask-g-linear-"))) },
        { title: "Radial family components · mask-g-radial-*", dataValue: "mask-radial-family-components", rows: referenceRows(familyComponentRows.filter((row) => row.className.startsWith("mask-g-radial-"))) },
        { title: "Conic family components · mask-g-conic-*", dataValue: "mask-conic-family-components", rows: referenceRows(familyComponentRows.filter((row) => row.className.startsWith("mask-g-conic-"))) },
      ],
    },
    {
      title: "mask-g-N-* indexed stop overrides",
      dataValue: "mask-indexed-stop-overrides",
      rows: [],
      sections: [
        { title: "Stop color · mask-g-N-color", dataValue: "mask-stop-color", rows: referenceRows(stopRows.filter((row) => /^mask-g-\d-color:/.test(row.className))) },
        { title: "Linear / radial position · mask-g-N-position", dataValue: "mask-linear-radial-stop-position", rows: referenceRows(stopRows.filter((row) => /^mask-g-\d-position:/.test(row.className))) },
        { title: "Conic angle · mask-g-N-angle", dataValue: "mask-conic-stop-angle", rows: referenceRows(stopRows.filter((row) => /^mask-g-\d-angle:/.test(row.className))) },
        { title: "Disable indexed stop · mask-g-N:none", dataValue: "mask-stop-disable", rows: referenceRows(stopRows.filter((row) => /^mask-g-\d:none$/.test(row.className))) },
        { title: "Linear family stops · mask-g-linear-N-*", dataValue: "mask-linear-family-stops", rows: referenceRows(familyStopRows.filter((row) => row.className.startsWith("mask-g-linear-"))) },
        { title: "Radial family stops · mask-g-radial-N-*", dataValue: "mask-radial-family-stops", rows: referenceRows(familyStopRows.filter((row) => row.className.startsWith("mask-g-radial-"))) },
        { title: "Conic family stops · mask-g-conic-N-*", dataValue: "mask-conic-family-stops", rows: referenceRows(familyStopRows.filter((row) => row.className.startsWith("mask-g-conic-"))) },
      ],
    },
  ];

  return <TokenReferenceGroups anchorPrefix="mask-gradient" groups={groups} />;
}

function GradientDemo({ property }: { property: GradientPage["property"] }) {
  const page = pages[property];
  const reference = (
    <>
      {surfaceTokenReference(page)}
      {sharedTokenReference()}
    </>
  );
  return (
    <DemoCanvasWithReference
      title={page.property}
      intro={page.intro}
      examplesNote={`Examples are grouped into ${page.typePrefix}:* types, ${page.scope}-g-* component overrides, and ${page.scope}-g-N-* indexed stop overrides. Shared g-* state is repeated in Token reference and collected in common-gradient.`}
      reference={reference}
      referenceNote={page.referenceNote}
    >
      <CoreExampleGroups groups={surfaceExampleGroups(page)} listAttribute={`data-${page.property}-example-list` as const} renderSamples={(group) => <GradientSamples page={page} samples={group.samples} />} rowAttribute={`data-${page.property}-example-row` as const} sourceHint={page.sourceHint} />
    </DemoCanvasWithReference>
  );
}

export function CommonGradientDemo() {
  return (
    <DemoCanvasWithReference
      title="common-gradient"
      intro={
        <>
          Shared `g-*` components and indexed stops can feed generated background, border, and mask gradients on the same element. Surface-prefixed components remain on their surface-specific pages.{" "}
          <a href="https://www.w3.org/TR/css-images-4/#gradients" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Images: gradients
          </a>
        </>
      }
      examplesNote="Common scenarios for reusing direction, shape/size, interpolation, variables, and indexed stops across background-gradient, border-gradient, and mask-gradient."
      reference={sharedTokenReference()}
      referenceNote="Shared g-* components and g-1 ... g-9 indexed stops. Index 1 is the 0% start, index 5 is the 50% middle, index 9 is the 100% end, and indexes 2 through 8 keep their tens-percentage defaults. Surface-specific overrides are documented separately."
    >
      <CoreExampleGroups groups={sharedExampleGroups()} listAttribute="data-common-gradient-example-list" renderSamples={(group) => <SharedGradientSamples samples={group.samples} />} rowAttribute="data-common-gradient-example-row" />
    </DemoCanvasWithReference>
  );
}

export function BackgroundGradientDemo() {
  return <GradientDemo property="background-gradient" />;
}

export function BorderGradientDemo() {
  return <GradientDemo property="border-gradient" />;
}

export function MaskGradientDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-gradient"
      intro="Generated mask gradients support single-layer mask-g:<type> selectors and additive mask-g-<family>:on activators in a fixed linear → radial → conic source. Shared g-* and mask-g-* state provide fallbacks; mask-g-linear-*, mask-g-radial-*, and mask-g-conic-* provide family overrides."
      examplesNote="Eight groups cover every supported scenario boundary: single-layer selectors, single and combined family activators, shared/mask/family fallback scopes, components, variables and arbitrary fragments, independent 1 ... 9 stops, none, activation, custom sources, and composite ownership. The token reference below enumerates every supported form and value family."
      reference={
        <>
          {maskTokenReference()}
          {sharedTokenReference()}
        </>
      }
      referenceNote="Exhaustive supported forms for fixed family activators, shared g-* and mask-surface fallbacks, family-specific components, indexed stops, and stop disabling."
    >
      <CoreExampleGroups
        groups={maskExampleGroups()}
        listAttribute="data-mask-gradient-example-list"
        renderSamples={(group) => <MaskGradientSamples samples={group.samples} />}
        rowAttribute="data-mask-gradient-example-row"
        sourceHint="mask-g:linear mask-g:radial mask-g:conic mask-g-linear:on mask-g-radial:on mask-g-conic:on mask-g-to:left mask-g-angle:45deg mask-g-from:45deg mask-g-shape:circle mask-g-at:top-right mask-g-pivot:top-right mask-g-in:oklch-longer mask-g-1-color:transparent mask-g-5-position:100% mask-g-5-angle:180deg mask-g-5:none mask-g-9-color:black mask-g-linear-to:right mask-g-linear-angle:45deg mask-g-linear-in:oklab mask-g-linear-1-color:black mask-g-linear-5-position:50% mask-g-linear-9:none mask-g-radial-shape:circle mask-g-radial-at:center mask-g-radial-in:oklch-longer mask-g-radial-1-color:black mask-g-radial-7-position:70% mask-g-radial-9:none mask-g-conic-from:45deg mask-g-conic-pivot:center mask-g-conic-in:srgb mask-g-conic-1-color:transparent mask-g-conic-5-angle:180deg mask-g-conic-9:none"
      />
    </DemoCanvasWithReference>
  );
}
