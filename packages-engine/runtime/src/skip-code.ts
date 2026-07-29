import { hash, SKIP_END_COMMENT, SKIP_START_COMMENT } from "@teacss/core";
import MagicString from "magic-string";

const SKIP_COMMENT_MATCHER = new RegExp(`(//\\s*?${SKIP_START_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_START_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_START_COMMENT}\\s*?-->)[\\s\\S]*?(//\\s*?${SKIP_END_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_END_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_END_COMMENT}\\s*?-->)`, "g");
const SKIP_PLACEHOLDER_RE = /\/\*~[\da-z]{6}/g;
const SKIP_END_PLACEHOLDER_RE = /[\da-z]{6}~\*\//g;

function hasCompleteSkipMarkers(code: string) {
  return code.includes(SKIP_START_COMMENT) && code.includes(SKIP_END_COMMENT);
}

export function maskSkippedCode(code: string, skipMap: Map<string, string>) {
  if (!hasCompleteSkipMarkers(code)) return code;
  const sourcePlaceholders = new Set(code.match(SKIP_PLACEHOLDER_RE) ?? []);
  const sourceEndPlaceholders = new Set(code.match(SKIP_END_PLACEHOLDER_RE) ?? []);
  const occupied = new Set([...skipMap.keys(), ...sourcePlaceholders]);
  const placeholderBySkipped = new Map<string, string>();
  return code.replace(SKIP_COMMENT_MATCHER, (skipped) => {
    const cached = placeholderBySkipped.get(skipped);
    if (cached) return createMaskedRegion(skipped, cached);

    const seed = hash(skipped);
    let salt = 0;
    let placeholder: string;
    while (true) {
      placeholder = `/*~${salt ? hash(`${seed}:${salt}`) : seed}`;
      salt++;
      if (skipMap.get(placeholder) === skipped && !sourcePlaceholders.has(placeholder) && !sourceEndPlaceholders.has(endPlaceholder(placeholder))) break;
      if (!occupied.has(placeholder) && !sourceEndPlaceholders.has(endPlaceholder(placeholder))) break;
    }
    occupied.add(placeholder);
    skipMap.set(placeholder, skipped);
    placeholderBySkipped.set(skipped, placeholder);
    return createMaskedRegion(skipped, placeholder);
  });
}

export interface SkipRestoreResult {
  anchorsValid: boolean;
  code: string;
  normalizer?: MagicString;
  restoredCount: number;
  restoredPlaceholders: ReadonlyMap<string, number>;
}

export function createSkipRestore(code: string, skipMap: ReadonlyMap<string, string>): SkipRestoreResult {
  const located = findMaskedRegions(code, skipMap);
  if (!located.valid) return { anchorsValid: false, code, restoredCount: 0, restoredPlaceholders: new Map() };

  const normalizer = new MagicString(code);
  const regions = located.regions;
  for (const region of regions) {
    const masked = createMaskedRegion(region.skipped, region.placeholder);
    const actual = code.slice(region.start, region.end);
    if (actual === masked) continue;
    if (!normalizeMaskedRegion(actual, region.start, masked, normalizer)) normalizer.overwrite(region.start, region.end, masked);
  }

  const normalized = normalizer.toString();
  const source = new MagicString(normalized);
  for (const match of normalized.matchAll(SKIP_PLACEHOLDER_RE)) {
    const skipped = skipMap.get(match[0]);
    if (skipped === undefined) continue;
    const masked = createMaskedRegion(skipped, match[0]);
    if (normalized.startsWith(masked, match.index)) source.overwrite(match.index, match.index + masked.length, skipped);
  }

  const restoredPlaceholders = new Map<string, number>();
  for (const { placeholder } of regions) restoredPlaceholders.set(placeholder, (restoredPlaceholders.get(placeholder) ?? 0) + 1);

  return {
    anchorsValid: true,
    code: source.toString(),
    normalizer: normalizer.hasChanged() ? normalizer : undefined,
    restoredCount: regions.length,
    restoredPlaceholders,
  };
}

export interface SkipRegion {
  end: number;
  placeholder: string;
  start: number;
}

type SkipEdit = { clearsInsertions: boolean; end: number; kind: "range"; method: RangeMethod; start: number } | { content: string; index: number; kind: "insert"; method: InsertMethod } | { end: number; index: number; kind: "move"; start: number };

type InsertMethod = "appendLeft" | "appendRight" | "prependLeft" | "prependRight";
type RangeMethod = "remove" | "reset" | "update";
type SkipRangeAssignment = { end: number; removed: boolean; start: number };
type SkipRemovalState = { exact: boolean };

const skipEdits = new WeakMap<MagicString, SkipEdit[]>();

class SkipMagicString extends MagicString {
  appendLeft(...args: Parameters<MagicString["appendLeft"]>): this {
    super.appendLeft(...args);
    if (args[1]) recordInsertion(this, "appendLeft", args);
    return this;
  }

  appendRight(...args: Parameters<MagicString["appendRight"]>): this {
    super.appendRight(...args);
    if (args[1]) recordInsertion(this, "appendRight", args);
    return this;
  }

  move(...args: Parameters<MagicString["move"]>): this {
    super.move(...args);
    if (args[0] === args[1]) return this;
    recordSkipEdit(this, {
      end: normalizeIndex(this, args[1]),
      index: normalizeIndex(this, args[2]),
      kind: "move",
      start: normalizeIndex(this, args[0]),
    });
    return this;
  }

  prependLeft(...args: Parameters<MagicString["prependLeft"]>): this {
    super.prependLeft(...args);
    if (args[1]) recordInsertion(this, "prependLeft", args);
    return this;
  }

  prependRight(...args: Parameters<MagicString["prependRight"]>): this {
    super.prependRight(...args);
    if (args[1]) recordInsertion(this, "prependRight", args);
    return this;
  }

  remove(...args: Parameters<MagicString["remove"]>): this {
    super.remove(...args);
    if (args[0] !== args[1]) recordRangeEdit(this, "remove", args[0], args[1], true);
    return this;
  }

  reset(...args: Parameters<MagicString["reset"]>): this {
    super.reset(...args);
    if (args[0] !== args[1]) recordRangeEdit(this, "reset", args[0], args[1], true);
    return this;
  }

  update(...args: Parameters<MagicString["update"]>): this {
    super.update(...args);
    recordRangeEdit(this, "update", args[0], args[1], typeof args[3] === "object" && args[3].overwrite === true);
    return this;
  }
}

export function createSkipMagicString(code: string, skipMap: ReadonlyMap<string, string>) {
  const located = findMaskedRegions(code, skipMap);
  if (!located.valid) throw new Error("Failed to prepare skipped source");
  const regions = located.regions.filter(({ end, placeholder, skipped, start }) => code.slice(start, end) === createMaskedRegion(skipped, placeholder)).map(({ end, placeholder, start }) => ({ end, placeholder, start }));
  const options = { indentExclusionRanges: regions.map(({ end, start }) => [start, end] as [number, number]) };
  const s: MagicString = regions.length ? new SkipMagicString(code, options) : new MagicString(code, options);
  if (regions.length) skipEdits.set(s, []);
  for (const { end, start } of regions) {
    s.appendLeft(start, "");
    s.appendLeft(end, "");
  }
  return { regions, s };
}

export function resetSkippedRegions(s: MagicString, regions: readonly SkipRegion[], tracked: MagicString) {
  for (const { end, start } of regions) s.reset(start, end);
  replayResetBoundaryInsertions(s, tracked, regions);
}

export function findRemovedSkipRegions(s: MagicString, regions: readonly SkipRegion[]) {
  const removed = new Set<SkipRegion>();
  for (const [region, state] of findSkipRemovalStates(s, regions)) if (state.exact) removed.add(region);
  return removed;
}

export function findMissingSkipRegions(restored: SkipRestoreResult, regions: ReadonlySet<SkipRegion>, expectedRegions: readonly SkipRegion[]) {
  const missing = new Map<string, number>();
  for (const { placeholder } of expectedRegions) missing.set(placeholder, (missing.get(placeholder) ?? 0) + 1);
  for (const [placeholder, count] of restored.restoredPlaceholders) missing.set(placeholder, Math.max(0, (missing.get(placeholder) ?? 0) - count));

  const result: SkipRegion[] = [];
  for (const region of regions) {
    const count = missing.get(region.placeholder) ?? 0;
    if (!count) continue;
    result.push(region);
    missing.set(region.placeholder, count - 1);
  }
  return result;
}

export function canResetSkippedRegions(s: MagicString, regions: readonly SkipRegion[]) {
  let touchesSkippedCode = false;
  for (const edit of skipEdits.get(s) ?? []) {
    if (edit.kind === "move") {
      if (moveCrossesSkippedRegion(edit, regions)) return false;
      continue;
    }
    const region = edit.kind === "insert" ? findInteriorRegion(regions, edit.index) : findRangeRegion(regions, edit.start, edit.end);
    if (!region) continue;
    touchesSkippedCode = true;
    if (edit.kind !== "insert" && (edit.start < region.start || edit.end > region.end)) {
      return false;
    }
  }
  return touchesSkippedCode;
}

export function hasUnsafeSkipEdits(s: MagicString, regions: readonly SkipRegion[]) {
  return (skipEdits.get(s) ?? []).some((edit) => edit.kind === "move" && moveCrossesSkippedRegion(edit, regions));
}

export function hasPartialSkipRelocation(s: MagicString, regions: readonly SkipRegion[], skipMap: ReadonlyMap<string, string>) {
  const expected = new Map<string, number>();
  for (const { placeholder } of regions) expected.set(placeholder, (expected.get(placeholder) ?? 0) + 1);

  const partial = new Map<string, number>();
  for (const [region, state] of findSkipRemovalStates(s, regions)) {
    if (!state.exact) partial.set(region.placeholder, (partial.get(region.placeholder) ?? 0) + 1);
  }
  if (!partial.size) return false;

  const exact = countExactMaskedRegions(s.toString(), skipMap);
  for (const [placeholder, count] of partial) if ((exact.get(placeholder) ?? 0) > (expected.get(placeholder) ?? 0) - count) return true;
  return false;
}

function findSkipRemovalStates(s: MagicString, regions: readonly SkipRegion[]) {
  const editsByRegion = new Map<SkipRegion, SkipRangeAssignment[]>();
  for (const edit of skipEdits.get(s) ?? []) {
    if (edit.kind !== "range") continue;
    let index = firstRegionEndingAfter(regions, edit.start);
    while (regions[index]?.start < edit.end) {
      const region = regions[index++];
      const assignment = {
        end: Math.min(edit.end, region.end),
        removed: edit.method === "remove",
        start: Math.max(edit.start, region.start),
      };
      const regionEdits = editsByRegion.get(region);
      if (regionEdits) regionEdits.push(assignment);
      else editsByRegion.set(region, [assignment]);
    }
  }

  const states = new Map<SkipRegion, SkipRemovalState>();
  for (const [region, edits] of editsByRegion) {
    const state = resolveSkipRemovalState(region, edits);
    if (state) states.set(region, state);
  }
  return states;
}

function resolveSkipRemovalState(region: SkipRegion, edits: readonly SkipRangeAssignment[]): SkipRemovalState | undefined {
  const points = [region.start, region.end];
  for (const edit of edits) points.push(edit.start, edit.end);
  points.sort((left, right) => left - right);
  let pointCount = 1;
  for (let index = 1; index < points.length; index++) {
    if (points[index] === points[pointCount - 1]) continue;
    points[pointCount++] = points[index];
  }
  points.length = pointCount;

  const pointIndexes = new Map<number, number>();
  for (let index = 0; index < points.length; index++) pointIndexes.set(points[index], index);
  const nextUnassigned = Array.from({ length: points.length }, (_, index) => index);
  let removedLength = 0;
  for (let editIndex = edits.length - 1; editIndex >= 0; editIndex--) {
    const edit = edits[editIndex];
    const endIndex = pointIndexes.get(edit.end)!;
    let segmentIndex = findNextUnassigned(nextUnassigned, pointIndexes.get(edit.start)!);
    while (segmentIndex < endIndex) {
      if (edit.removed) removedLength += points[segmentIndex + 1] - points[segmentIndex];
      nextUnassigned[segmentIndex] = findNextUnassigned(nextUnassigned, segmentIndex + 1);
      segmentIndex = nextUnassigned[segmentIndex];
    }
  }

  if (!removedLength) return undefined;
  return { exact: removedLength === region.end - region.start };
}

function findNextUnassigned(nextUnassigned: number[], index: number) {
  let result = index;
  while (nextUnassigned[result] !== result) result = nextUnassigned[result];
  while (nextUnassigned[index] !== index) {
    const next = nextUnassigned[index];
    nextUnassigned[index] = result;
    index = next;
  }
  return result;
}

function countExactMaskedRegions(code: string, skipMap: ReadonlyMap<string, string>) {
  const counts = new Map<string, number>();
  const maskedByPlaceholder = new Map<string, string>();
  for (const match of code.matchAll(SKIP_PLACEHOLDER_RE)) {
    const placeholder = match[0];
    const skipped = skipMap.get(placeholder);
    if (skipped === undefined) continue;
    let masked = maskedByPlaceholder.get(placeholder);
    if (masked === undefined) {
      masked = createMaskedRegion(skipped, placeholder);
      maskedByPlaceholder.set(placeholder, masked);
    }
    if (code.startsWith(masked, match.index)) counts.set(placeholder, (counts.get(placeholder) ?? 0) + 1);
  }
  return counts;
}

function recordSkipEdit(s: MagicString, edit: SkipEdit) {
  skipEdits.get(s)?.push(edit);
}

function recordInsertion(s: MagicString, method: InsertMethod, [index, content]: [number, string]) {
  recordSkipEdit(s, { content, index: normalizeIndex(s, index), kind: "insert", method });
}

function recordRangeEdit(s: MagicString, method: RangeMethod, start: number, end: number, clearsInsertions: boolean) {
  recordSkipEdit(s, { clearsInsertions, end: normalizeIndex(s, end), kind: "range", method, start: normalizeIndex(s, start) });
}

function replayResetBoundaryInsertions(s: MagicString, tracked: MagicString, regions: readonly SkipRegion[]) {
  const edits = [...(skipEdits.get(tracked) ?? [])];
  const lastLeftClear = new Map<number, number>();
  const lastRightClear = new Map<number, number>();
  for (let index = 0; index < edits.length; index++) {
    const edit = edits[index];
    if (edit.kind !== "range" || !edit.clearsInsertions) continue;
    const region = findRangeRegion(regions, edit.start, edit.end);
    if (!region) continue;
    if (edit.start === region.start) lastRightClear.set(region.start, index);
    if (edit.end === region.end) lastLeftClear.set(region.end, index);
  }

  for (let index = 0; index < edits.length; index++) {
    const edit = edits[index];
    if (edit.kind !== "insert") continue;
    const region = findBoundaryRegion(regions, edit.index, edit.method);
    if (!region) continue;
    const attachesRight = edit.method === "appendRight" || edit.method === "prependRight";
    const lastClear = (attachesRight ? lastRightClear : lastLeftClear).get(edit.index);
    if (lastClear !== undefined && lastClear > index) continue;
    s[edit.method](edit.index, edit.content);
  }
}

function findBoundaryRegion(regions: readonly SkipRegion[], index: number, method: InsertMethod) {
  if (method === "appendRight" || method === "prependRight") {
    const region = regions[firstRegionEndingAfter(regions, index)];
    return region?.start === index ? region : undefined;
  }
  const region = regions[firstRegionEndingAtOrAfter(regions, index)];
  return region?.end === index ? region : undefined;
}

function normalizeIndex(s: MagicString, index: number) {
  if (index >= 0 || s.original.length === 0) return index;
  return ((index % s.original.length) + s.original.length) % s.original.length;
}

function findRangeRegion(regions: readonly SkipRegion[], start: number, end: number) {
  const region = regions[firstRegionEndingAfter(regions, start)];
  return region?.start < end ? region : undefined;
}

function findInteriorRegion(regions: readonly SkipRegion[], index: number) {
  const region = regions[firstRegionEndingAfter(regions, index)];
  return region?.start < index ? region : undefined;
}

function moveCrossesSkippedRegion(edit: Extract<SkipEdit, { kind: "move" }>, regions: readonly SkipRegion[]) {
  if (findInteriorRegion(regions, edit.index)) return true;
  let index = firstRegionEndingAfter(regions, edit.start);
  while (regions[index]?.start < edit.end) {
    const region = regions[index++];
    if (edit.start > region.start || edit.end < region.end) return true;
  }
  return false;
}

function firstRegionEndingAtOrAfter(regions: readonly SkipRegion[], index: number) {
  let low = 0;
  let high = regions.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (regions[middle].end < index) low = middle + 1;
    else high = middle;
  }
  return low;
}

function firstRegionEndingAfter(regions: readonly SkipRegion[], index: number) {
  let low = 0;
  let high = regions.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (regions[middle].end <= index) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function restoresEverySkipRegion(restored: SkipRestoreResult, regions: readonly SkipRegion[]) {
  if (!restored.anchorsValid) return false;
  const expected = new Map<string, number>();
  for (const { placeholder } of regions) expected.set(placeholder, (expected.get(placeholder) ?? 0) + 1);
  for (const [placeholder, count] of expected) {
    if ((restored.restoredPlaceholders.get(placeholder) ?? 0) < count) return false;
  }
  return true;
}

function createMaskedRegion(skipped: string, placeholder: string) {
  const masked = skipped.replace(/[^\r\n]/g, "~");
  const end = endPlaceholder(placeholder);
  return placeholder + masked.slice(placeholder.length, -end.length) + end;
}

function endPlaceholder(placeholder: string) {
  return `${placeholder.slice(3)}~*/`;
}

interface LocatedSkipRegion extends SkipRegion {
  skipped: string;
}

interface LocatedSkipRegions {
  regions: LocatedSkipRegion[];
  valid: boolean;
}

function findMaskedRegions(code: string, skipMap: ReadonlyMap<string, string>): LocatedSkipRegions {
  const ends = new Map<string, number[]>();
  for (const match of code.matchAll(SKIP_END_PLACEHOLDER_RE)) {
    const entry = ends.get(match[0]);
    if (entry) entry.push(match.index);
    else ends.set(match[0], [match.index]);
  }

  const starts = new Map<string, { positions: number[]; skipped: string }>();
  for (const match of code.matchAll(SKIP_PLACEHOLDER_RE)) {
    const placeholder = match[0];
    const skipped = skipMap.get(placeholder);
    if (skipped === undefined) continue;
    const entry = starts.get(placeholder);
    if (entry) entry.positions.push(match.index);
    else starts.set(placeholder, { positions: [match.index], skipped });
  }

  const regions: LocatedSkipRegion[] = [];
  let valid = true;
  for (const [placeholder, { positions, skipped }] of starts) {
    const endMarker = endPlaceholder(placeholder);
    const endPositions = ends.get(endMarker) ?? [];
    if (positions.length !== endPositions.length) valid = false;
    const pairCount = Math.min(positions.length, endPositions.length);
    for (let index = 0; index < pairCount; index++) {
      const start = positions[index];
      const endStart = endPositions[index];
      if (endStart < start + placeholder.length || positions[index + 1] < endStart) {
        valid = false;
        continue;
      }
      regions.push({ end: endStart + endMarker.length, placeholder, skipped, start });
    }
  }
  for (const placeholder of skipMap.keys()) {
    if (!starts.has(placeholder) && (ends.get(endPlaceholder(placeholder))?.length ?? 0) > 0) valid = false;
  }
  regions.sort((left, right) => left.start - right.start);
  for (let index = 1; index < regions.length; index++) {
    if (regions[index].start < regions[index - 1].end) valid = false;
  }
  return { regions, valid };
}

interface MaskLine {
  content: string;
  ending: string;
  start: number;
}

function splitMaskLines(value: string): MaskLine[] {
  const lines: MaskLine[] = [];
  let start = 0;
  for (const match of value.matchAll(/\r\n|\r|\n/g)) {
    lines.push({ content: value.slice(start, match.index), ending: match[0], start });
    start = match.index + match[0].length;
  }
  lines.push({ content: value.slice(start), ending: "", start });
  return lines;
}

function normalizeMaskedRegion(actual: string, start: number, masked: string, normalizer: MagicString) {
  const actualLines = splitMaskLines(actual);
  const expectedLines = splitMaskLines(masked);
  if (actualLines.length !== expectedLines.length) return false;

  const removals: Array<[number, number]> = [];
  const endings: Array<[number, number, string]> = [];
  for (let index = 0; index < actualLines.length; index++) {
    const actual = actualLines[index];
    const expected = expectedLines[index];
    if (!actual.content.endsWith(expected.content)) return false;
    const prefix = actual.content.slice(0, actual.content.length - expected.content.length);
    if (!/^[\t ]*$/.test(prefix)) return false;
    if (prefix) removals.push([start + actual.start, start + actual.start + prefix.length]);
    if (actual.ending !== expected.ending) {
      const endingStart = start + actual.start + actual.content.length;
      endings.push([endingStart, endingStart + actual.ending.length, expected.ending]);
    }
  }

  for (const [from, to] of removals) normalizer.remove(from, to);
  for (const [from, to, ending] of endings) normalizer.overwrite(from, to, ending);
  return true;
}

export function stripSkippedCode(code: string) {
  if (!hasCompleteSkipMarkers(code)) return code;
  return code.replace(SKIP_COMMENT_MATCHER, "");
}
