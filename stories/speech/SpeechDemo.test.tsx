import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { CueAfterDemo, CueBeforeDemo, CueDemo, PauseAfterDemo, PauseBeforeDemo, PauseDemo, RestAfterDemo, RestBeforeDemo, RestDemo, SpeakAsDemo, SpeakDemo, VoiceBalanceDemo, VoiceDurationDemo, VoiceFamilyDemo, VoicePitchDemo, VoiceRangeDemo, VoiceRateDemo, VoiceStressDemo, VoiceVolumeDemo } from "./SpeechDemo";

const speechTable = tables.speech as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => speechTable[property]?.map((row) => row.class) ?? [];

const speechDemos: [string, ComponentType][] = [
  ["pause", PauseDemo],
  ["pause-before", PauseBeforeDemo],
  ["pause-after", PauseAfterDemo],
  ["rest", RestDemo],
  ["rest-before", RestBeforeDemo],
  ["rest-after", RestAfterDemo],
  ["cue", CueDemo],
  ["cue-before", CueBeforeDemo],
  ["cue-after", CueAfterDemo],
  ["speak", SpeakDemo],
  ["speak-as", SpeakAsDemo],
  ["voice-balance", VoiceBalanceDemo],
  ["voice-duration", VoiceDurationDemo],
  ["voice-family", VoiceFamilyDemo],
  ["voice-pitch", VoicePitchDemo],
  ["voice-range", VoiceRangeDemo],
  ["voice-rate", VoiceRateDemo],
  ["voice-stress", VoiceStressDemo],
  ["voice-volume", VoiceVolumeDemo],
];

test.each(speechDemos)("%s demo teaches every generated CSS Speech token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(generatedTokens(property).length).toBeGreaterThan(0);
  expect(missingTokens).toEqual([]);
  expect(html).toContain("aural");
  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
});

test("speech demos explain the aural box and voice controls for beginners", () => {
  const html = renderToStaticMarkup(
    <>
      <PauseDemo />
      <RestDemo />
      <CueDemo />
      <SpeakDemo />
      <VoiceRateDemo />
      <VoiceVolumeDemo />
    </>,
  );

  expect(html).toContain("pause");
  expect(html).toContain("rest");
  expect(html).toContain("cue");
  expect(html).toContain("voice");
  expect(html).toContain("speech synthesis");
});
