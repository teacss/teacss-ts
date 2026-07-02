import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/speech",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Speak: Story = { name: "speak", render: propRender("speech", "speak") };
export const SpeakAs: Story = { name: "speak-as", render: propRender("speech", "speak-as") };
export const VoiceFamily: Story = { name: "voice-family", render: propRender("speech", "voice-family") };
export const VoiceRate: Story = { name: "voice-rate", render: propRender("speech", "voice-rate") };
export const VoicePitch: Story = { name: "voice-pitch", render: propRender("speech", "voice-pitch") };
export const VoiceRange: Story = { name: "voice-range", render: propRender("speech", "voice-range") };
export const VoiceVolume: Story = { name: "voice-volume", render: propRender("speech", "voice-volume") };
export const VoiceStress: Story = { name: "voice-stress", render: propRender("speech", "voice-stress") };
export const VoiceBalance: Story = { name: "voice-balance", render: propRender("speech", "voice-balance") };
export const VoiceDuration: Story = { name: "voice-duration", render: propRender("speech", "voice-duration") };
export const Pause: Story = { name: "pause", render: propRender("speech", "pause") };
export const PauseBefore: Story = { name: "pause-before", render: propRender("speech", "pause-before") };
export const PauseAfter: Story = { name: "pause-after", render: propRender("speech", "pause-after") };
export const Rest: Story = { name: "rest", render: propRender("speech", "rest") };
export const RestBefore: Story = { name: "rest-before", render: propRender("speech", "rest-before") };
export const RestAfter: Story = { name: "rest-after", render: propRender("speech", "rest-after") };
export const Cue: Story = { name: "cue", render: propRender("speech", "cue") };
export const CueBefore: Story = { name: "cue-before", render: propRender("speech", "cue-before") };
export const CueAfter: Story = { name: "cue-after", render: propRender("speech", "cue-after") };
