import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { CueAfterDemo, CueBeforeDemo, CueDemo, PauseAfterDemo, PauseBeforeDemo, PauseDemo, RestAfterDemo, RestBeforeDemo, RestDemo, SpeakAsDemo, SpeakDemo, VoiceBalanceDemo, VoiceDurationDemo, VoiceFamilyDemo, VoicePitchDemo, VoiceRangeDemo, VoiceRateDemo, VoiceStressDemo, VoiceVolumeDemo } from "./SpeechDemo";

const meta = {
  title: "standard/speech",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Speak: Story = { name: "speak", render: propRender("speech", "speak", SpeakDemo) };
export const SpeakAs: Story = { name: "speak-as", render: propRender("speech", "speak-as", SpeakAsDemo) };
export const VoiceFamily: Story = { name: "voice-family", render: propRender("speech", "voice-family", VoiceFamilyDemo) };
export const VoiceRate: Story = { name: "voice-rate", render: propRender("speech", "voice-rate", VoiceRateDemo) };
export const VoicePitch: Story = { name: "voice-pitch", render: propRender("speech", "voice-pitch", VoicePitchDemo) };
export const VoiceRange: Story = { name: "voice-range", render: propRender("speech", "voice-range", VoiceRangeDemo) };
export const VoiceVolume: Story = { name: "voice-volume", render: propRender("speech", "voice-volume", VoiceVolumeDemo) };
export const VoiceStress: Story = { name: "voice-stress", render: propRender("speech", "voice-stress", VoiceStressDemo) };
export const VoiceBalance: Story = { name: "voice-balance", render: propRender("speech", "voice-balance", VoiceBalanceDemo) };
export const VoiceDuration: Story = { name: "voice-duration", render: propRender("speech", "voice-duration", VoiceDurationDemo) };
export const Pause: Story = { name: "pause", render: propRender("speech", "pause", PauseDemo) };
export const PauseBefore: Story = { name: "pause-before", render: propRender("speech", "pause-before", PauseBeforeDemo) };
export const PauseAfter: Story = { name: "pause-after", render: propRender("speech", "pause-after", PauseAfterDemo) };
export const Rest: Story = { name: "rest", render: propRender("speech", "rest", RestDemo) };
export const RestBefore: Story = { name: "rest-before", render: propRender("speech", "rest-before", RestBeforeDemo) };
export const RestAfter: Story = { name: "rest-after", render: propRender("speech", "rest-after", RestAfterDemo) };
export const Cue: Story = { name: "cue", render: propRender("speech", "cue", CueDemo) };
export const CueBefore: Story = { name: "cue-before", render: propRender("speech", "cue-before", CueBeforeDemo) };
export const CueAfter: Story = { name: "cue-after", render: propRender("speech", "cue-after", CueAfterDemo) };
