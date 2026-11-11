import type { DynamicRule, Rule, RuleMeta } from "@teacss/core";
import { consumeCssEscape, consumeCssName, decodeCssIdentifier, h, isCssNameStartCharacter, makeGlobalRules, makeGlobalValueRule, toAsciiLowerCase } from "@teacss/rule-helpers";
import { areCssSubstitutionFallbacksValid, isCssVariableSubstitutionValue, normalizedCssIdentifier, splitTopLevelCommas, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { resolveNonnegativeTime } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import type { Theme } from "../types";

const cssNumberPrefixRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?/i;
const frequencyRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:Hz|kHz)$/i;
const semitoneRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)st$/i;
const numberRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
const signedPercentRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)%$/;
const nonNegativePercentLikeRe = /^\+?(?:\d+(?:\.\d+)?|\.\d+)%?$/;
const voiceVolumeKeywords = new Set(["x-soft", "soft", "medium", "loud", "x-loud"]);
const voiceVolumeSingleKeywords = new Set(["silent", ...voiceVolumeKeywords]);

type SpeechValueResolver = (value: string) => string | number | undefined;

function arbitraryCssVarGlobal(value: string) {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const commaItems = splitTopLevelCommas(arbitrary);
  const components = commaItems.flatMap((component) => splitTopLevelWhitespace(component));
  if ((commaItems.length > 1 || components.length > 1) && components.some((component) => h.global(component) != null)) return;
  return arbitrary;
}

function startsCssIdentifier(value: string, index: number): boolean {
  const first = value[index];
  const second = value[index + 1];
  if (isCssNameStartCharacter(first)) return true;
  if (first === "-") return second === "-" || isCssNameStartCharacter(second) || (second === "\\" && consumeCssEscape(value, index + 1) != null);
  return first === "\\" && consumeCssEscape(value, index) != null;
}

function startsCssNumber(value: string, index: number): boolean {
  const first = value[index];
  const second = value[index + 1];
  const third = value[index + 2];
  if (first != null && /\d/.test(first)) return true;
  if (first === ".") return second != null && /\d/.test(second);
  if (first !== "+" && first !== "-") return false;
  return (second != null && /\d/.test(second)) || (second === "." && third != null && /\d/.test(third));
}

function cssDimensionAt(value: string, start: number): { end: number; unit: string } | undefined {
  if (!startsCssNumber(value, start)) return;
  const number = cssNumberPrefixRe.exec(value.slice(start))?.[0];
  if (number == null) return;
  const unitStart = start + number.length;
  if (!startsCssIdentifier(value, unitStart)) return;
  const end = consumeCssName(value, unitStart);
  return { end, unit: toAsciiLowerCase(decodeCssIdentifier(value.slice(unitStart, end))) };
}

function containsDecibel(value: string): boolean {
  for (let index = 0; index < value.length; ) {
    if (value[index] === "/" && value[index + 1] === "*") {
      const close = value.indexOf("*/", index + 2);
      if (close < 0) return false;
      index = close + 2;
      continue;
    }
    if (value[index] === '"' || value[index] === "'") {
      const quote = value[index++];
      while (index < value.length && value[index] !== quote) {
        index = value[index] === "\\" ? (consumeCssEscape(value, index) ?? index + 2) : index + 1;
      }
      index = Math.min(index + 1, value.length);
      continue;
    }
    if (startsCssNumber(value, index)) {
      const dimension = cssDimensionAt(value, index);
      if (dimension?.unit === "db") return true;
      if (dimension != null) {
        index = dimension.end;
        continue;
      }
      index += cssNumberPrefixRe.exec(value.slice(index))?.[0].length ?? 1;
      continue;
    }
    if (startsCssIdentifier(value, index)) {
      index = consumeCssName(value, index);
      continue;
    }
    index++;
  }
  return false;
}

function isDecibelValue(value: string): boolean {
  const dimension = cssDimensionAt(value, 0);
  return dimension?.end === value.length && dimension.unit === "db";
}

function isUnresolvedSubstitution(value: string): boolean {
  return isCssVariableSubstitutionValue(value);
}

function isVoiceVolumeSyntax(value: string): boolean {
  const components = splitTopLevelWhitespace(value);
  if (components.length === 1) {
    const component = components[0];
    return voiceVolumeSingleKeywords.has(normalizedCssIdentifier(component)) || isDecibelValue(component) || isUnresolvedSubstitution(component);
  }
  if (components.length !== 2) return false;
  const [first, second] = components;
  const firstIsKeyword = voiceVolumeKeywords.has(normalizedCssIdentifier(first));
  const secondIsKeyword = voiceVolumeKeywords.has(normalizedCssIdentifier(second));
  const firstIsSubstitution = isUnresolvedSubstitution(first);
  const secondIsSubstitution = isUnresolvedSubstitution(second);
  return ((firstIsKeyword || firstIsSubstitution) && (isDecibelValue(second) || secondIsSubstitution)) || ((secondIsKeyword || secondIsSubstitution) && (isDecibelValue(first) || firstIsSubstitution));
}

function isVoiceVolumeValue(value: string): boolean {
  return areCssSubstitutionFallbacksValid(value, isVoiceVolumeSyntax);
}

function nonNegativeTime(value: string) {
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 && splitTopLevelCommas(arbitrary).length === 1 ? arbitrary : undefined;
  // These properties take a single <time>; the shared resolver also accepts
  // comma lists (transition-duration style), which are invalid here.
  const resolved = resolveNonnegativeTime(value);
  if (resolved == null || splitTopLevelCommas(resolved).length !== 1) return;
  return resolved;
}

function cueValue(value: string) {
  return h.bracket.cssvar.global.url(value);
}

function voiceBalance(value: string) {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget; the
  // [-100, 100] range check binds the bare spelling only.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  if (!numberRe.test(value)) return;
  const balance = Number(value);
  return balance >= -100 && balance <= 100 ? balance : undefined;
}

function signedAcousticValue(value: string) {
  const fallback = arbitraryCssVarGlobal(value);
  if (fallback != null) return containsDecibel(fallback) ? undefined : fallback;
  return frequencyRe.test(value) || semitoneRe.test(value) || signedPercentRe.test(value) ? value : undefined;
}

function signedDecibelValue(value: string) {
  const variable = h.cssvar(value);
  if (variable != null) {
    const separator = value.indexOf("|");
    return separator < 0 || isVoiceVolumeValue(value.slice(separator + 1)) ? variable : undefined;
  }
  const global = h.global(value);
  if (global != null) return global;
  const candidate = h.bracket(value) ?? value;
  if (h.global(candidate) != null) return candidate;
  return isVoiceVolumeValue(candidate) ? candidate : undefined;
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
  ...makeGlobalRules("pause-before", constants.speechBoundaryValues),
  ...makeGlobalRules("pause-after", constants.speechBoundaryValues),

  ...makeGlobalRules("rest-before", constants.speechBoundaryValues),
  ...makeGlobalRules("rest-after", constants.speechBoundaryValues),

  ...makeGlobalRules("cue-before", constants.cueValues),
  ...makeGlobalRules("cue-after", constants.cueValues),

  // Speaking and voice controls.
  ...makeGlobalRules("speak", constants.speakValues),

  ...makeGlobalRules("voice-balance", constants.voiceBalanceValues),
  ...makeGlobalRules("voice-duration", constants.voiceDurationValues),
  ...makeGlobalRules("voice-family", constants.voiceFamilyValues),
  ...makeGlobalRules("voice-pitch", constants.voicePitchRangeValues),
  ...makeGlobalRules("voice-range", constants.voicePitchRangeValues),
  ...makeGlobalRules("voice-rate", constants.voiceRateValues),
  ...makeGlobalRules("voice-stress", constants.voiceStressValues),
  ...makeGlobalRules("voice-volume", constants.voiceVolumeValues),
  speechValueRule(/^pause-before:(.+)$/, "pause-before", nonNegativeTime, ["pause-before:<ms>", "pause-before:(none|weak|medium|strong)", "pause-before:[]"]),
  speechValueRule(/^pause-after:(.+)$/, "pause-after", nonNegativeTime, ["pause-after:<ms>", "pause-after:(none|weak|medium|strong)", "pause-after:[]"]),
  speechValueRule(/^rest-before:(.+)$/, "rest-before", nonNegativeTime, ["rest-before:<ms>", "rest-before:(none|weak|medium|strong)", "rest-before:[]"]),
  speechValueRule(/^rest-after:(.+)$/, "rest-after", nonNegativeTime, ["rest-after:<ms>", "rest-after:(none|weak|medium|strong)", "rest-after:[]"]),
  speechValueRule(/^cue-before:(.+)$/, "cue-before", cueValue, ["cue-before:none", "cue-before:[url(#chime)_-3dB]"]),
  speechValueRule(/^cue-after:(.+)$/, "cue-after", cueValue, ["cue-after:none", "cue-after:[url(#chime)]"]),
  makeGlobalValueRule(/^speak:(.+)$/, "speak", ["speak:(auto|never|always)"]),
  speechValueRule(/^voice-balance:(.+)$/, "voice-balance", voiceBalance, ["voice-balance:(left|center|right)", "voice-balance:<num>"]),
  speechValueRule(/^voice-duration:(.+)$/, "voice-duration", nonNegativeTime, ["voice-duration:auto", "voice-duration:<ms>"]),
  makeGlobalValueRule(/^voice-family:(.+)$/, "voice-family", ["voice-family:(male|female|neutral|preserve)", "voice-family:[announcer,_old_male]"]),
  speechValueRule(/^voice-pitch:(.+)$/, "voice-pitch", signedAcousticValue, ["voice-pitch:(x-low|low|medium|high|x-high)", "voice-pitch:+2st", "voice-pitch:[200Hz_absolute]"]),
  speechValueRule(/^voice-range:(.+)$/, "voice-range", signedAcousticValue, ["voice-range:(x-low|low|medium|high|x-high)", "voice-range:50%"]),
  speechValueRule(/^voice-rate:(.+)$/, "voice-rate", voiceRate, ["voice-rate:(normal|slow|fast)", "voice-rate:<percent>", "voice-rate:[fast_120%]"]),
  makeGlobalValueRule(/^voice-stress:(.+)$/, "voice-stress", ["voice-stress:(normal|strong|moderate|none|reduced)"]),
  speechValueRule(/^voice-volume:(.+)$/, "voice-volume", signedDecibelValue, ["voice-volume:(silent|soft|medium|loud)", "voice-volume:-6dB", "voice-volume:[soft_-3dB]"]),
];
