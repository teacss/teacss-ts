import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoChip, demoFrame } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { BrowserGatedNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const speechTable = tables.speech as GeneratedVocabTable;

const sampleGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 };
const sampleCard: CSSProperties = { ...demoFrame, display: "grid", gap: 8, alignContent: "start", minHeight: 90 };
const pill: CSSProperties = { ...demoChip, background: "color-mix(in oklab, currentColor 7%, transparent)", outline: "1px solid color-mix(in oklab, currentColor 14%, transparent)" };
const miniLabel: CSSProperties = { margin: 0, color: "color-mix(in oklab, currentColor 58%, transparent)", fontSize: 12 };
const auralRail: CSSProperties = { ...demoFrame, display: "grid", gridTemplateColumns: "repeat(7,minmax(88px,1fr))", gap: 8, overflowX: "auto" };
const auralCell: CSSProperties = { ...pill, minHeight: 58, display: "grid", placeItems: "center", textAlign: "center", fontSize: 12 };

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

function GuidedSpeechSection({ property, note, children }: { property: string; note: ReactNode; children: ReactNode }) {
  return (
    <GeneratedRuleGuidanceSection table={speechTable} property={property} note={note} guidance={(value) => speechGuidance(property, value)} anchorPrefix={`speech-${property}`}>
      <BrowserGatedNote>Browser-gated non-visual reference: current browsers may return false for CSS.supports on CSS Speech values, so these rows keep the real TeaCSS classes inspectable and describe expected aural semantics instead of promising visible output.</BrowserGatedNote>
      {children}
    </GeneratedRuleGuidanceSection>
  );
}

function AuralBoxDiagram() {
  return (
    <div style={auralRail}>
      <div className="pause-before:strong" style={auralCell}>
        <span>pause before</span>
      </div>
      <div className="cue-before:url(#chime)" style={auralCell}>
        <span>cue before</span>
      </div>
      <div className="rest-before:80" style={auralCell}>
        <span>rest before</span>
      </div>
      <div className="speak:always" style={auralCell}>
        <span>spoken box</span>
      </div>
      <div className="rest-after:80" style={auralCell}>
        <span>rest after</span>
      </div>
      <div className="cue-after:none" style={auralCell}>
        <span>cue after</span>
      </div>
      <div className="pause-after:strong" style={auralCell}>
        <span>pause after</span>
      </div>
    </div>
  );
}

function BoundarySamples() {
  return (
    <div style={sampleGrid}>
      <div className="pause:200" style={sampleCard}>
        <code style={pill}>pause:200</code>
        <p style={miniLabel}>A shorthand sets both outer pauses.</p>
      </div>
      <div className="rest:120" style={sampleCard}>
        <code style={pill}>rest:120</code>
        <p style={miniLabel}>A shorthand sets both inner rests.</p>
      </div>
      <div className="cue:[url(#chime)_none]" style={sampleCard}>
        <code style={pill}>cue:[url(#chime)_none]</code>
        <p style={miniLabel}>A cue shorthand sets before and after audio cues.</p>
      </div>
    </div>
  );
}

function VoiceSamples() {
  return (
    <div style={sampleGrid}>
      <div className="voice-family:male voice-rate:fast voice-volume:loud" style={sampleCard}>
        <code style={pill}>voice-family:male voice-rate:fast voice-volume:loud</code>
        <p style={miniLabel}>voice family, speed, and loudness</p>
      </div>
      <div className="voice-pitch:high voice-range:low voice-stress:moderate" style={sampleCard}>
        <code style={pill}>voice-pitch:high voice-range:low voice-stress:moderate</code>
        <p style={miniLabel}>pitch, range, and stress</p>
      </div>
      <div className="voice-balance:leftwards voice-duration:500" style={sampleCard}>
        <code style={pill}>voice-balance:leftwards voice-duration:500</code>
        <p style={miniLabel}>stereo balance and target duration</p>
      </div>
    </div>
  );
}

function SpeakSamples() {
  return (
    <div style={sampleGrid}>
      <div className="speak:auto" style={sampleCard}>
        <code style={pill}>speak:auto</code>
        <p style={miniLabel}>Aural rendering sample for speech output.</p>
      </div>
      <div className="speak:never" style={sampleCard}>
        <code style={pill}>speak:never</code>
        <p style={miniLabel}>Aural rendering sample for speech output.</p>
      </div>
      <div className="speak:always" style={sampleCard}>
        <code style={pill}>speak:always</code>
        <p style={miniLabel}>Aural rendering sample for speech output.</p>
      </div>
      <div className="speak-as:spell-out" style={sampleCard}>
        <code style={pill}>speak-as:spell-out</code>
        <p style={miniLabel}>Aural rendering sample for speech output.</p>
      </div>
      <div className="speak-as:digits" style={sampleCard}>
        <code style={pill}>speak-as:digits</code>
        <p style={miniLabel}>Aural rendering sample for speech output.</p>
      </div>
      <div className="speak-as:literal-punctuation" style={sampleCard}>
        <code style={pill}>speak-as:literal-punctuation</code>
        <p style={miniLabel}>Aural rendering sample for speech output.</p>
      </div>
    </div>
  );
}

function SpeechDemo({ property, intro, note, children }: { property: string; intro: ReactNode; note: ReactNode; children: ReactNode }) {
  return (
    <DemoCanvas title={property} intro={intro}>
      <GuidedSpeechSection property={property} note={note}>
        {children}
      </GuidedSpeechSection>
    </DemoCanvas>
  );
}

function BoundaryDemo({ property, subject }: { property: string; subject: string }) {
  return (
    <SpeechDemo property={property} intro={`${property} controls ${subject} in the CSS Speech aural box model.`} note="The aural box order is pause, cue, rest, spoken content, rest, cue, pause.">
      <AuralBoxDiagram />
      <BoundarySamples />
    </SpeechDemo>
  );
}

function VoiceDemo({ property, subject }: { property: string; subject: string }) {
  return (
    <SpeechDemo property={property} intro={`${property} controls ${subject} for aural speech synthesis voice output.`} note="Voice utilities affect the synthesized voice, not the visual layout box.">
      <VoiceSamples />
    </SpeechDemo>
  );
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
  return (
    <SpeechDemo property="speak" intro="speak controls whether an element is included in aural rendering." note="Use speak when the speech tree needs a different inclusion decision from the visual tree.">
      <SpeakSamples />
    </SpeechDemo>
  );
}

export function SpeakAsDemo() {
  return (
    <SpeechDemo property="speak-as" intro="speak-as controls how text is pronounced during aural rendering." note="Pronunciation modes help speech synthesis spell out words, read digits, or preserve punctuation.">
      <SpeakSamples />
    </SpeechDemo>
  );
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
