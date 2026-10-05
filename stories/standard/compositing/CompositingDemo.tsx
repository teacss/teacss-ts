import { cssWideGuidanceRows } from "@teacss/storybooks/standard/cssWideKeywords";
import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { type RuleGuidanceRow, type RuleReferenceGroup, ruleFrameClassName } from "@teacss/storybooks/standard/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { BrowserGatedCssNote } from "@teacss/storybooks/standard/SupportNotes";
import { referenceRows, rowsByTokenValue } from "@teacss/storybooks/standard/tokenReferenceRows";
import type { ReactNode } from "react";

type CompositingRow = RuleGuidanceRow;
type CompositingExampleGroup = CoreExampleGroup<ReactNode>;

const boxClassName = "box-sizing:border-box w:[120px] h:[56px] d:grid place-items:center text-color:primary-100 bg-color:primary-900";
const blendStageClassName = "pos:relative w:[148px] h:[80px] overflow:hidden bg-image:[linear-gradient(135deg,#fde68a,#38bdf8)]";
const blendLayerClassName = "pos:absolute w:[120px] h:[56px] d:grid place-items:center text-color:white";
const backgroundBlendSwatchClassName = "box-sizing:border-box w:[160px] min-h:[64px] d:grid place-items:center p:2x text-color:white font-family:mono font-size:[12px] text-align:center bg-color:blue-500 bg-image:[linear-gradient(135deg,#ec4899,#facc15)]";
const isolationSceneClassName = `${ruleFrameClassName} pos:relative box-sizing:border-box w:[min(100%,240px)] min-h:[108px] overflow:hidden bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]`;
const isolationBackdropClassName = "pos:absolute i:0 bg-image:[linear-gradient(135deg,#fde68a_0%,#fde68a_48%,#38bdf8_48%,#38bdf8_100%)]";
const isolationGroupClassName = "pos:relative d:grid align-content:space-between gap:2x min-h:[108px] p:3x";
const isolationCaptionClassName = "pos:relative max-w:[25ch] font-size:[11.5px] line-height:[1.35] font-weight:7x text-color:[#172554]";
const isolationBlenderClassName = "mix-blend-mode:multiply justify-self:end d:grid place-items:center w:[112px] min-h:[48px] p:2x bg-color:cyan-400 text-color:[#172554] font-size:[12px] font-weight:7x text-align:center";
const opacityValues = ["0", "5", "10", "20", "25", "30", "40", "50", "60", "70", "75", "80", "90", "95", "100"] as const;
const blendModes = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter"] as const;
const backgroundBlendModes = blendModes;
type BlendMode = (typeof blendModes)[number];
const compositingSourceHint = [
  "opacity:0 opacity:5 opacity:10 opacity:20 opacity:25 opacity:30 opacity:40 opacity:50 opacity:60 opacity:70 opacity:75 opacity:80 opacity:90 opacity:95 opacity:100",
  "mix-blend-mode:normal mix-blend-mode:multiply mix-blend-mode:screen mix-blend-mode:overlay mix-blend-mode:darken mix-blend-mode:lighten mix-blend-mode:color-dodge mix-blend-mode:color-burn mix-blend-mode:hard-light mix-blend-mode:soft-light mix-blend-mode:difference mix-blend-mode:exclusion mix-blend-mode:hue mix-blend-mode:saturation mix-blend-mode:color mix-blend-mode:luminosity mix-blend-mode:plus-lighter",
  "bg-blend-mode:normal bg-blend-mode:multiply bg-blend-mode:screen bg-blend-mode:overlay bg-blend-mode:darken bg-blend-mode:lighten bg-blend-mode:color-dodge bg-blend-mode:color-burn bg-blend-mode:hard-light bg-blend-mode:soft-light bg-blend-mode:difference bg-blend-mode:exclusion bg-blend-mode:hue bg-blend-mode:saturation bg-blend-mode:color bg-blend-mode:luminosity bg-blend-mode:plus-lighter",
].join(" ");
function CompositingCoreExamples({ groups }: { groups: readonly CompositingExampleGroup[] }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-compositing-example-list" renderSamples={(group) => <div className={demoSampleGridClassName}>{group.samples}</div>} rowAttribute="data-compositing-example-row" sourceHint={compositingSourceHint} />;
}

function cssKeywordTokenReference(anchorPrefix: string, rows: readonly CompositingRow[], cssKeywordValues: readonly string[]) {
  const cssKeywordRows = rowsByTokenValue(rows, cssKeywordValues);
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
  if (value === "100") return "Adds no group transparency, preserving the authored alpha of the element and its descendants.";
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
  if (mode === "hue") return "A non-separable component mode: source hue with backdrop saturation and luminosity.";
  if (mode === "saturation") return "A non-separable component mode: source saturation with backdrop hue and luminosity.";
  if (mode === "color") return "A non-separable component mode: source hue and saturation with backdrop luminosity.";
  if (mode === "luminosity") return "A non-separable component mode: source luminosity with backdrop hue and saturation.";
  return "Lightens additive compositing results, useful for avoiding dark flashes in cross-fades.";
}

function OpacitySample({ value }: { value: (typeof opacityValues)[number] }) {
  return (
    <LabeledSample label={`opacity:${value}`}>
      <div data-compositing-subject={`opacity:${value}`} className={`opacity:${value} ${boxClassName}`}>
        {value}%
      </div>
    </LabeledSample>
  );
}

function MixBlendSample({ mode }: { mode: BlendMode }) {
  return (
    <LabeledSample label={`mix-blend-mode:${mode}`}>
      <div className={blendStageClassName}>
        <div className={`${blendLayerClassName} i-l:0 i-t:0 bg-color:pink-500`} />
        <div data-compositing-subject={`mix-blend-mode:${mode}`} className={`mix-blend-mode:${mode} ${blendLayerClassName} i-l:[30px] i-t:[18px] bg-color:cyan-400`}>
          {mode}
        </div>
      </div>
    </LabeledSample>
  );
}

function BackgroundBlendSample({ mode }: { mode: BlendMode }) {
  return (
    <LabeledSample label={`bg-blend-mode:${mode}`}>
      <div data-compositing-subject={`bg-blend-mode:${mode}`} className={`bg-blend-mode:${mode} ${backgroundBlendSwatchClassName}`}>
        {mode}
      </div>
    </LabeledSample>
  );
}

function IsolationSample({ className, label }: { className: "isolation:auto" | "isolation:isolate"; label: string }) {
  return (
    <LabeledSample label={className} className="flex-grow:1 flex-shrink:1 flex-basis:[240px] min-w:0 max-w:100%">
      <div data-isolation-scene="" className={isolationSceneClassName}>
        <div data-isolation-backdrop="" className={isolationBackdropClassName} aria-hidden="true" />
        <div data-compositing-subject={className} className={`${className} ${isolationGroupClassName}`}>
          <span className={isolationCaptionClassName}>{label}</span>
          <span data-isolation-blender="" className={isolationBlenderClassName}>
            multiply child
          </span>
        </div>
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
      examplesNote="Core opacity examples: transparent, muted, blended, and no-additional-group-transparency states."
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
            note: "Component modes swap hue, saturation, color, or luminosity; plus-lighter is useful for view-transition cross-fades.",
            samples: [<MixBlendSample key="color" mode="color" />, <MixBlendSample key="luminosity" mode="luminosity" />, <MixBlendSample key="plus-lighter" mode="plus-lighter" />],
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
            note: "Isolation needs a compositing context to become visible: auto lets the descendant blend with the scene behind the group, while isolate keeps that descendant blend inside the group.",
            samples: [<IsolationSample key="auto" className="isolation:auto" label="outer backdrop can affect the child" />, <IsolationSample key="isolate" className="isolation:isolate" label="outer backdrop is outside this blend group" />],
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
      intro="Background blend mode blends each background image with the layers below it and, at the bottom, the element's background color."
      examplesNote="Core background-blend-mode examples: normal painting, darkening, lightening, and component blends."
      reference={cssKeywordTokenReference("compositing-background-blend-mode", rows, backgroundBlendModes)}
      referenceNote="CSS blend-mode keywords for background-blend-mode."
    >
      <BrowserGatedCssNote property="background-blend-mode" value="plus-lighter" effect="the additive blend result in every browser" />
      <CompositingCoreExamples
        groups={[
          {
            title: "Layer blend modes",
            note: "Use this when the blend should happen within one element rather than between an element and its backdrop.",
            samples: [
              <BackgroundBlendSample key="normal" mode="normal" />,
              <BackgroundBlendSample key="multiply" mode="multiply" />,
              <BackgroundBlendSample key="screen" mode="screen" />,
              <BackgroundBlendSample key="overlay" mode="overlay" />,
              <BackgroundBlendSample key="color" mode="color" />,
              <BackgroundBlendSample key="plus-lighter" mode="plus-lighter" />,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
