import type { CSSProperties, ReactNode } from "react";
import { cssWideGuidanceRows } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample, demoSampleGrid as sampleGrid } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, type RuleReferenceGroup, ruleFrame } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";

type CompositingRow = RuleGuidanceRow;
type CompositingExampleGroup = CoreExampleGroup<ReactNode>;

const box: CSSProperties = { width: 120, height: 56, display: "grid", placeItems: "center", color: "#fff", background: "#0f766e" };
const chip: CSSProperties = { background: "#0f766e", color: "#fff", padding: "6px 10px" };
const frame: CSSProperties = { ...ruleFrame, padding: 8 };
const swatch: CSSProperties = { width: 160, minHeight: 64, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace", fontSize: 12, textAlign: "center" };
const opacityValues = ["0", "5", "10", "20", "25", "30", "40", "50", "60", "70", "75", "80", "90", "95", "100"] as const;
const blendModes = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-darker", "plus-lighter"] as const;
const backgroundBlendModes = blendModes.filter((mode) => mode !== "plus-darker" && mode !== "plus-lighter");
type BlendMode = (typeof blendModes)[number];
const compositingSourceHint = [
  "opacity:0 opacity:5 opacity:10 opacity:20 opacity:25 opacity:30 opacity:40 opacity:50 opacity:60 opacity:70 opacity:75 opacity:80 opacity:90 opacity:95 opacity:100",
  "mix-blend-mode:normal mix-blend-mode:multiply mix-blend-mode:screen mix-blend-mode:overlay mix-blend-mode:darken mix-blend-mode:lighten mix-blend-mode:color-dodge mix-blend-mode:color-burn mix-blend-mode:hard-light mix-blend-mode:soft-light mix-blend-mode:difference mix-blend-mode:exclusion mix-blend-mode:hue mix-blend-mode:saturation mix-blend-mode:color mix-blend-mode:luminosity mix-blend-mode:plus-darker mix-blend-mode:plus-lighter",
  "bg-blend-mode:normal bg-blend-mode:multiply bg-blend-mode:screen bg-blend-mode:overlay bg-blend-mode:darken bg-blend-mode:lighten bg-blend-mode:color-dodge bg-blend-mode:color-burn bg-blend-mode:hard-light bg-blend-mode:soft-light bg-blend-mode:difference bg-blend-mode:exclusion bg-blend-mode:hue bg-blend-mode:saturation bg-blend-mode:color bg-blend-mode:luminosity",
].join(" ");
function tokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

function referenceRows(rows: readonly CompositingRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function rowsByValue(rows: readonly CompositingRow[], values: readonly string[]) {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(tokenValue(row.className)));
}

function CompositingCoreExamples({ groups }: { groups: readonly CompositingExampleGroup[] }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-compositing-example-list" renderSamples={(group) => <div style={sampleGrid}>{group.samples}</div>} rowAttribute="data-compositing-example-row" sourceHint={compositingSourceHint} />;
}

function cssKeywordTokenReference(anchorPrefix: string, rows: readonly CompositingRow[], cssKeywordValues: readonly string[]) {
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const globalKeywordRows = rows.filter((row) => !cssKeywordRows.includes(row));
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    },
  ];

  if (globalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groups={groups} />;
}

function supportedFormsTokenReference(anchorPrefix: string, rows: readonly CompositingRow[]) {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(rows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groups={groups} />;
}

function opacityGuidance(value: (typeof opacityValues)[number]) {
  if (value === "0") return "Makes the whole element fully transparent while it still keeps its layout space.";
  if (value === "100") return "Keeps the whole element fully opaque, the normal default for visible UI.";
  const amount = Number(value);
  if (amount <= 25) return `Use ${value}% opacity for very quiet overlays, disabled previews, or background-only hints.`;
  if (amount <= 60) return `Use ${value}% opacity when both the element and the backdrop should remain visible.`;
  return `Use ${value}% opacity when the element should stay readable while still softening into the backdrop.`;
}

function blendGuidance(mode: BlendMode, target: "element" | "background") {
  const subject = target === "element" ? "the element with its backdrop" : "background layers";
  if (mode === "normal") return `No blending; ${subject} paint in the usual source-over order.`;
  if (mode === "multiply") return `A separable darkening mode: overlapping colors become darker, like ink layers.`;
  if (mode === "screen") return `A separable lightening mode: overlapping colors become brighter, like projected light.`;
  if (mode === "overlay") return "Combines multiply and screen based on the backdrop, increasing contrast.";
  if (mode === "darken") return "Keeps the darker channel values from the two layers.";
  if (mode === "lighten") return "Keeps the lighter channel values from the two layers.";
  if (mode === "color-dodge") return "Brightens the backdrop strongly using the source color; small changes can look intense.";
  if (mode === "color-burn") return "Darkens the backdrop strongly using the source color; useful for punchy burn-in effects.";
  if (mode === "hard-light") return "Uses the source color to choose multiply or screen, creating a hard spotlight effect.";
  if (mode === "soft-light") return "A gentler contrast blend than hard-light, closer to soft studio lighting.";
  if (mode === "difference") return "Subtracts channel values so overlap inverts into high-contrast colors.";
  if (mode === "exclusion") return "A lower-contrast cousin of difference for softer inversion effects.";
  if (mode === "hue") return "A component mode: keeps backdrop lightness/saturation but uses the source hue.";
  if (mode === "saturation") return "A component mode: keeps backdrop hue/lightness but uses the source saturation.";
  if (mode === "color") return "A component mode: uses source hue and saturation while preserving backdrop lightness.";
  if (mode === "luminosity") return "A component mode: keeps backdrop color but uses the source lightness.";
  if (mode === "plus-darker") return "Darkens additive compositing results, useful for view-transition cross-fades.";
  return "Lightens additive compositing results, useful for avoiding dark flashes in cross-fades.";
}

function OpacitySample({ value }: { value: (typeof opacityValues)[number] }) {
  return (
    <LabeledSample label={`opacity:${value}`}>
      <div data-compositing-subject={`opacity:${value}`} className={`opacity:${value}`} style={box}>
        {value}%
      </div>
    </LabeledSample>
  );
}

function MixBlendSample({ mode }: { mode: BlendMode }) {
  return (
    <LabeledSample label={`mix-blend-mode:${mode}`}>
      <div style={{ position: "relative", width: 148, height: 80, background: "linear-gradient(135deg, #fde68a, #38bdf8)" }}>
        <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
        <div data-compositing-subject={`mix-blend-mode:${mode}`} className={`mix-blend-mode:${mode}`} style={{ ...box, position: "absolute", left: 30, top: 18, background: "#22d3ee" }}>
          {mode}
        </div>
      </div>
    </LabeledSample>
  );
}

function BackgroundBlendSample({ mode }: { mode: Exclude<BlendMode, "plus-darker" | "plus-lighter"> }) {
  return (
    <LabeledSample label={`bg-blend-mode:${mode}`}>
      <div data-compositing-subject={`bg-blend-mode:${mode}`} className={`bg-blend-mode:${mode}`} style={{ ...swatch, backgroundColor: "#3b82f6", backgroundImage: "linear-gradient(135deg,#ec4899,#facc15)" }}>
        {mode}
      </div>
    </LabeledSample>
  );
}

export function OpacityDemo() {
  const rows: CompositingRow[] = opacityValues.map((value) => ({ className: `opacity:${value}`, css: `opacity:${value}%;`, guidance: opacityGuidance(value) }));
  return (
    <DemoCanvasWithReference
      title="opacity"
      intro="Opacity controls how transparent the whole element is, including its descendants."
      examplesNote="Core opacity examples: transparent, muted, blended, and fully opaque whole-element states."
      reference={supportedFormsTokenReference("compositing-opacity", rows)}
      referenceNote="TeaCSS-supported opacity percentage forms."
    >
      <CompositingCoreExamples
        groups={[
          {
            title: "Whole-element opacity",
            note: "Use opacity for whole-element transparency; use color alpha utilities when only a color should become translucent.",
            samples: [<OpacitySample key="0" value="0" />, <OpacitySample key="25" value="25" />, <OpacitySample key="50" value="50" />, <OpacitySample key="75" value="75" />, <OpacitySample key="100" value="100" />],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function MixBlendModeDemo() {
  const rows: CompositingRow[] = blendModes.map((mode) => ({ className: `mix-blend-mode:${mode}`, css: `mix-blend-mode:${mode};`, guidance: blendGuidance(mode, "element") }));
  return (
    <DemoCanvasWithReference
      title="mix-blend-mode"
      intro="Mix blend mode blends an element with whatever is behind it."
      examplesNote="Core mix-blend-mode examples: normal painting, contrast blends, component blends, and additive transition blends."
      reference={cssKeywordTokenReference("compositing-mix-blend-mode", rows, blendModes)}
      referenceNote="CSS blend-mode keywords for mix-blend-mode."
    >
      <CompositingCoreExamples
        groups={[
          {
            title: "Separable blend modes",
            note: "Use blend modes for deliberate visual compositing. Separable modes work channel by channel.",
            samples: [<MixBlendSample key="normal" mode="normal" />, <MixBlendSample key="multiply" mode="multiply" />, <MixBlendSample key="screen" mode="screen" />, <MixBlendSample key="overlay" mode="overlay" />],
          },
          {
            title: "Component and additive modes",
            note: "Component modes swap hue, saturation, color, or luminosity; plus modes are useful for view-transition cross-fades.",
            samples: [<MixBlendSample key="color" mode="color" />, <MixBlendSample key="luminosity" mode="luminosity" />, <MixBlendSample key="plus-darker" mode="plus-darker" />, <MixBlendSample key="plus-lighter" mode="plus-lighter" />],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function IsolationDemo() {
  const rows: CompositingRow[] = [
    { className: "isolation:auto", css: "isolation:auto;", guidance: "Use the normal stacking and compositing behavior." },
    { className: "isolation:isolate", css: "isolation:isolate;", guidance: "Use to create a new stacking context so descendant blend modes and z-index stay scoped." },
    ...cssWideGuidanceRows("isolation", "isolation"),
  ];
  return (
    <DemoCanvasWithReference
      title="isolation"
      intro="Isolation controls whether an element creates a new stacking context for compositing."
      examplesNote="Core isolation examples: normal compositing and an isolated stacking context."
      reference={cssKeywordTokenReference("compositing-isolation", rows, ["auto", "isolate"])}
      referenceNote="CSS keywords and global keywords for isolation."
    >
      <CompositingCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "It has no standalone visual effect; it matters when descendants blend, overlap, or stack.",
            samples: [
              <div key="auto" data-compositing-subject="isolation:auto" className="isolation:auto relative" style={{ ...frame, height: 48, position: "relative" }}>
                <span className="absolute top:2x left:2x" style={{ ...chip, position: "absolute", top: 8, left: 8 }}>
                  auto
                </span>
              </div>,
              <div key="isolate" data-compositing-subject="isolation:isolate" className="isolation:isolate relative" style={{ ...frame, height: 48, position: "relative" }}>
                <span className="absolute top:2x left:2x" style={{ ...chip, position: "absolute", top: 8, left: 8 }}>
                  isolated
                </span>
              </div>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function BackgroundBlendModeDemo() {
  const rows: CompositingRow[] = backgroundBlendModes.map((mode) => ({ className: `bg-blend-mode:${mode}`, css: `background-blend-mode:${mode};`, guidance: blendGuidance(mode, "background") }));
  return (
    <DemoCanvasWithReference
      title="background-blend-mode"
      intro="Background blend mode blends an element's own background layers with each other."
      examplesNote="Core background-blend-mode examples: normal painting, darkening, lightening, and component blends."
      reference={cssKeywordTokenReference("compositing-background-blend-mode", rows, backgroundBlendModes)}
      referenceNote="CSS blend-mode keywords for background-blend-mode."
    >
      <CompositingCoreExamples
        groups={[
          {
            title: "Layer blend modes",
            note: "Use this when the blend should happen within one element rather than between an element and its backdrop.",
            samples: [<BackgroundBlendSample key="normal" mode="normal" />, <BackgroundBlendSample key="multiply" mode="multiply" />, <BackgroundBlendSample key="screen" mode="screen" />, <BackgroundBlendSample key="overlay" mode="overlay" />, <BackgroundBlendSample key="color" mode="color" />],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
