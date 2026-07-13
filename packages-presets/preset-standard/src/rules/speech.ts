import type { DynamicRule, Rule, RuleMeta } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

const decibelRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)dB$/i;
const frequencyRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:Hz|kHz)$/i;
const semitoneRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)st$/i;
const numberRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
const signedPercentRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)%$/;
const nonNegativePercentLikeRe = /^\+?(?:\d+(?:\.\d+)?|\.\d+)%?$/;

type SpeechValueResolver = (value: string) => string | number | undefined;

function arbitraryCssVarGlobal(value: string) {
  return h.bracket.cssvar.global(value);
}

function nonNegativeTime(value: string) {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary.startsWith("-") ? undefined : h.time(arbitrary);
  if (value.startsWith("-")) return;
  return h.time(value);
}

function cueValue(value: string) {
  return h.bracket.cssvar.global.url(value);
}

function voiceBalance(value: string) {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  if (!numberRe.test(candidate)) return;
  const balance = Number(candidate);
  return balance >= -100 && balance <= 100 ? balance : undefined;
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

function speechValueRule(matcher: RegExp, property: string, resolve: SpeechValueResolver, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: resolve(value) }), { autocomplete }];
}

export const speech: Rule<Theme>[] = [
  // Aural box model: pause is outside cue, cue is outside rest.
  ...makeStaticRules("pause-before", constants.speechBoundaryValues),
  ...makeStaticRules("pause-after", constants.speechBoundaryValues),

  ...makeStaticRules("rest-before", constants.speechBoundaryValues),
  ...makeStaticRules("rest-after", constants.speechBoundaryValues),

  ...makeStaticRules("cue-before", constants.cueValues),
  ...makeStaticRules("cue-after", constants.cueValues),

  // Speaking and voice controls.
  ...makeStaticRules("speak", constants.speakValues),

  ...makeStaticRules("voice-balance", constants.voiceBalanceValues),
  ...makeStaticRules("voice-duration", constants.voiceDurationValues),
  ...makeStaticRules("voice-family", constants.voiceFamilyValues),
  ...makeStaticRules("voice-pitch", constants.voicePitchRangeValues),
  ...makeStaticRules("voice-range", constants.voicePitchRangeValues),
  ...makeStaticRules("voice-rate", constants.voiceRateValues),
  ...makeStaticRules("voice-stress", constants.voiceStressValues),
  ...makeStaticRules("voice-volume", constants.voiceVolumeValues),
  speechValueRule(/^pause-before:(.+)$/, "pause-before", nonNegativeTime, ["pause-before:<ms>", "pause-before:(none|weak|medium|strong)", "pause-before:[]"]),
  speechValueRule(/^pause-after:(.+)$/, "pause-after", nonNegativeTime, ["pause-after:<ms>", "pause-after:(none|weak|medium|strong)", "pause-after:[]"]),
  speechValueRule(/^rest-before:(.+)$/, "rest-before", nonNegativeTime, ["rest-before:<ms>", "rest-before:(none|weak|medium|strong)", "rest-before:[]"]),
  speechValueRule(/^rest-after:(.+)$/, "rest-after", nonNegativeTime, ["rest-after:<ms>", "rest-after:(none|weak|medium|strong)", "rest-after:[]"]),
  speechValueRule(/^cue-before:(.+)$/, "cue-before", cueValue, ["cue-before:none", "cue-before:[url(#chime)_-3dB]"]),
  speechValueRule(/^cue-after:(.+)$/, "cue-after", cueValue, ["cue-after:none", "cue-after:[url(#chime)]"]),
  speechValueRule(/^speak:(.+)$/, "speak", arbitraryCssVarGlobal, ["speak:(auto|never|always)"]),
  speechValueRule(/^voice-balance:(.+)$/, "voice-balance", voiceBalance, ["voice-balance:(left|center|right)", "voice-balance:<num>"]),
  speechValueRule(/^voice-duration:(.+)$/, "voice-duration", nonNegativeTime, ["voice-duration:auto", "voice-duration:<ms>"]),
  speechValueRule(/^voice-family:(.+)$/, "voice-family", arbitraryCssVarGlobal, ["voice-family:(male|female|neutral|preserve)", "voice-family:[announcer,_old_male]"]),
  speechValueRule(/^voice-pitch:(.+)$/, "voice-pitch", signedAcousticValue, ["voice-pitch:(x-low|low|medium|high|x-high)", "voice-pitch:+2st", "voice-pitch:[200Hz_absolute]"]),
  speechValueRule(/^voice-range:(.+)$/, "voice-range", signedAcousticValue, ["voice-range:(x-low|low|medium|high|x-high)", "voice-range:50%"]),
  speechValueRule(/^voice-rate:(.+)$/, "voice-rate", voiceRate, ["voice-rate:(normal|slow|fast)", "voice-rate:<percent>", "voice-rate:[fast_120%]"]),
  speechValueRule(/^voice-stress:(.+)$/, "voice-stress", arbitraryCssVarGlobal, ["voice-stress:(normal|strong|moderate|none|reduced)"]),
  speechValueRule(/^voice-volume:(.+)$/, "voice-volume", signedDecibelValue, ["voice-volume:(silent|soft|medium|loud)", "voice-volume:-6dB", "voice-volume:[soft_-3dB]"]),
];
