import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { CueAfterDemo, CueBeforeDemo, PauseAfterDemo, PauseBeforeDemo, RestAfterDemo, RestBeforeDemo, SpeakDemo, VoiceBalanceDemo, VoiceDurationDemo, VoiceFamilyDemo, VoicePitchDemo, VoiceRangeDemo, VoiceRateDemo, VoiceStressDemo, VoiceVolumeDemo } from "./SpeechDemo";

const meta = {
  title: "standard/speech",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("speech");

export const Speak: Story = story("speak", SpeakDemo);
export const VoiceFamily: Story = story("voice-family", VoiceFamilyDemo);
export const VoiceRate: Story = story("voice-rate", VoiceRateDemo);
export const VoicePitch: Story = story("voice-pitch", VoicePitchDemo);
export const VoiceRange: Story = story("voice-range", VoiceRangeDemo);
export const VoiceVolume: Story = story("voice-volume", VoiceVolumeDemo);
export const VoiceStress: Story = story("voice-stress", VoiceStressDemo);
export const VoiceBalance: Story = story("voice-balance", VoiceBalanceDemo);
export const VoiceDuration: Story = story("voice-duration", VoiceDurationDemo);
export const PauseBefore: Story = story("pause-before", PauseBeforeDemo);
export const PauseAfter: Story = story("pause-after", PauseAfterDemo);
export const RestBefore: Story = story("rest-before", RestBeforeDemo);
export const RestAfter: Story = story("rest-after", RestAfterDemo);
export const CueBefore: Story = story("cue-before", CueBeforeDemo);
export const CueAfter: Story = story("cue-after", CueAfterDemo);
