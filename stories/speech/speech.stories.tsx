import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { CueAfterDemo, CueBeforeDemo, CueDemo, PauseAfterDemo, PauseBeforeDemo, PauseDemo, RestAfterDemo, RestBeforeDemo, RestDemo, SpeakAsDemo, SpeakDemo, VoiceBalanceDemo, VoiceDurationDemo, VoiceFamilyDemo, VoicePitchDemo, VoiceRangeDemo, VoiceRateDemo, VoiceStressDemo, VoiceVolumeDemo } from "./SpeechDemo";

const meta = {
  title: "standard/speech",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Speak: Story = standardStory("speech", "speak", SpeakDemo);
export const SpeakAs: Story = standardStory("speech", "speak-as", SpeakAsDemo);
export const VoiceFamily: Story = standardStory("speech", "voice-family", VoiceFamilyDemo);
export const VoiceRate: Story = standardStory("speech", "voice-rate", VoiceRateDemo);
export const VoicePitch: Story = standardStory("speech", "voice-pitch", VoicePitchDemo);
export const VoiceRange: Story = standardStory("speech", "voice-range", VoiceRangeDemo);
export const VoiceVolume: Story = standardStory("speech", "voice-volume", VoiceVolumeDemo);
export const VoiceStress: Story = standardStory("speech", "voice-stress", VoiceStressDemo);
export const VoiceBalance: Story = standardStory("speech", "voice-balance", VoiceBalanceDemo);
export const VoiceDuration: Story = standardStory("speech", "voice-duration", VoiceDurationDemo);
export const Pause: Story = standardStory("speech", "pause", PauseDemo);
export const PauseBefore: Story = standardStory("speech", "pause-before", PauseBeforeDemo);
export const PauseAfter: Story = standardStory("speech", "pause-after", PauseAfterDemo);
export const Rest: Story = standardStory("speech", "rest", RestDemo);
export const RestBefore: Story = standardStory("speech", "rest-before", RestBeforeDemo);
export const RestAfter: Story = standardStory("speech", "rest-after", RestAfterDemo);
export const Cue: Story = standardStory("speech", "cue", CueDemo);
export const CueBefore: Story = standardStory("speech", "cue-before", CueBeforeDemo);
export const CueAfter: Story = standardStory("speech", "cue-after", CueAfterDemo);
