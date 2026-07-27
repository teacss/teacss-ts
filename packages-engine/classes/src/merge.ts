/**
 * Class merger — generic class-value joining plus shape-driven conflict
 * resolution. Vocabulary-specific footprints and behavior are composed once by
 * `createMerger`; runtime calls only parse, classify, finalize, and resolve.
 */
import { expandGroups, parseClassToken, splitClassTokens } from "@teacss/core";

export type ClassDict = Record<string, unknown>;
export type ClassValue = string | number | bigint | null | undefined | boolean | ClassValue[] | ClassDict;

export type ConflictAtoms = string | readonly string[];

export interface ConflictMeta {
  readonly keywords: Readonly<Record<string, ConflictAtoms>>;
  readonly overlaps: Readonly<Record<string, ConflictAtoms>>;
}

export interface MergerTokenView {
  readonly raw: string;
  readonly prefix: string;
  readonly body: string;
  readonly value?: string;
  readonly keyword: boolean;
  readonly conditions: readonly string[];
  readonly important: boolean;
}

export interface MergerTokenOccurrence {
  /** Zero-based ordinal in the final transformed raw list and stable run-local id. */
  readonly id: number;
  readonly view: MergerTokenView;
  readonly atoms: readonly string[];
}

export type ResolveVerdict = "earlier" | "later" | "none";

/** Dedicated, allocation-free classification result. */
export const MERGE_OPAQUE = false as const;

export interface MergerPlugin {
  readonly name: string;
  readonly conflicts?: ConflictMeta;
  readonly tokens?: (this: void, tokens: readonly string[], context: { readonly viewToken: (raw: string) => MergerTokenView }) => readonly string[];
  readonly group?: (this: void, token: MergerTokenView) => ConflictAtoms | typeof MERGE_OPAQUE | null;
  readonly finalize?: (this: void, tokens: readonly MergerTokenOccurrence[]) => readonly number[] | null;
  readonly resolve?: (
    this: void,
    earlier: MergerTokenView,
    later: MergerTokenView,
    context: {
      readonly covers: boolean;
      readonly defaultDrop: ResolveVerdict;
    },
  ) => ResolveVerdict | null;
}

export type OverlapMode = "precise" | "symmetric";

export interface MergerOptions {
  /** Keyword + overlap tables. Absent means generic same-prefix merging only. */
  readonly conflicts?: ConflictMeta;
  /** Overlap coverage rule. Default `"precise"` (asymmetric containment). */
  readonly overlap?: OverlapMode;
  readonly plugins?: readonly MergerPlugin[];
  /** LRU bound for the input-to-output cache. Default 1500; `false` disables. */
  readonly cache?: { readonly max?: number } | false;
}

export interface Merger {
  (strings: TemplateStringsArray, ...expressions: ClassValue[]): string;
  (...inputs: ClassValue[]): string;
}

export type MergerProtocolErrorCode = "INVALID_PLUGIN_NAME" | "DUPLICATE_PLUGIN_NAME" | "INVALID_STATIC_CONFLICT" | "STATIC_CONFLICT_COLLISION" | "INVALID_TOKEN_TRANSFORM_RESULT" | "INVALID_GROUP_RESULT" | "INVALID_FINALIZER_RESULT" | "INVALID_RESOLVE_RESULT";

export class MergerProtocolError extends TypeError {
  override readonly name = "MergerProtocolError" as const;
  readonly code: MergerProtocolErrorCode;
  readonly plugin?: string;
  readonly hook?: "tokens" | "group" | "finalize" | "resolve";

  constructor(code: MergerProtocolErrorCode, detail: string, plugin?: string, hook?: "tokens" | "group" | "finalize" | "resolve") {
    super(`[TeaCSS merge:${code}] ${detail}`);
    this.code = code;
    if (plugin !== undefined) this.plugin = plugin;
    if (hook !== undefined) this.hook = hook;
  }
}

type TokensHook = NonNullable<MergerPlugin["tokens"]>;
type GroupHook = NonNullable<MergerPlugin["group"]>;
type FinalizeHook = NonNullable<MergerPlugin["finalize"]>;
type ResolveHook = NonNullable<MergerPlugin["resolve"]>;

interface CompiledPlugin {
  readonly name: string;
  readonly conflicts?: ConflictMeta;
}

interface NamedHook<Hook> {
  readonly name: string;
  readonly hook: Hook;
}

interface CompiledPlugins {
  readonly metadata: readonly CompiledPlugin[];
  readonly tokens: readonly NamedHook<TokensHook>[];
  readonly groups: readonly NamedHook<GroupHook>[];
  readonly finalizers: readonly NamedHook<FinalizeHook>[];
  readonly resolvers: readonly NamedHook<ResolveHook>[];
}

interface StaticEntry {
  readonly atoms: readonly string[];
  readonly atomSet: ReadonlySet<string> | null;
  readonly source: string;
}

interface ComposedConflicts {
  readonly keywords: ReadonlyMap<string, StaticEntry>;
  readonly overlaps: ReadonlyMap<string, StaticEntry>;
}

interface RankedOccurrence extends MergerTokenOccurrence {
  readonly atomSet: ReadonlySet<string> | null;
  readonly dynamic?: true;
  readonly opaque: boolean;
}

interface ConditionNode {
  children?: Map<string, ConditionNode>;
  postings?: Map<string, number[]>;
  winners?: Map<string, number>;
  declarations?: Map<string, number>;
  keywords?: Map<string, number>;
}

interface PairCandidateIndex {
  readonly postingMaps: readonly ReadonlyMap<string, readonly number[]>[];
  readonly positions: readonly (readonly number[])[];
  readonly postingPairVisits: number;
}

// Below the measured crossover, the straight pair loop has lower setup cost.
const PAIR_INDEX_THRESHOLD = 16;
// Small-array scans beat per-occurrence Set allocation for common footprints.
const ATOM_SET_THRESHOLD = 4;
const STATIC_ATOM_SET_THRESHOLD = 64;

/** Normalize nested class values without applying semantic conflict resolution. */
export function toClassString(inputs: readonly ClassValue[]): string {
  let value = "";
  for (const input of inputs) {
    const part = resolveValue(input);
    if (part) value += (value && " ") + part;
  }
  return value;
}

function resolveValue(input: ClassValue): string {
  if (!input) return "";
  if (typeof input === "string") return input;
  if (typeof input === "number" || typeof input === "bigint") return String(input);
  if (Array.isArray(input)) return toClassString(input);
  if (typeof input === "object") {
    let value = "";
    for (const key of Object.keys(input)) {
      if (input[key]) value += (value && " ") + key;
    }
    return value;
  }
  return "";
}

function conditionNode(root: ConditionNode, conditions: readonly string[]): ConditionNode {
  let node = root;
  for (const condition of conditions) {
    const children = node.children ?? (node.children = new Map());
    let child = children.get(condition);
    if (child === undefined) {
      child = {};
      children.set(condition, child);
    }
    node = child;
  }
  return node;
}

function directWinnerMap(root: ConditionNode, conditions: readonly string[], keyword: boolean): Map<string, number> {
  const node = conditionNode(root, conditions);
  if (keyword) return node.keywords ?? (node.keywords = new Map());
  return node.declarations ?? (node.declarations = new Map());
}

function mergeDirectTokens(tokens: readonly string[]): string {
  if (tokens.length < 2) return tokens[0] ?? "";

  const conditions: ConditionNode = {};
  const important = new Uint8Array(tokens.length);
  const dropped = new Uint8Array(tokens.length);

  for (let id = 0; id < tokens.length; id++) {
    const token = parseClassToken(tokens[id]);
    const winners = directWinnerMap(conditions, token.conditions, token.keyword);
    const prefix = token.property ?? token.body;
    const previousId = winners.get(prefix);
    important[id] = token.important ? 1 : 0;

    if (previousId === undefined) {
      winners.set(prefix, id);
    } else if (important[previousId] !== 0 && important[id] === 0) {
      dropped[id] = 1;
    } else {
      dropped[previousId] = 1;
      winners.set(prefix, id);
    }
  }

  const output: string[] = [];
  for (let id = 0; id < tokens.length; id++) {
    if (dropped[id] === 0) output.push(tokens[id]);
  }
  return output.join(" ");
}

function normalizeAtoms(value: unknown, sort: boolean): readonly string[] | null {
  if (typeof value === "string") return value.length === 0 ? null : [value];
  if (!Array.isArray(value) || value.length === 0) return null;

  const atoms: string[] = [];
  let unique: Set<string> | null = null;
  for (const atom of value) {
    if (typeof atom !== "string" || atom.length === 0) return null;
    if (unique === null ? atoms.includes(atom) : unique.has(atom)) continue;
    atoms.push(atom);
    if (unique !== null) unique.add(atom);
    else if (atoms.length === (sort ? STATIC_ATOM_SET_THRESHOLD : ATOM_SET_THRESHOLD)) unique = new Set(atoms);
  }
  if (sort && atoms.length > 1) atoms.sort();
  return atoms;
}

function sameOrderedStrings(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index++) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function addStaticMeta(target: Map<string, StaticEntry>, record: Readonly<Record<string, ConflictAtoms>>, kind: "keyword" | "declaration", source: string, plugin?: string): void {
  for (const [key, value] of Object.entries(record)) {
    const atoms = normalizeAtoms(value, true);
    if (atoms === null) {
      throw new MergerProtocolError("INVALID_STATIC_CONFLICT", `"${source}" ${kind} "${key}" must contain at least one non-empty atom`, plugin);
    }

    const previous = target.get(key);
    if (previous === undefined) {
      target.set(key, { atoms, atomSet: atoms.length > ATOM_SET_THRESHOLD ? new Set(atoms) : null, source });
      continue;
    }
    if (sameOrderedStrings(previous.atoms, atoms)) continue;

    throw new MergerProtocolError("STATIC_CONFLICT_COLLISION", `static ${kind} "${key}" has conflicting atom sets from "${previous.source}" and "${source}"`, plugin);
  }
}

function compilePlugins(input: readonly MergerPlugin[]): CompiledPlugins {
  const metadata: CompiledPlugin[] = [];
  const tokens: NamedHook<TokensHook>[] = [];
  const groups: NamedHook<GroupHook>[] = [];
  const finalizers: NamedHook<FinalizeHook>[] = [];
  const resolvers: NamedHook<ResolveHook>[] = [];
  const names = new Set<string>();

  for (let index = 0; index < input.length; index++) {
    const plugin = input[index] as MergerPlugin | null | undefined;
    if (plugin == null) {
      throw new MergerProtocolError("INVALID_PLUGIN_NAME", `plugin at index ${index} must have a non-empty name`);
    }
    const name = plugin.name;
    if (typeof name !== "string" || name.length === 0) {
      throw new MergerProtocolError("INVALID_PLUGIN_NAME", `plugin at index ${index} must have a non-empty name`);
    }
    if (names.has(name)) {
      throw new MergerProtocolError("DUPLICATE_PLUGIN_NAME", `duplicate plugin name "${name}"`, name);
    }
    names.add(name);
    const conflicts = plugin.conflicts;
    const tokensHook = plugin.tokens;
    const groupHook = plugin.group;
    const finalizeHook = plugin.finalize;
    const resolveHook = plugin.resolve;
    metadata.push({ name, conflicts });
    if (tokensHook !== undefined) tokens.push({ name, hook: tokensHook });
    if (groupHook !== undefined) groups.push({ name, hook: groupHook });
    if (finalizeHook !== undefined) finalizers.push({ name, hook: finalizeHook });
    if (resolveHook !== undefined) resolvers.push({ name, hook: resolveHook });
  }

  return { metadata, tokens, groups, finalizers, resolvers };
}

function composeConflicts(conflicts: ConflictMeta | undefined, plugins: readonly CompiledPlugin[]): ComposedConflicts {
  const keywords = new Map<string, StaticEntry>();
  const overlaps = new Map<string, StaticEntry>();

  if (conflicts !== undefined) {
    addStaticMeta(keywords, conflicts.keywords, "keyword", "<options.conflicts>");
    addStaticMeta(overlaps, conflicts.overlaps, "declaration", "<options.conflicts>");
  }
  for (const plugin of plugins) {
    if (plugin.conflicts === undefined) continue;
    addStaticMeta(keywords, plugin.conflicts.keywords, "keyword", plugin.name, plugin.name);
    addStaticMeta(overlaps, plugin.conflicts.overlaps, "declaration", plugin.name, plugin.name);
  }

  return { keywords, overlaps };
}

function parseTokenView(raw: string): MergerTokenView {
  const token = parseClassToken(raw);
  return {
    raw,
    prefix: token.property ?? token.body,
    body: token.body,
    value: token.value,
    keyword: token.keyword,
    conditions: token.conditions,
    important: token.important,
  };
}

function createRunViewToken(): (raw: string) => MergerTokenView {
  const views = new Map<string, MergerTokenView>();
  return (raw: string): MergerTokenView => {
    const existing = views.get(raw);
    if (existing !== undefined) return existing;

    const view = parseTokenView(raw);
    views.set(raw, view);
    return view;
  };
}

function transformTokens(tokens: readonly string[], hooks: readonly NamedHook<TokensHook>[], viewToken: (raw: string) => MergerTokenView): readonly string[] {
  if (hooks.length === 0) return tokens;
  let current = tokens;
  const context = { viewToken };

  for (const plugin of hooks) {
    const hook = plugin.hook;
    const output: unknown = hook(current, context);
    const expectation = `plugin "${plugin.name}" tokens() must return an array of individual non-empty class tokens`;
    if (!Array.isArray(output)) {
      throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", expectation, plugin.name, "tokens");
    }
    const next: string[] = [];
    const length = output.length;
    for (let index = 0; index < length; index++) {
      const raw = output[index];
      if (typeof raw !== "string" || raw.length === 0) throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", expectation, plugin.name, "tokens");
      const parts = splitClassTokens(raw);
      if (parts.length !== 1 || parts[0] !== raw) throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", expectation, plugin.name, "tokens");
      next.push(raw);
    }
    current = next;
  }

  return current;
}

function classifyOccurrence(raw: string, id: number, hooks: readonly NamedHook<GroupHook>[], conflicts: ComposedConflicts, viewToken: (raw: string) => MergerTokenView): RankedOccurrence {
  const view = viewToken(raw);

  for (const plugin of hooks) {
    const hook = plugin.hook;
    const result: unknown = hook(view);
    if (result === null) continue;
    if (result === MERGE_OPAQUE) {
      return { id, view, atoms: [], atomSet: null, dynamic: true, opaque: true };
    }
    const atoms = normalizeAtoms(result, false);
    if (atoms === null) {
      throw new MergerProtocolError("INVALID_GROUP_RESULT", `plugin "${plugin.name}" group() must return null, MERGE_OPAQUE, or at least one non-empty atom`, plugin.name, "group");
    }
    return { id, view, atoms, atomSet: atoms.length > ATOM_SET_THRESHOLD ? new Set(atoms) : null, dynamic: true, opaque: false };
  }

  const entry = view.keyword ? conflicts.keywords.get(view.prefix) : conflicts.overlaps.get(view.prefix);
  if (entry !== undefined) {
    return { id, view, atoms: entry.atoms, atomSet: entry.atomSet, opaque: false };
  }
  return {
    id,
    view,
    atoms: [view.keyword ? `@teacss/classes:keyword:${view.prefix}` : `@teacss/classes:declaration:${view.prefix}`],
    atomSet: null,
    opaque: false,
  };
}

function exactDedupeOpaque(occurrences: readonly RankedOccurrence[], dropped: Uint8Array): void {
  const latest = new Map<string, number>();
  for (const occurrence of occurrences) {
    if (!occurrence.opaque) continue;
    const previous = latest.get(occurrence.view.raw);
    if (previous !== undefined) dropped[previous] = 1;
    latest.set(occurrence.view.raw, occurrence.id);
  }
}

function invalidFinalizerId(plugin: string, value: unknown): MergerProtocolError {
  return new MergerProtocolError("INVALID_FINALIZER_RESULT", `plugin "${plugin}" finalize() returned invalid occurrence id ${String(value)}`, plugin, "finalize");
}

function collectActiveOccurrences(occurrences: readonly RankedOccurrence[], dropped: Uint8Array): readonly MergerTokenOccurrence[] {
  const active: MergerTokenOccurrence[] = [];
  for (const occurrence of occurrences) {
    if (!occurrence.opaque && dropped[occurrence.id] === 0) active.push(occurrence);
  }
  return active;
}

function runFinalizers(occurrences: readonly RankedOccurrence[], hooks: readonly NamedHook<FinalizeHook>[], dropped: Uint8Array, hasOpaque: boolean): boolean {
  let hasDrops = false;
  let filterInput = hasOpaque;
  for (const plugin of hooks) {
    const hook = plugin.hook;
    const input = filterInput ? collectActiveOccurrences(occurrences, dropped) : occurrences.slice();
    const result: unknown = hook(input);
    if (result === null) continue;
    if (!Array.isArray(result)) throw invalidFinalizerId(plugin.name, result);
    if (result.length === 0) continue;

    const returned = new Set<number>();
    for (const value of result) {
      if (!Number.isInteger(value)) throw invalidFinalizerId(plugin.name, value);

      const id = value as number;
      const occurrence = occurrences[id];
      if (occurrence === undefined || occurrence.opaque || dropped[id] !== 0 || returned.has(id)) {
        throw invalidFinalizerId(plugin.name, value);
      }
      returned.add(id);
    }
    for (const id of returned) dropped[id] = 1;
    if (returned.size !== 0) {
      hasDrops = true;
      filterInput = true;
    }
  }
  return hasDrops;
}

function hasAtom(occurrence: RankedOccurrence, atom: string): boolean {
  return occurrence.atomSet?.has(atom) ?? occurrence.atoms.includes(atom);
}

function sameStaticPrefix(left: RankedOccurrence, right: RankedOccurrence): boolean {
  return left.dynamic !== true && right.dynamic !== true && left.view.keyword === right.view.keyword && left.view.prefix === right.view.prefix;
}

function covers(left: RankedOccurrence, right: RankedOccurrence, overlap: OverlapMode): boolean {
  if (sameStaticPrefix(left, right)) return true;
  if (overlap === "symmetric") return true;
  if (left.atoms.length < right.atoms.length) return false;
  for (const atom of right.atoms) {
    if (!hasAtom(left, atom)) return false;
  }
  return true;
}

function intersects(left: RankedOccurrence, right: RankedOccurrence): boolean {
  if (left.atomSet !== null) {
    for (const atom of right.atoms) {
      if (left.atomSet.has(atom)) return true;
    }
    return false;
  }
  if (right.atomSet !== null) {
    for (const atom of left.atoms) {
      if (right.atomSet.has(atom)) return true;
    }
    return false;
  }
  for (const atom of right.atoms) {
    if (left.atoms.includes(atom)) return true;
  }
  return false;
}

function singletonWinnerMap(root: ConditionNode, conditions: readonly string[]): Map<string, number> {
  const node = conditionNode(root, conditions);
  return node.winners ?? (node.winners = new Map());
}

function resolveSingletonWinners(occurrences: readonly RankedOccurrence[], dropped: Uint8Array): void {
  const conditions: ConditionNode = {};
  for (const occurrence of occurrences) {
    if (occurrence.opaque || dropped[occurrence.id] !== 0) continue;

    const winners = singletonWinnerMap(conditions, occurrence.view.conditions);
    const previousId = winners.get(occurrence.atoms[0]);
    if (previousId === undefined) {
      winners.set(occurrence.atoms[0], occurrence.id);
      continue;
    }

    const previous = occurrences[previousId];
    if (previous.view.important && !occurrence.view.important) {
      dropped[occurrence.id] = 1;
    } else {
      dropped[previousId] = 1;
      winners.set(occurrence.atoms[0], occurrence.id);
    }
  }
}

function defaultVerdict(earlier: RankedOccurrence, later: RankedOccurrence, laterCoversEarlier: boolean): ResolveVerdict {
  if (earlier.view.important !== later.view.important) return later.view.important ? "earlier" : "later";
  return laterCoversEarlier ? "earlier" : "none";
}

function resolvePair(earlier: RankedOccurrence, later: RankedOccurrence, overlap: OverlapMode, hooks: readonly NamedHook<ResolveHook>[]): ResolveVerdict {
  const laterCoversEarlier = covers(later, earlier, overlap);
  const defaultDrop = defaultVerdict(earlier, later, laterCoversEarlier);

  for (const plugin of hooks) {
    const hook = plugin.hook;
    const verdict: unknown = hook(earlier.view, later.view, { covers: laterCoversEarlier, defaultDrop });
    if (verdict === null) continue;
    if (verdict === "earlier" || verdict === "later" || verdict === "none") return verdict;
    throw new MergerProtocolError("INVALID_RESOLVE_RESULT", `plugin "${plugin.name}" resolve() must return null, "earlier", "later", or "none"`, plugin.name, "resolve");
  }

  return defaultDrop;
}

function resolveAndDrop(earlier: RankedOccurrence, later: RankedOccurrence, overlap: OverlapMode, hooks: readonly NamedHook<ResolveHook>[], dropped: Uint8Array): void {
  const verdict = resolvePair(earlier, later, overlap, hooks);
  if (verdict === "earlier") {
    dropped[earlier.id] = 1;
  } else if (verdict === "later") {
    dropped[later.id] = 1;
  }
}

function resolveQuadraticLaterPairs(earlierIndex: number, survivors: readonly RankedOccurrence[], overlap: OverlapMode, hooks: readonly NamedHook<ResolveHook>[], dropped: Uint8Array): void {
  const earlier = survivors[earlierIndex];
  for (let laterIndex = earlierIndex + 1; laterIndex < survivors.length; laterIndex++) {
    const later = survivors[laterIndex];
    if (!sameOrderedStrings(earlier.view.conditions, later.view.conditions)) continue;
    if (!sameStaticPrefix(earlier, later) && !intersects(earlier, later)) continue;
    resolveAndDrop(earlier, later, overlap, hooks, dropped);
  }
}

function conditionPostings(root: ConditionNode, conditions: readonly string[]): Map<string, number[]> {
  const node = conditionNode(root, conditions);
  return node.postings ?? (node.postings = new Map());
}

function buildPairCandidateIndex(survivors: readonly RankedOccurrence[]): PairCandidateIndex | null {
  const root: ConditionNode = {};
  const postingMaps: Map<string, number[]>[] = [];
  const positions: number[][] = [];
  const postingPairBudget = (survivors.length * (survivors.length - 1)) / 2;
  let postingPairVisits = 0;

  for (let occurrenceIndex = 0; occurrenceIndex < survivors.length; occurrenceIndex++) {
    const occurrence = survivors[occurrenceIndex];
    const postingMap = conditionPostings(root, occurrence.view.conditions);
    const occurrencePositions: number[] = [];
    postingMaps.push(postingMap);
    positions.push(occurrencePositions);

    for (const atom of occurrence.atoms) {
      let posting = postingMap.get(atom);
      if (posting === undefined) {
        posting = [];
        postingMap.set(atom, posting);
      }
      postingPairVisits += posting.length;
      if (postingPairVisits > postingPairBudget) return null;
      occurrencePositions.push(posting.length);
      posting.push(occurrenceIndex);
    }
  }

  return { postingMaps, positions, postingPairVisits };
}

function resolveQuadraticPairs(survivors: readonly RankedOccurrence[], overlap: OverlapMode, hooks: readonly NamedHook<ResolveHook>[], dropped: Uint8Array): void {
  for (let earlierIndex = 0; earlierIndex < survivors.length; earlierIndex++) {
    resolveQuadraticLaterPairs(earlierIndex, survivors, overlap, hooks, dropped);
  }
}

function resolvePairs(occurrences: readonly RankedOccurrence[], overlap: OverlapMode, hooks: readonly NamedHook<ResolveHook>[], dropped: Uint8Array, filterSurvivors: boolean, linearSingletons: boolean): void {
  if (linearSingletons) {
    resolveSingletonWinners(occurrences, dropped);
    return;
  }

  let survivors = occurrences;
  if (filterSurvivors) {
    const active: RankedOccurrence[] = [];
    for (const occurrence of occurrences) {
      if (!occurrence.opaque && dropped[occurrence.id] === 0) active.push(occurrence);
    }
    survivors = active;
  }

  if (survivors.length < PAIR_INDEX_THRESHOLD) {
    resolveQuadraticPairs(survivors, overlap, hooks, dropped);
    return;
  }

  const candidateIndex = buildPairCandidateIndex(survivors);
  // Wide footprints can repeat pairs across postings more often than a direct scan.
  if (candidateIndex === null) {
    resolveQuadraticPairs(survivors, overlap, hooks, dropped);
    return;
  }
  if (candidateIndex.postingPairVisits === 0) return;
  const candidateMarks = new Uint32Array(survivors.length);
  const candidates: number[] = [];

  // Resolve hooks observe pair order. Keep earlier-major/later-major traversal,
  // and leave pair-dropped occurrences in the immutable candidate index.
  for (let earlierIndex = 0; earlierIndex < survivors.length; earlierIndex++) {
    const earlier = survivors[earlierIndex];
    const postingMap = candidateIndex.postingMaps[earlierIndex];
    const positions: readonly number[] = candidateIndex.positions[earlierIndex];

    if (earlier.atoms.length === 1) {
      const posting = postingMap.get(earlier.atoms[0]) as readonly number[];
      for (let cursor = positions[0] + 1; cursor < posting.length; cursor++) {
        resolveAndDrop(earlier, survivors[posting[cursor]], overlap, hooks, dropped);
      }
      continue;
    }

    let postingVisits = 0;
    for (let atomIndex = 0; atomIndex < earlier.atoms.length; atomIndex++) {
      const posting = postingMap.get(earlier.atoms[atomIndex]) as readonly number[];
      postingVisits += posting.length - positions[atomIndex] - 1;
    }

    if (postingVisits >= survivors.length - earlierIndex - 1) {
      resolveQuadraticLaterPairs(earlierIndex, survivors, overlap, hooks, dropped);
      continue;
    }

    candidates.length = 0;
    let candidatesInOrder = true;
    const mark = earlierIndex + 1;
    for (let atomIndex = 0; atomIndex < earlier.atoms.length; atomIndex++) {
      const posting = postingMap.get(earlier.atoms[atomIndex]) as readonly number[];
      for (let cursor = positions[atomIndex] + 1; cursor < posting.length; cursor++) {
        const laterIndex = posting[cursor];
        if (candidateMarks[laterIndex] === mark) continue;
        candidateMarks[laterIndex] = mark;
        if (candidates.length !== 0 && laterIndex < candidates[candidates.length - 1]) candidatesInOrder = false;
        candidates.push(laterIndex);
      }
    }
    if (!candidatesInOrder) candidates.sort((left, right) => left - right);
    for (const laterIndex of candidates) {
      resolveAndDrop(earlier, survivors[laterIndex], overlap, hooks, dropped);
    }
  }
}

function mergeTokens(initialTokens: readonly string[], conflicts: ComposedConflicts, overlap: OverlapMode, plugins: CompiledPlugins, viewToken: (raw: string) => MergerTokenView): string {
  const rawTokens = transformTokens(initialTokens, plugins.tokens, viewToken);
  if (rawTokens.length < 2 && plugins.groups.length === 0 && plugins.finalizers.length === 0) return rawTokens[0] ?? "";

  const occurrences: RankedOccurrence[] = [];
  let hasOpaque = false;
  // Below the pair-index crossover, direct scans remain faster than building a
  // second condition index. Stop tracking as soon as one wide footprint appears.
  const trackSingletons = plugins.resolvers.length === 0 && rawTokens.length >= PAIR_INDEX_THRESHOLD;
  let allSingletons = trackSingletons;
  let nonOpaqueCount = 0;
  for (let id = 0; id < rawTokens.length; id++) {
    const occurrence = classifyOccurrence(rawTokens[id], id, plugins.groups, conflicts, viewToken);
    if (occurrence.opaque) {
      hasOpaque = true;
    } else if (allSingletons) {
      nonOpaqueCount++;
      if (occurrence.atoms.length !== 1) allSingletons = false;
    }
    occurrences.push(occurrence);
  }

  const dropped = new Uint8Array(occurrences.length);
  if (hasOpaque) exactDedupeOpaque(occurrences, dropped);
  const hasFinalizerDrops = runFinalizers(occurrences, plugins.finalizers, dropped, hasOpaque);
  const linearSingletons = allSingletons && nonOpaqueCount >= PAIR_INDEX_THRESHOLD;
  resolvePairs(occurrences, overlap, plugins.resolvers, dropped, hasOpaque || hasFinalizerDrops, linearSingletons);

  const output: string[] = [];
  for (const occurrence of occurrences) {
    if (dropped[occurrence.id] === 0) output.push(occurrence.view.raw);
  }
  return output.join(" ");
}

function isTemplateStringsArray(value: unknown): value is TemplateStringsArray {
  return Array.isArray(value) && Object.hasOwn(value, "raw");
}

function buildTemplateInput(strings: TemplateStringsArray, args: readonly unknown[]): string {
  let input = "";
  for (let index = 0; index < strings.length; index++) {
    const literal = strings[index];
    if (literal) input += (input && " ") + literal;
    if (index + 1 < args.length) {
      const expression = resolveValue(args[index + 1] as ClassValue);
      if (expression) input += (input && " ") + expression;
    }
  }
  return input;
}

/** Build a merger bound to static footprints, overlap mode, plugins, and cache. */
export function createMerger(options: MergerOptions = {}): Merger {
  const optionPlugins = options.plugins;
  const pluginInput = optionPlugins === undefined ? [] : [...optionPlugins];
  const plugins = compilePlugins(pluginInput);
  const conflicts = composeConflicts(options.conflicts, plugins.metadata);
  const hooksObserveViews = plugins.tokens.length !== 0 || plugins.groups.length !== 0 || plugins.finalizers.length !== 0 || plugins.resolvers.length !== 0;
  const directOnly = !hooksObserveViews && conflicts.keywords.size === 0 && conflicts.overlaps.size === 0;
  const overlap = options.overlap ?? "precise";
  const cacheOptions = options.cache;
  const max = cacheOptions === false ? 0 : (cacheOptions?.max ?? 1500);
  const cache = max > 0 ? new Map<string, string>() : null;
  const callSites = cache === null ? null : new WeakMap<TemplateStringsArray, Map<string, string>>();

  function run(input: string): string {
    if (cache !== null) {
      const cached = cache.get(input);
      if (cached !== undefined) {
        cache.delete(input);
        cache.set(input, cached);
        return cached;
      }
    }

    const expanded = expandGroups(input).trim();
    const initialTokens = splitClassTokens(expanded);
    const output = directOnly ? mergeDirectTokens(initialTokens) : mergeTokens(initialTokens, conflicts, overlap, plugins, hooksObserveViews ? createRunViewToken() : parseTokenView);

    if (cache !== null) {
      cache.set(input, output);
      if (cache.size > max) cache.delete(cache.keys().next().value as string);
    }
    return output;
  }

  function merger(...args: unknown[]): string {
    const first = args[0];
    if (isTemplateStringsArray(first)) {
      const input = buildTemplateInput(first, args);
      if (callSites === null) return run(input);

      const existingSite = callSites.get(first);
      const cached = existingSite?.get(input);
      if (cached !== undefined) return cached;

      const output = run(input);
      const site = existingSite ?? new Map<string, string>();
      if (site.size >= 256) site.clear();
      site.set(input, output);
      if (existingSite === undefined) callSites.set(first, site);
      return output;
    }
    return run(toClassString(args as ClassValue[]));
  }

  return merger as Merger;
}
