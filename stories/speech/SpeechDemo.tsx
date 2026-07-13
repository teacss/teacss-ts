import type { ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoFrameClassName, demoSampleLabelClassName } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { isGlobalKeywordValue, referenceRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const speechTable = tables.speech as GeneratedVocabTable;

const sampleGridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(150px,1fr))] gap:[10px]";
const sampleCardClassName = `${demoFrameClassName} d:grid gap:2x align-content:start min-h:[90px]`;
const pillClassName = "d:inline-block radius:[6px] p-x:[10px] p-y:2x bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_14%,transparent)]";
const auralRailClassName = `${demoFrameClassName} box-sizing:border d:grid grid-columns:[repeat(7,minmax(88px,1fr))] gap:2x w:full max-w:full min-w:0 overflow-x:auto`;
const auralCellClassName = "d:grid place-items:center min-h:[58px] radius:2x p-x:[10px] p-y:2x text-align:center font-size:[12px] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_14%,transparent)]";
const examplesStackClassName = "d:grid gap:3x min-w:0";

type SpeechExampleSample = {
  key: string;
  node: ReactNode;
};

function speechGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value.startsWith("$")) return `Reads ${property} from a CSS variable so an aural theme can tune speech output in one place.`;
  if (value.startsWith("[")) return `Uses an explicit CSS value for ${property}; underscores become spaces inside the emitted declaration.`;
  if (property === "pause" || property.startsWith("pause-")) return `Sets the outer aural pause boundary to ${value}.`;
  if (property === "rest" || property.startsWith("rest-")) return `Sets the inner aural rest boundary to ${value}.`;
  if (property === "cue" || property.startsWith("cue-")) return `Sets an aural cue value to ${value}, usually an audio URL or none.`;
  if (property === "speak") return `Controls whether this element participates in aural rendering with ${value}.`;
  if (property === "speak-as") return `Pronounces content with the ${value} speech mode.`;
  if (property === "voice-rate") return `Adjusts speech synthesis speed with ${value}.`;
  if (property === "voice-volume") return `Adjusts speech synthesis loudness with ${value}.`;
  if (property === "voice-family") return `Chooses the speech synthesis voice family ${value}.`;
  if (property.startsWith("voice-")) return `Adjusts ${property.replace("voice-", "voice ")} for speech synthesis with ${value}.`;
  return `Sets ${property} to ${value}.`;
}

function isSupportedSpeechForm(value: string) {
  return value.startsWith("$") || value.startsWith("[") || value.includes("(") || /^-?\d/.test(value);
}

function SpeechTokenReference({ property }: { property: string }) {
  const rows = rowsForGeneratedGuidance(speechTable, property, (value) => speechGuidance(property, value));
  const supportedRows = rows.filter((row) => isSupportedSpeechForm(row.value));
  const globalRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const cssKeywordRows = rows.filter((row) => !isSupportedSpeechForm(row.value) && !isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    },
  ];

  if (supportedRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedRows),
    });
  }

  groups.push({
    title: tokenReferenceTitles.globalKeywords,
    dataValue: "global-keywords",
    rows: referenceRows(globalRows),
  });

  return <TokenReferenceGroups anchorPrefix={`speech-${property}`} groups={groups} />;
}

function SpeechCoreExamples({ groups }: { groups: readonly CoreExampleGroup<SpeechExampleSample>[] }) {
  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-speech-example-list"
      renderSamples={(group) => (
        <div className={examplesStackClassName}>
          {group.samples.map((sample) => (
            <div key={sample.key} data-speech-example-sample="" className="min-w:0">
              {sample.node}
            </div>
          ))}
        </div>
      )}
      rowAttribute="data-speech-example-row"
    />
  );
}

function AuralBoxDiagram() {
  return (
    <section data-speech-aural-rail="" className={auralRailClassName} aria-label="Aural box boundary order">
      <div className={`pause-before:strong ${auralCellClassName}`}>
        <span>pause before</span>
      </div>
      <div className={`cue-before:url(#chime) ${auralCellClassName}`}>
        <span>cue before</span>
      </div>
      <div className={`rest-before:80 ${auralCellClassName}`}>
        <span>rest before</span>
      </div>
      <div className={`speak:always ${auralCellClassName}`}>
        <span>spoken box</span>
      </div>
      <div className={`rest-after:80 ${auralCellClassName}`}>
        <span>rest after</span>
      </div>
      <div className={`cue-after:none ${auralCellClassName}`}>
        <span>cue after</span>
      </div>
      <div className={`pause-after:strong ${auralCellClassName}`}>
        <span>pause after</span>
      </div>
    </section>
  );
}

function BoundarySamples() {
  return (
    <div className={sampleGridClassName}>
      <div className={`pause:200 ${sampleCardClassName}`}>
        <code className={pillClassName}>pause:200</code>
        <p className={demoSampleLabelClassName}>A shorthand sets both outer pauses.</p>
      </div>
      <div className={`rest:120 ${sampleCardClassName}`}>
        <code className={pillClassName}>rest:120</code>
        <p className={demoSampleLabelClassName}>A shorthand sets both inner rests.</p>
      </div>
      <div className={`cue:[url(#chime)_none] ${sampleCardClassName}`}>
        <code className={pillClassName}>cue:[url(#chime)_none]</code>
        <p className={demoSampleLabelClassName}>A cue shorthand sets before and after audio cues.</p>
      </div>
    </div>
  );
}

function VoiceSamples() {
  return (
    <div className={sampleGridClassName}>
      <div className={`voice-family:male voice-rate:fast voice-volume:loud ${sampleCardClassName}`}>
        <code className={pillClassName}>voice-family:male voice-rate:fast voice-volume:loud</code>
        <p className={demoSampleLabelClassName}>voice family, speed, and loudness</p>
      </div>
      <div className={`voice-pitch:high voice-range:low voice-stress:moderate ${sampleCardClassName}`}>
        <code className={pillClassName}>voice-pitch:high voice-range:low voice-stress:moderate</code>
        <p className={demoSampleLabelClassName}>pitch, range, and stress</p>
      </div>
      <div className={`voice-balance:leftwards voice-duration:500 ${sampleCardClassName}`}>
        <code className={pillClassName}>voice-balance:leftwards voice-duration:500</code>
        <p className={demoSampleLabelClassName}>stereo balance and target duration</p>
      </div>
    </div>
  );
}

function SpeakSamples() {
  return (
    <div className={sampleGridClassName}>
      <div className={`speak:auto ${sampleCardClassName}`}>
        <code className={pillClassName}>speak:auto</code>
        <p className={demoSampleLabelClassName}>Aural rendering sample for speech output.</p>
      </div>
      <div className={`speak:never ${sampleCardClassName}`}>
        <code className={pillClassName}>speak:never</code>
        <p className={demoSampleLabelClassName}>Aural rendering sample for speech output.</p>
      </div>
      <div className={`speak:always ${sampleCardClassName}`}>
        <code className={pillClassName}>speak:always</code>
        <p className={demoSampleLabelClassName}>Aural rendering sample for speech output.</p>
      </div>
    </div>
  );
}

const speechReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for CSS Speech. Browser support is non-visual and currently uneven, so these rows keep the real TeaCSS classes inspectable without promising visible output.";

function SpeechDemo({ property, intro, examplesNote, groups }: { property: string; intro: ReactNode; examplesNote: ReactNode; groups: readonly CoreExampleGroup<SpeechExampleSample>[] }) {
  return (
    <DemoCanvasWithReference title={property} intro={intro} examplesNote={examplesNote} reference={<SpeechTokenReference property={property} />} referenceNote={speechReferenceNote}>
      <SpeechCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function BoundaryDemo({ property, subject }: { property: string; subject: string }) {
  const groups: readonly CoreExampleGroup<SpeechExampleSample>[] = [
    {
      title: "Aural box order",
      note: "The aural box order is pause, cue, rest, spoken content, rest, cue, pause.",
      samples: [{ key: "aural-order", node: <AuralBoxDiagram /> }],
    },
    {
      title: "Boundary shorthands",
      note: "Pause, rest, and cue shorthands set the outer and inner aural boundaries around spoken content.",
      samples: [{ key: "boundary-samples", node: <BoundarySamples /> }],
    },
  ];

  return <SpeechDemo property={property} intro={`${property} controls ${subject} in the CSS Speech aural box model.`} examplesNote="Each row shows where aural boundary utilities sit in the speech box model and how shorthands author before/after values together." groups={groups} />;
}

function VoiceDemo({ property, subject }: { property: string; subject: string }) {
  const groups: readonly CoreExampleGroup<SpeechExampleSample>[] = [
    {
      title: "Voice output",
      note: "Voice utilities tune the synthesized voice, not the visual layout box.",
      samples: [{ key: "voice-samples", node: <VoiceSamples /> }],
    },
  ];

  return <SpeechDemo property={property} intro={`${property} controls ${subject} for aural speech synthesis voice output.`} examplesNote="Each example combines speech synthesis controls so the emitted classes stay inspectable even when the browser has no visible effect." groups={groups} />;
}

export function PauseDemo() {
  return <BoundaryDemo property="pause" subject="both outer pauses" />;
}

export function PauseBeforeDemo() {
  return <BoundaryDemo property="pause-before" subject="the outer pause before speech" />;
}

export function PauseAfterDemo() {
  return <BoundaryDemo property="pause-after" subject="the outer pause after speech" />;
}

export function RestDemo() {
  return <BoundaryDemo property="rest" subject="both inner rests" />;
}

export function RestBeforeDemo() {
  return <BoundaryDemo property="rest-before" subject="the inner rest before speech" />;
}

export function RestAfterDemo() {
  return <BoundaryDemo property="rest-after" subject="the inner rest after speech" />;
}

export function CueDemo() {
  return <BoundaryDemo property="cue" subject="both audio cues" />;
}

export function CueBeforeDemo() {
  return <BoundaryDemo property="cue-before" subject="the audio cue before speech" />;
}

export function CueAfterDemo() {
  return <BoundaryDemo property="cue-after" subject="the audio cue after speech" />;
}

export function SpeakDemo() {
  const groups: readonly CoreExampleGroup<SpeechExampleSample>[] = [
    {
      title: "Aural inclusion",
      note: "speak controls whether content participates in aural rendering independently from visual display.",
      samples: [{ key: "speak-samples", node: <SpeakSamples /> }],
    },
  ];

  return <SpeechDemo property="speak" intro="speak controls whether an element is included in aural rendering." examplesNote="Each example keeps the aural rendering class visible while documenting the intended speech-tree behavior." groups={groups} />;
}

export function VoiceBalanceDemo() {
  return <VoiceDemo property="voice-balance" subject="left/right aural balance" />;
}

export function VoiceDurationDemo() {
  return <VoiceDemo property="voice-duration" subject="target speech duration" />;
}

export function VoiceFamilyDemo() {
  return <VoiceDemo property="voice-family" subject="voice family selection" />;
}

export function VoicePitchDemo() {
  return <VoiceDemo property="voice-pitch" subject="voice pitch" />;
}

export function VoiceRangeDemo() {
  return <VoiceDemo property="voice-range" subject="voice pitch range" />;
}

export function VoiceRateDemo() {
  return <VoiceDemo property="voice-rate" subject="speech synthesis rate" />;
}

export function VoiceStressDemo() {
  return <VoiceDemo property="voice-stress" subject="voice stress" />;
}

export function VoiceVolumeDemo() {
  return <VoiceDemo property="voice-volume" subject="speech synthesis volume" />;
}
