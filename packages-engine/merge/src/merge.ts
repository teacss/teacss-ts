/**
 * Class merger — generic clsx-style joining plus shape-driven conflict
 * resolution. Vocabulary-specific footprints and behavior are composed once by
 * `createMerger`; runtime calls only parse, classify, finalize, and resolve.
 */
import { expandGroups, parseClassToken } from "@teacss/core";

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
  readonly tokens?: TokensHook;
  readonly group?: GroupHook;
  readonly finalize?: FinalizeHook;
  readonly resolve?: ResolveHook;
}

interface StaticEntry {
  readonly atoms: readonly string[];
  readonly source: string;
}

interface ComposedConflicts {
  readonly keywords: ReadonlyMap<string, StaticEntry>;
  readonly overlaps: ReadonlyMap<string, StaticEntry>;
}

interface RankedOccurrence extends MergerTokenOccurrence {
  readonly atomSet: ReadonlySet<string> | null;
  readonly opaque: boolean;
}

interface ConditionPostingNode {
  children?: Map<string, ConditionPostingNode>;
  postings?: Map<string, number[]>;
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

function toClassString(inputs: readonly ClassValue[]): string {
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

function normalizeAtoms(value: unknown, sort: boolean): readonly string[] | null {
  const values = typeof value === "string" ? [value] : Array.isArray(value) ? value : null;
  if (values === null || values.length === 0) return null;

  const unique = new Set<string>();
  for (const atom of values) {
    if (typeof atom !== "string" || atom.length === 0) return null;
    unique.add(atom);
  }
  const atoms = [...unique];
  if (sort) atoms.sort();
  return atoms;
}

function sameAtoms(left: readonly string[], right: readonly string[]): boolean {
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
      target.set(key, { atoms, source });
      continue;
    }
    if (sameAtoms(previous.atoms, atoms)) continue;

    throw new MergerProtocolError("STATIC_CONFLICT_COLLISION", `static ${kind} "${key}" has conflicting atom sets from "${previous.source}" and "${source}"`, plugin);
  }
}

function compilePlugins(input: readonly MergerPlugin[]): readonly CompiledPlugin[] {
  const plugins: CompiledPlugin[] = [];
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
    plugins.push({
      name,
      conflicts: plugin.conflicts,
      tokens: plugin.tokens,
      group: plugin.group,
      finalize: plugin.finalize,
      resolve: plugin.resolve,
    });
  }

  return plugins;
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

function createRunViewToken(): (raw: string) => MergerTokenView {
  const views = new Map<string, MergerTokenView>();
  return (raw: string): MergerTokenView => {
    const existing = views.get(raw);
    if (existing !== undefined) return existing;

    const token = parseClassToken(raw);
    const view: MergerTokenView = {
      raw,
      prefix: token.property ?? token.body,
      body: token.body,
      value: token.value,
      keyword: token.keyword,
      conditions: token.conditions,
      important: token.important,
    };
    views.set(raw, view);
    return view;
  };
}

function transformTokens(tokens: readonly string[], plugins: readonly CompiledPlugin[], viewToken: (raw: string) => MergerTokenView): readonly string[] {
  let current = tokens;
  const context = { viewToken };

  for (const plugin of plugins) {
    const hook = plugin.tokens;
    if (hook === undefined) continue;
    const output: unknown = hook(current, context);
    if (!Array.isArray(output)) {
      throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", `plugin "${plugin.name}" tokens() must return an array of non-empty strings without whitespace`, plugin.name, "tokens");
    }
    for (const raw of output) {
      if (typeof raw !== "string" || raw.length === 0 || /\s/.test(raw)) {
        throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", `plugin "${plugin.name}" tokens() must return an array of non-empty strings without whitespace`, plugin.name, "tokens");
      }
    }
    current = output as readonly string[];
  }

  return current;
}

function classifyOccurrence(raw: string, id: number, plugins: readonly CompiledPlugin[], conflicts: ComposedConflicts, viewToken: (raw: string) => MergerTokenView): RankedOccurrence {
  const view = viewToken(raw);

  for (const plugin of plugins) {
    const hook = plugin.group;
    if (hook === undefined) continue;
    const result: unknown = hook(view);
    if (result === null) continue;
    if (result === MERGE_OPAQUE) {
      return { id, view, atoms: [], atomSet: null, opaque: true };
    }
    const atoms = normalizeAtoms(result, false);
    if (atoms === null) {
      throw new MergerProtocolError("INVALID_GROUP_RESULT", `plugin "${plugin.name}" group() must return null, MERGE_OPAQUE, or at least one non-empty atom`, plugin.name, "group");
    }
    return { id, view, atoms, atomSet: atoms.length > ATOM_SET_THRESHOLD ? new Set(atoms) : null, opaque: false };
  }

  const entry = view.keyword ? conflicts.keywords.get(view.prefix) : conflicts.overlaps.get(view.prefix);
  const atoms = entry?.atoms ?? [view.keyword ? `@teacss/merge:keyword:${view.prefix}` : `@teacss/merge:declaration:${view.prefix}`];
  return { id, view, atoms, atomSet: atoms.length > ATOM_SET_THRESHOLD ? new Set(atoms) : null, opaque: false };
}

function exactDedupeOpaque(occurrences: readonly RankedOccurrence[], dropped: Set<number>): void {
  const latest = new Map<string, number>();
  for (const occurrence of occurrences) {
    if (!occurrence.opaque) continue;
    const previous = latest.get(occurrence.view.raw);
    if (previous !== undefined) dropped.add(previous);
    latest.set(occurrence.view.raw, occurrence.id);
  }
}

function invalidFinalizerId(plugin: string, value: unknown): MergerProtocolError {
  return new MergerProtocolError("INVALID_FINALIZER_RESULT", `plugin "${plugin}" finalize() returned invalid occurrence id ${String(value)}`, plugin, "finalize");
}

function runFinalizers(occurrences: readonly RankedOccurrence[], plugins: readonly CompiledPlugin[], dropped: Set<number>): void {
  for (const plugin of plugins) {
    const hook = plugin.finalize;
    if (hook === undefined) continue;

    const input: MergerTokenOccurrence[] = [];
    for (const occurrence of occurrences) {
      if (!occurrence.opaque && !dropped.has(occurrence.id)) input.push(occurrence);
    }

    const result: unknown = hook(input);
    if (result === null) continue;
    if (!Array.isArray(result)) throw invalidFinalizerId(plugin.name, result);

    const valid = new Set<number>();
    for (const occurrence of input) valid.add(occurrence.id);
    const returned = new Set<number>();
    for (const value of result) {
      if (!Number.isInteger(value) || !valid.has(value as number) || returned.has(value as number)) {
        throw invalidFinalizerId(plugin.name, value);
      }
      returned.add(value as number);
    }
    for (const id of returned) dropped.add(id);
  }
}

function hasAtom(occurrence: RankedOccurrence, atom: string): boolean {
  return occurrence.atomSet?.has(atom) ?? occurrence.atoms.includes(atom);
}

function covers(left: RankedOccurrence, right: RankedOccurrence, overlap: OverlapMode): boolean {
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

function equalConditions(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index++) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function defaultVerdict(earlier: RankedOccurrence, later: RankedOccurrence, laterCoversEarlier: boolean): ResolveVerdict {
  if (earlier.view.important !== later.view.important) return later.view.important ? "earlier" : "later";
  return laterCoversEarlier ? "earlier" : "none";
}

function resolvePair(earlier: RankedOccurrence, later: RankedOccurrence, overlap: OverlapMode, plugins: readonly CompiledPlugin[]): ResolveVerdict {
  const laterCoversEarlier = covers(later, earlier, overlap);
  const defaultDrop = defaultVerdict(earlier, later, laterCoversEarlier);

  for (const plugin of plugins) {
    const hook = plugin.resolve;
    if (hook === undefined) continue;
    const verdict: unknown = hook(earlier.view, later.view, { covers: laterCoversEarlier, defaultDrop });
    if (verdict === null) continue;
    if (verdict === "earlier" || verdict === "later" || verdict === "none") return verdict;
    throw new MergerProtocolError("INVALID_RESOLVE_RESULT", `plugin "${plugin.name}" resolve() must return null, "earlier", "later", or "none"`, plugin.name, "resolve");
  }

  return defaultDrop;
}

function resolveAndDrop(earlier: RankedOccurrence, later: RankedOccurrence, overlap: OverlapMode, plugins: readonly CompiledPlugin[], dropped: Set<number>): void {
  const verdict = resolvePair(earlier, later, overlap, plugins);
  if (verdict === "earlier") dropped.add(earlier.id);
  else if (verdict === "later") dropped.add(later.id);
}

function resolveQuadraticLaterPairs(earlierIndex: number, survivors: readonly RankedOccurrence[], overlap: OverlapMode, plugins: readonly CompiledPlugin[], dropped: Set<number>): void {
  const earlier = survivors[earlierIndex];
  for (let laterIndex = earlierIndex + 1; laterIndex < survivors.length; laterIndex++) {
    const later = survivors[laterIndex];
    if (!equalConditions(earlier.view.conditions, later.view.conditions)) continue;
    if (!intersects(earlier, later)) continue;
    resolveAndDrop(earlier, later, overlap, plugins, dropped);
  }
}

function conditionPostings(root: ConditionPostingNode, conditions: readonly string[]): Map<string, number[]> {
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
  return node.postings ?? (node.postings = new Map());
}

function buildPairCandidateIndex(survivors: readonly RankedOccurrence[]): PairCandidateIndex {
  const root: ConditionPostingNode = {};
  const postingMaps: Map<string, number[]>[] = [];
  const positions: number[][] = [];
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
      occurrencePositions.push(posting.length);
      posting.push(occurrenceIndex);
    }
  }

  return { postingMaps, positions, postingPairVisits };
}

function resolveQuadraticPairs(survivors: readonly RankedOccurrence[], overlap: OverlapMode, plugins: readonly CompiledPlugin[], dropped: Set<number>): void {
  for (let earlierIndex = 0; earlierIndex < survivors.length; earlierIndex++) {
    resolveQuadraticLaterPairs(earlierIndex, survivors, overlap, plugins, dropped);
  }
}

function resolvePairs(occurrences: readonly RankedOccurrence[], overlap: OverlapMode, plugins: readonly CompiledPlugin[], dropped: Set<number>): void {
  const survivors: RankedOccurrence[] = [];
  for (const occurrence of occurrences) {
    if (!occurrence.opaque && !dropped.has(occurrence.id)) survivors.push(occurrence);
  }

  if (survivors.length < PAIR_INDEX_THRESHOLD) {
    resolveQuadraticPairs(survivors, overlap, plugins, dropped);
    return;
  }

  const candidateIndex = buildPairCandidateIndex(survivors);
  // Wide footprints can repeat pairs across postings more often than a direct scan.
  if (candidateIndex.postingPairVisits > (survivors.length * (survivors.length - 1)) / 2) {
    resolveQuadraticPairs(survivors, overlap, plugins, dropped);
    return;
  }
  const candidateMarks = new Uint32Array(survivors.length);
  const candidates: number[] = [];

  // Resolve hooks observe pair order. Keep earlier-major/later-major traversal,
  // and leave pair-dropped occurrences in the immutable candidate index.
  for (let earlierIndex = 0; earlierIndex < survivors.length; earlierIndex++) {
    const earlier = survivors[earlierIndex];
    const postingMap = candidateIndex.postingMaps[earlierIndex];
    const positions = candidateIndex.positions[earlierIndex];

    if (earlier.atoms.length === 1) {
      const posting = postingMap.get(earlier.atoms[0]) as readonly number[];
      for (let cursor = positions[0] + 1; cursor < posting.length; cursor++) {
        resolveAndDrop(earlier, survivors[posting[cursor]], overlap, plugins, dropped);
      }
      continue;
    }

    let postingVisits = 0;
    for (let atomIndex = 0; atomIndex < earlier.atoms.length; atomIndex++) {
      const posting = postingMap.get(earlier.atoms[atomIndex]) as readonly number[];
      postingVisits += posting.length - positions[atomIndex] - 1;
    }

    if (postingVisits >= survivors.length - earlierIndex - 1) {
      resolveQuadraticLaterPairs(earlierIndex, survivors, overlap, plugins, dropped);
      continue;
    }

    candidates.length = 0;
    const mark = earlierIndex + 1;
    for (let atomIndex = 0; atomIndex < earlier.atoms.length; atomIndex++) {
      const posting = postingMap.get(earlier.atoms[atomIndex]) as readonly number[];
      for (let cursor = positions[atomIndex] + 1; cursor < posting.length; cursor++) {
        const laterIndex = posting[cursor];
        if (candidateMarks[laterIndex] === mark) continue;
        candidateMarks[laterIndex] = mark;
        candidates.push(laterIndex);
      }
    }
    candidates.sort((left, right) => left - right);
    for (const laterIndex of candidates) {
      resolveAndDrop(earlier, survivors[laterIndex], overlap, plugins, dropped);
    }
  }
}

function mergeTokens(initialTokens: readonly string[], conflicts: ComposedConflicts, overlap: OverlapMode, plugins: readonly CompiledPlugin[], viewToken: (raw: string) => MergerTokenView): string {
  const rawTokens = transformTokens(initialTokens, plugins, viewToken);
  const occurrences: RankedOccurrence[] = [];
  for (let id = 0; id < rawTokens.length; id++) {
    occurrences.push(classifyOccurrence(rawTokens[id], id, plugins, conflicts, viewToken));
  }

  const dropped = new Set<number>();
  exactDedupeOpaque(occurrences, dropped);
  runFinalizers(occurrences, plugins, dropped);
  resolvePairs(occurrences, overlap, plugins, dropped);

  const output: string[] = [];
  for (const occurrence of occurrences) {
    if (!dropped.has(occurrence.id)) output.push(occurrence.view.raw);
  }
  return output.join(" ");
}

function isTemplateStringsArray(value: unknown): value is TemplateStringsArray {
  return Array.isArray(value) && Object.hasOwn(value, "raw");
}

function buildTemplateInput(strings: TemplateStringsArray, expressions: readonly ClassValue[]): string {
  const inputs: ClassValue[] = [];
  for (let index = 0; index < strings.length; index++) {
    inputs.push(strings[index]);
    if (index < expressions.length) inputs.push(expressions[index]);
  }
  return toClassString(inputs);
}

/** Build a merger bound to static footprints, overlap mode, plugins, and cache. */
export function createMerger(options: MergerOptions = {}): Merger {
  const optionPlugins = options.plugins;
  const pluginInput = optionPlugins === undefined ? [] : [...optionPlugins];
  const plugins = compilePlugins(pluginInput);
  const conflicts = composeConflicts(options.conflicts, plugins);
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

    const initialTokens = expandGroups(input).split(/\s+/).filter(Boolean);
    const viewToken = createRunViewToken();
    const output = mergeTokens(initialTokens, conflicts, overlap, plugins, viewToken);

    if (cache !== null) {
      cache.set(input, output);
      if (cache.size > max) cache.delete(cache.keys().next().value as string);
    }
    return output;
  }

  function merger(...args: unknown[]): string {
    const first = args[0];
    if (isTemplateStringsArray(first)) {
      const input = buildTemplateInput(first, args.slice(1) as ClassValue[]);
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
