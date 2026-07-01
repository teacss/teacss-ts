import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

const signedDecimal = "[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
const decibelRe = new RegExp(`^${signedDecimal}dB$`, "i");
const frequencyRe = new RegExp(`^${signedDecimal}(?:Hz|kHz)$`, "i");
const semitoneRe = new RegExp(`^${signedDecimal}st$`, "i");
const signedPercentRe = new RegExp(`^${signedDecimal}%$`);
const nonNegativePercentLikeRe = /^(?:\+?(?:\d+(?:\.\d+)?|\.\d+)%?|\d+(?:\.\d+)?)$/;
const rawUrlRe = /^url\(.+\)$/i;

function arbitraryCssVarGlobal(value: string) {
  return h.bracket.cssvar.global(value);
}

function nonNegativeTime(value: string) {
  if (value.startsWith("-")) return;
  return arbitraryCssVarGlobal(value) ?? h.time(value);
}

function cueValue(value: string) {
  return arbitraryCssVarGlobal(value) ?? (rawUrlRe.test(value) ? value : undefined);
}

function voiceBalance(value: string) {
  const fallback = arbitraryCssVarGlobal(value);
  if (fallback != null) return fallback;
  const n = h.number(value);
  return typeof n === "number" && n >= -100 && n <= 100 ? n : undefined;
}

function signedAcousticValue(value: string) {
  const fallback = arbitraryCssVarGlobal(value);
  if (fallback != null) return fallback;
  return decibelRe.test(value) || frequencyRe.test(value) || semitoneRe.test(value) || signedPercentRe.test(value) ? value : undefined;
}

function signedDecibelValue(value: string) {
  const fallback = arbitraryCssVarGlobal(value);
  if (fallback != null) return fallback;
  return decibelRe.test(value) ? value : undefined;
}

function voiceRate(value: string) {
  const fallback = arbitraryCssVarGlobal(value);
  if (fallback != null) return fallback;
  if (!nonNegativePercentLikeRe.test(value)) return;
  return value.endsWith("%") ? value : `${value}%`;
}

export const speech: Rule<Theme>[] = [
  // Aural box model: pause is outside cue, cue is outside rest.
  ...makeStaticRules("pause-before", constants.speechBoundaryValues),
  ...makeStaticRules("pause-after", constants.speechBoundaryValues),
  ...makeStaticRules("pause", constants.speechBoundaryValues),
  [/^pause-before:(.+)$/, ([, v]) => ({ "pause-before": nonNegativeTime(v) }), { autocomplete: ["pause-before:<ms>", "pause-before:(none|weak|medium|strong)", "pause-before:[]"] }],
  [/^pause-after:(.+)$/, ([, v]) => ({ "pause-after": nonNegativeTime(v) }), { autocomplete: ["pause-after:<ms>", "pause-after:(none|weak|medium|strong)", "pause-after:[]"] }],
  [/^pause:(.+)$/, ([, v]) => ({ pause: nonNegativeTime(v) }), { autocomplete: ["pause:<ms>", "pause:(none|weak|medium|strong)", "pause:[30ms_40ms]"] }],

  ...makeStaticRules("rest-before", constants.speechBoundaryValues),
  ...makeStaticRules("rest-after", constants.speechBoundaryValues),
  ...makeStaticRules("rest", constants.speechBoundaryValues),
  [/^rest-before:(.+)$/, ([, v]) => ({ "rest-before": nonNegativeTime(v) }), { autocomplete: ["rest-before:<ms>", "rest-before:(none|weak|medium|strong)", "rest-before:[]"] }],
  [/^rest-after:(.+)$/, ([, v]) => ({ "rest-after": nonNegativeTime(v) }), { autocomplete: ["rest-after:<ms>", "rest-after:(none|weak|medium|strong)", "rest-after:[]"] }],
  [/^rest:(.+)$/, ([, v]) => ({ rest: nonNegativeTime(v) }), { autocomplete: ["rest:<ms>", "rest:(none|weak|medium|strong)", "rest:[80ms_120ms]"] }],

  ...makeStaticRules("cue-before", constants.cueValues),
  ...makeStaticRules("cue-after", constants.cueValues),
  ...makeStaticRules("cue", constants.cueValues),
  [/^cue-before:(.+)$/, ([, v]) => ({ "cue-before": cueValue(v) }), { autocomplete: ["cue-before:none", "cue-before:[url(#chime)_-3dB]"] }],
  [/^cue-after:(.+)$/, ([, v]) => ({ "cue-after": cueValue(v) }), { autocomplete: ["cue-after:none", "cue-after:[url(#chime)]"] }],
  [/^cue:(.+)$/, ([, v]) => ({ cue: cueValue(v) }), { autocomplete: ["cue:none", "cue:[url(#chime)_none]"] }],

  // Speaking and voice controls.
  ...makeStaticRules("speak", constants.speakValues),
  [/^speak:(.+)$/, ([, v]) => ({ speak: arbitraryCssVarGlobal(v) }), { autocomplete: ["speak:(auto|never|always)"] }],
  ...makeStaticRules("speak-as", constants.speakAsValues),
  [/^speak-as:(.+)$/, ([, v]) => ({ "speak-as": arbitraryCssVarGlobal(v) }), { autocomplete: ["speak-as:(normal|spell-out|digits)", "speak-as:[spell-out_digits]"] }],

  ...makeStaticRules("voice-balance", constants.voiceBalanceValues),
  [/^voice-balance:(.+)$/, ([, v]) => ({ "voice-balance": voiceBalance(v) }), { autocomplete: ["voice-balance:(left|center|right)", "voice-balance:<num>"] }],
  ...makeStaticRules("voice-duration", constants.voiceDurationValues),
  [/^voice-duration:(.+)$/, ([, v]) => ({ "voice-duration": nonNegativeTime(v) }), { autocomplete: ["voice-duration:auto", "voice-duration:<ms>"] }],
  ...makeStaticRules("voice-family", constants.voiceFamilyValues),
  [/^voice-family:(.+)$/, ([, v]) => ({ "voice-family": arbitraryCssVarGlobal(v) }), { autocomplete: ["voice-family:(male|female|neutral|preserve)", "voice-family:[announcer,_old_male]"] }],
  ...makeStaticRules("voice-pitch", constants.voicePitchRangeValues),
  [/^voice-pitch:(.+)$/, ([, v]) => ({ "voice-pitch": signedAcousticValue(v) }), { autocomplete: ["voice-pitch:(x-low|low|medium|high|x-high)", "voice-pitch:+2st", "voice-pitch:[200Hz_absolute]"] }],
  ...makeStaticRules("voice-range", constants.voicePitchRangeValues),
  [/^voice-range:(.+)$/, ([, v]) => ({ "voice-range": signedAcousticValue(v) }), { autocomplete: ["voice-range:(x-low|low|medium|high|x-high)", "voice-range:50%"] }],
  ...makeStaticRules("voice-rate", constants.voiceRateValues),
  [/^voice-rate:(.+)$/, ([, v]) => ({ "voice-rate": voiceRate(v) }), { autocomplete: ["voice-rate:(normal|slow|fast)", "voice-rate:<percent>", "voice-rate:[fast_120%]"] }],
  ...makeStaticRules("voice-stress", constants.voiceStressValues),
  [/^voice-stress:(.+)$/, ([, v]) => ({ "voice-stress": arbitraryCssVarGlobal(v) }), { autocomplete: ["voice-stress:(normal|strong|moderate|none|reduced)"] }],
  ...makeStaticRules("voice-volume", constants.voiceVolumeValues),
  [/^voice-volume:(.+)$/, ([, v]) => ({ "voice-volume": signedDecibelValue(v) }), { autocomplete: ["voice-volume:(silent|soft|medium|loud)", "voice-volume:-6dB", "voice-volume:[soft_-3dB]"] }],
];
