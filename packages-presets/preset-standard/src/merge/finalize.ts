import type { MergerTokenOccurrence, MergerTokenView } from "@teacss/classes";
import { isScrollbarColorHalf, ownedFilterSurface } from "./resolve";
import { cssWideKeywords, sequenceFinalizerPrefixes, shadowComposerPrefixes, shadowRootPrefixes } from "./vocabulary";

function isShadowComposer(token: MergerTokenView): boolean {
  return !token.keyword && shadowComposerPrefixes.has(token.prefix);
}

function isShadowReset(token: MergerTokenView): boolean {
  return isShadowComposer(token) && shadowRootPrefixes.has(token.prefix) && token.value != null && cssWideKeywords.has(token.value);
}

function isSequenceFinalizerCandidate(token: MergerTokenView): boolean {
  if (!sequenceFinalizerPrefixes.has(token.prefix)) return false;
  return !token.keyword || ownedFilterSurface(token) != null;
}

function finalizeConditionGroup(tokens: readonly MergerTokenOccurrence[], rejectConditions: boolean, dropped?: number[]): number[] | null | undefined {
  let seenFilterComponent = false;
  let seenBackdropFilterComponent = false;
  let seenImportantScrollbarHalf = false;
  let seenImportantShadowComposer = false;
  let ordinaryScrollbarColor = false;
  let filterCutoff = -1;
  let backdropFilterCutoff = -1;
  let scrollbarCutoff = -1;
  let shadowCutoff = -1;

  for (let index = tokens.length - 1; index >= 0; index--) {
    const token = tokens[index].view;
    if (rejectConditions && token.conditions.length !== 0 && isSequenceFinalizerCandidate(token)) return;
    if (!token.important) {
      if (!token.keyword && token.prefix === "scrollbar-color") ordinaryScrollbarColor = true;
      continue;
    }
    if (rejectConditions && !sequenceFinalizerPrefixes.has(token.prefix)) continue;

    const surface = ownedFilterSurface(token);
    if (surface === "filter") {
      if (!token.keyword && token.prefix === surface) {
        if (seenFilterComponent && filterCutoff < 0) filterCutoff = index;
      } else if (token.prefix !== surface) {
        seenFilterComponent = true;
      }
      continue;
    }
    if (surface === "backdrop-filter") {
      if (!token.keyword && token.prefix === surface) {
        if (seenBackdropFilterComponent && backdropFilterCutoff < 0) backdropFilterCutoff = index;
      } else if (token.prefix !== surface) {
        seenBackdropFilterComponent = true;
      }
      continue;
    }

    if (!token.keyword && token.prefix === "scrollbar-color") {
      if (seenImportantScrollbarHalf && scrollbarCutoff < 0) scrollbarCutoff = index;
      continue;
    }
    if (isScrollbarColorHalf(token)) {
      seenImportantScrollbarHalf = true;
      continue;
    }

    const shadowBarrier = isShadowReset(token);
    if (shadowBarrier) {
      if (seenImportantShadowComposer && shadowCutoff < 0) shadowCutoff = index;
    } else if (isShadowComposer(token)) {
      seenImportantShadowComposer = true;
    }
  }

  const dropOrdinaryScrollbarColor = seenImportantScrollbarHalf && ordinaryScrollbarColor;
  if (!dropOrdinaryScrollbarColor && filterCutoff < 0 && backdropFilterCutoff < 0 && scrollbarCutoff < 0 && shadowCutoff < 0) return null;

  for (let index = 0; index < tokens.length; index++) {
    const occurrence = tokens[index];
    const token = occurrence.view;
    if (rejectConditions && !sequenceFinalizerPrefixes.has(token.prefix)) continue;
    const surface = ownedFilterSurface(token);
    const shouldDrop =
      (dropOrdinaryScrollbarColor && !token.keyword && !token.important && token.prefix === "scrollbar-color") ||
      (surface === "filter" && index <= filterCutoff) ||
      (surface === "backdrop-filter" && index <= backdropFilterCutoff) ||
      (index <= scrollbarCutoff && !token.keyword && (token.prefix === "scrollbar-color" || isScrollbarColorHalf(token))) ||
      (index <= shadowCutoff && isShadowComposer(token));
    if (shouldDrop) (dropped ??= []).push(occurrence.id);
  }

  return dropped ?? null;
}

export function finalizeStandardOccurrences(tokens: readonly MergerTokenOccurrence[]): readonly number[] | null {
  const direct = finalizeConditionGroup(tokens, true);
  if (direct !== undefined) return direct;

  const groups = new Map<string, MergerTokenOccurrence[]>();
  for (const occurrence of tokens) {
    if (!isSequenceFinalizerCandidate(occurrence.view)) continue;
    const { conditions } = occurrence.view;
    const key = conditions.length === 0 ? "" : JSON.stringify(conditions);
    const group = groups.get(key);
    if (group) group.push(occurrence);
    else groups.set(key, [occurrence]);
  }

  const dropped: number[] = [];
  for (const group of groups.values()) finalizeConditionGroup(group, false, dropped);
  return dropped.length === 0 ? null : dropped.sort((left, right) => left - right);
}
