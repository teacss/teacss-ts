/**
 * Class merger — generic class-value joining plus shape-driven conflict
 * resolution. Vocabulary-specific footprints and behavior are composed once by
 * `createMerger`; runtime calls only parse, classify, finalize, and resolve.
 */
import { expandClassGroups, parseClassToken, splitClassTokens } from "@teacss/core";

// `any` is intentional here: unlike `unknown`, it lets finite named interfaces
// satisfy the dictionary carrier. Runtime descriptor validation still decides
// which own keys participate.
export type ClassDict = Record<string, any>;
export type ClassValue = string | number | bigint | null | undefined | boolean | readonly ClassValue[] | ClassDict;

export type ConflictAtoms = string | readonly string[];

type ConflictTable = Readonly<Record<string, ConflictAtoms>>;
type IsAny<Value> = 0 extends 1 & Value ? true : false;
type NonRecordObject = readonly unknown[] | ((...args: any[]) => any) | (abstract new (...args: any[]) => any);
type ValidateConflictTable<Table extends object> = Table extends NonRecordObject
  ? never
  : {
      readonly [Key in keyof Table]: IsAny<Table[Key]> extends true ? Table[Key] : Table[Key] extends ConflictAtoms ? Table[Key] : never;
    };

export interface ConflictMeta<Keywords extends object = ConflictTable, Overlaps extends object = ConflictTable> {
  readonly keywords: ValidateConflictTable<Keywords>;
  readonly overlaps: ValidateConflictTable<Overlaps>;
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

export interface MergerPlugin<Keywords extends object = ConflictTable, Overlaps extends object = ConflictTable> {
  readonly name: string;
  readonly conflicts?: ConflictMeta<Keywords, Overlaps>;
  readonly tokens?: (this: void, tokens: readonly string[], context: { readonly viewToken: (raw: string) => MergerTokenView }) => readonly string[];
  readonly group?: (this: void, token: MergerTokenView) => ConflictAtoms | typeof MERGE_OPAQUE | null;
  readonly finalize?: (this: void, tokens: readonly MergerTokenOccurrence[]) => readonly number[] | null;
  /**
   * Optionally scope this plugin's resolver. The resolver is considered only
   * when both tokens return the same non-empty family.
   */
  readonly resolveFamily?: (this: void, token: MergerTokenView) => string | null;
  readonly resolve?: (
    this: void,
    earlier: MergerTokenView,
    later: MergerTokenView,
    context: {
      /** Whether the later footprint fully covers the earlier footprint. */
      readonly covers: boolean;
      /** Whether the earlier footprint fully covers the later footprint. */
      readonly earlierCoversLater: boolean;
      readonly defaultDrop: ResolveVerdict;
    },
  ) => ResolveVerdict | null;
}

export type OverlapMode = "precise" | "symmetric";

export interface MergerOptions<Keywords extends object = ConflictTable, Overlaps extends object = ConflictTable> {
  /** Keyword + overlap tables. Absent means generic same-prefix merging only. */
  readonly conflicts?: ConflictMeta<Keywords, Overlaps>;
  /** Equal-importance overlap rule. Default `"precise"` (asymmetric containment). */
  readonly overlap?: OverlapMode;
  readonly plugins?: readonly MergerPlugin[];
  /** Shared input-LRU bound. `max` is a finite non-negative integer; default 1500. */
  readonly cache?: { readonly max?: number } | false;
}

// These broad carriers preserve contextual typing while createMerger's
// self-key validators check every inferred conflict atom. They let finite
// named interfaces cross the API boundary without an artificial index
// signature.
type ConflictMetaCarrier = {
  readonly keywords: Readonly<Record<string, any>>;
  readonly overlaps: Readonly<Record<string, any>>;
};
type MergerPluginCarrier = {
  readonly name: string;
  readonly conflicts?: ConflictMetaCarrier;
  readonly tokens?: MergerPlugin["tokens"];
  readonly group?: MergerPlugin["group"];
  readonly finalize?: MergerPlugin["finalize"];
  readonly resolveFamily?: MergerPlugin["resolveFamily"];
  readonly resolve?: MergerPlugin["resolve"];
};
type MergerOptionsCarrier = {
  readonly conflicts?: ConflictMetaCarrier;
  readonly overlap?: OverlapMode;
  readonly plugins?: readonly MergerPluginCarrier[];
  readonly cache?: { readonly max?: number } | false;
};

type InvalidConflictTable<Table> =
  IsAny<Table> extends true
    ? never
    : Table extends NonRecordObject
      ? "invalid conflict table"
      : Table extends object
        ? {
            readonly [Key in Extract<keyof Table, string | number>]-?: IsAny<Table[Key]> extends true ? never : Table[Key] extends ConflictAtoms ? never : Key;
          }[Extract<keyof Table, string | number>]
        : "invalid conflict table";

type InvalidConflictMeta<Meta> =
  IsAny<Meta> extends true ? never : Meta extends { readonly keywords: infer Keywords; readonly overlaps: infer Overlaps } ? Exclude<Extract<keyof Meta, string | number>, "keywords" | "overlaps"> | InvalidConflictTable<Keywords> | InvalidConflictTable<Overlaps> : "invalid conflict metadata";

type InvalidPlugin<Plugin> = Plugin extends unknown
  ? IsAny<Plugin> extends true
    ? never
    : Plugin extends MergerPluginCarrier
      ? Exclude<Extract<keyof Plugin, string | number>, Extract<keyof MergerPluginCarrier, string | number>> | ("conflicts" extends keyof Plugin ? InvalidConflictMeta<Exclude<Plugin["conflicts"], undefined>> : never)
      : "invalid plugin"
  : never;

type InvalidPlugins<Plugins> = Plugins extends readonly (infer Plugin)[] ? InvalidPlugin<Plugin> : "invalid plugins";

type InvalidMergerOptions<Options> =
  IsAny<Options> extends true
    ? never
    : Options extends MergerOptionsCarrier
      ?
          | Exclude<Extract<keyof Options, string | number>, Extract<keyof MergerOptionsCarrier, string | number>>
          | ("conflicts" extends keyof Options ? InvalidConflictMeta<Exclude<Options["conflicts"], undefined>> : never)
          | ("plugins" extends keyof Options ? InvalidPlugins<Exclude<Options["plugins"], undefined>> : never)
      : "invalid merger options";

export interface Merger {
  (strings: TemplateStringsArray, ...expressions: ClassValue[]): string;
  (...inputs: ClassValue[]): string;
}

export type MergerProtocolErrorCode =
  | "INVALID_ARRAY_LENGTH"
  | "INVALID_OPTIONS"
  | "INVALID_CACHE_OPTIONS"
  | "INVALID_CONFLICT_META"
  | "INVALID_PLUGIN_NAME"
  | "DUPLICATE_PLUGIN_NAME"
  | "INVALID_PLUGIN_HOOK"
  | "INVALID_STATIC_CONFLICT"
  | "STATIC_CONFLICT_COLLISION"
  | "INVALID_TOKEN_TRANSFORM_RESULT"
  | "INVALID_GROUP_RESULT"
  | "INVALID_FINALIZER_RESULT"
  | "INVALID_RESOLVE_FAMILY_RESULT"
  | "INVALID_RESOLVE_RESULT";

export class MergerProtocolError extends TypeError {
  override readonly name = "MergerProtocolError" as const;
  readonly code: MergerProtocolErrorCode;
  readonly plugin?: string;
  readonly hook?: "tokens" | "group" | "finalize" | "resolveFamily" | "resolve";

  constructor(code: MergerProtocolErrorCode, detail: string, plugin?: string, hook?: "tokens" | "group" | "finalize" | "resolveFamily" | "resolve") {
    super(`[TeaCSS merge:${code}] ${detail}`);
    this.code = code;
    if (plugin !== undefined) this.plugin = plugin;
    if (hook !== undefined) this.hook = hook;
  }
}

type TokensHook = NonNullable<MergerPlugin["tokens"]>;
type GroupHook = NonNullable<MergerPlugin["group"]>;
type FinalizeHook = NonNullable<MergerPlugin["finalize"]>;
type ResolveFamilyHook = NonNullable<MergerPlugin["resolveFamily"]>;
type ResolveHook = NonNullable<MergerPlugin["resolve"]>;

interface CompiledPlugin {
  readonly name: string;
  readonly conflicts?: ConflictMeta;
}

interface NamedHook<Hook> {
  readonly name: string;
  readonly hook: Hook;
}

interface CompiledResolver extends NamedHook<ResolveHook> {
  readonly family?: ResolveFamilyHook;
}

interface CompiledPlugins {
  readonly metadata: readonly CompiledPlugin[];
  readonly tokens: readonly NamedHook<TokensHook>[];
  readonly groups: readonly NamedHook<GroupHook>[];
  readonly finalizers: readonly NamedHook<FinalizeHook>[];
  readonly resolvers: readonly CompiledResolver[];
  /** True when every resolver is family-scoped; permits the linear winner pass. */
  readonly allResolversScoped: boolean;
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
  readonly resolverFamilies: readonly (string | null)[] | null;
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

function createConditionNode(): ConditionNode {
  return Object.create(null) as ConditionNode;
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
const ARRAY_LENGTH_LIMIT = 0xffffffff;
const ARRAY_LENGTH_EXPECTATION = "must have an integer length from 0 through 4294967294";
const MISSING_OWN_VALUE: unique symbol = Symbol("missing-own-value");

function valueFromDescriptor(receiver: object, descriptor: PropertyDescriptor): unknown {
  if ("value" in descriptor) return descriptor.value;
  return descriptor.get === undefined ? undefined : Reflect.apply(descriptor.get, receiver, []);
}

function snapshotOwnValue(receiver: object, property: PropertyKey): unknown | typeof MISSING_OWN_VALUE {
  const descriptor = Reflect.getOwnPropertyDescriptor(receiver, property);
  return descriptor === undefined ? MISSING_OWN_VALUE : valueFromDescriptor(receiver, descriptor);
}

function snapshotOptionalOwnValue(receiver: object, property: PropertyKey): unknown {
  const value = snapshotOwnValue(receiver, property);
  return value === MISSING_OWN_VALUE ? undefined : value;
}

/** Internal (also used by recipe.ts): define an own data element even when the index is prototype-shadowed. */
export function setOwnArrayIndex<Value>(target: Value[], index: number, value: Value): void {
  Object.defineProperty(target, index, {
    configurable: true,
    enumerable: true,
    value,
    writable: true,
  });
}

/** Internal (also used by recipe.ts): append as an own element, resisting Array.prototype pollution. */
export function appendOwnArrayValue<Value>(target: Value[], value: Value): void {
  const index = target.length;
  if (index in target) {
    setOwnArrayIndex(target, index, value);
  } else {
    target[index] = value;
  }
}

function snapshotArrayLength(value: readonly unknown[]): number | null {
  const length = snapshotOwnValue(value, "length");
  return typeof length === "number" && Number.isInteger(length) && length >= 0 && length < ARRAY_LENGTH_LIMIT ? length : null;
}

/** Normalize nested class values without applying semantic conflict resolution. */
export function toClassString(inputs: readonly ClassValue[]): string {
  let value = "";
  const length = snapshotArrayLength(inputs);
  if (length === null) {
    throw new MergerProtocolError("INVALID_ARRAY_LENGTH", `class-value array ${ARRAY_LENGTH_EXPECTATION}`);
  }
  for (let index = 0; index < length; index++) {
    const input = snapshotOwnValue(inputs, index);
    if (input === MISSING_OWN_VALUE) continue;
    const part = resolveValue(input as ClassValue);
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
    const dictionary = input as ClassDict;
    let value = "";
    for (const key of Reflect.ownKeys(dictionary)) {
      if (typeof key !== "string") continue;
      const descriptor = Reflect.getOwnPropertyDescriptor(dictionary, key);
      if (descriptor === undefined || !descriptor.enumerable) continue;
      if (valueFromDescriptor(dictionary, descriptor)) value += (value && " ") + key;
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
      child = createConditionNode();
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
  if (tokens.length === 0) return "";
  if (tokens.length === 1) {
    const token = snapshotOwnValue(tokens, 0);
    return token === MISSING_OWN_VALUE ? "" : ((token as string | null | undefined) ?? "");
  }

  const conditions = createConditionNode();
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
    if (dropped[id] === 0) appendOwnArrayValue(output, tokens[id]);
  }
  return output.join(" ");
}

function normalizeAtoms(value: unknown, sort: boolean): readonly string[] | null {
  if (typeof value === "string") return value.length === 0 ? null : [value];
  if (!Array.isArray(value)) return null;
  const length = snapshotArrayLength(value);
  if (length === null || length === 0) return null;

  const atoms: string[] = [];
  let unique: Set<string> | null = null;
  for (let index = 0; index < length; index++) {
    const atom = snapshotOwnValue(value, index);
    if (atom === MISSING_OWN_VALUE) return null;
    if (typeof atom !== "string" || atom.length === 0) return null;
    if (unique === null ? atoms.includes(atom) : unique.has(atom)) continue;
    appendOwnArrayValue(atoms, atom);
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
  for (const key of Reflect.ownKeys(record)) {
    if (typeof key !== "string") continue;
    const descriptor = Reflect.getOwnPropertyDescriptor(record, key);
    if (descriptor === undefined || !descriptor.enumerable) continue;
    const value = valueFromDescriptor(record, descriptor);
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

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (!isObject(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
}

function validateConflictMeta(value: unknown, source: string, plugin?: string): ConflictMeta {
  if (!isObject(value)) {
    throw new MergerProtocolError("INVALID_CONFLICT_META", `"${source}" conflicts must be an object`, plugin);
  }
  const keywords = snapshotOptionalOwnValue(value, "keywords");
  if (!isRecord(keywords)) {
    throw new MergerProtocolError("INVALID_CONFLICT_META", `"${source}" keywords must be a record`, plugin);
  }
  const overlaps = snapshotOptionalOwnValue(value, "overlaps");
  if (!isRecord(overlaps)) {
    throw new MergerProtocolError("INVALID_CONFLICT_META", `"${source}" overlaps must be a record`, plugin);
  }
  return { keywords: keywords as Record<string, ConflictAtoms>, overlaps: overlaps as Record<string, ConflictAtoms> };
}

function validateHook<Hook>(name: string, field: string, value: unknown, hook: MergerProtocolError["hook"]): Hook | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "function") {
    throw new MergerProtocolError("INVALID_PLUGIN_HOOK", `plugin "${name}" ${field} must be a function`, name, hook);
  }
  return value as Hook;
}

function compilePlugins(input: readonly MergerPlugin[]): CompiledPlugins {
  const metadata: CompiledPlugin[] = [];
  const tokens: NamedHook<TokensHook>[] = [];
  const groups: NamedHook<GroupHook>[] = [];
  const finalizers: NamedHook<FinalizeHook>[] = [];
  const resolvers: CompiledResolver[] = [];
  const names = new Set<string>();

  const length = snapshotArrayLength(input);
  if (length === null) {
    throw new MergerProtocolError("INVALID_OPTIONS", `options.plugins must be an array with an integer length from 0 through 4294967294`);
  }
  for (let index = 0; index < length; index++) {
    const pluginValue = snapshotOwnValue(input, index);
    const plugin = (pluginValue === MISSING_OWN_VALUE ? undefined : pluginValue) as MergerPlugin | null | undefined;
    if (!isObject(plugin)) {
      throw new MergerProtocolError("INVALID_PLUGIN_NAME", `plugin at index ${index} must have a non-empty name`);
    }
    const name = snapshotOptionalOwnValue(plugin, "name");
    if (typeof name !== "string" || name.length === 0) {
      throw new MergerProtocolError("INVALID_PLUGIN_NAME", `plugin at index ${index} must have a non-empty name`);
    }
    if (names.has(name)) {
      throw new MergerProtocolError("DUPLICATE_PLUGIN_NAME", `duplicate plugin name "${name}"`, name);
    }
    names.add(name);
    const conflictInput = snapshotOptionalOwnValue(plugin, "conflicts");
    const tokensHook = validateHook<TokensHook>(name, "tokens", snapshotOptionalOwnValue(plugin, "tokens"), "tokens");
    const groupHook = validateHook<GroupHook>(name, "group", snapshotOptionalOwnValue(plugin, "group"), "group");
    const finalizeHook = validateHook<FinalizeHook>(name, "finalize", snapshotOptionalOwnValue(plugin, "finalize"), "finalize");
    const familyHook = validateHook<ResolveFamilyHook>(name, "resolveFamily", snapshotOptionalOwnValue(plugin, "resolveFamily"), "resolveFamily");
    const resolveHook = validateHook<ResolveHook>(name, "resolve", snapshotOptionalOwnValue(plugin, "resolve"), "resolve");
    if (familyHook !== undefined && resolveHook === undefined) {
      throw new MergerProtocolError("INVALID_PLUGIN_HOOK", `plugin "${name}" resolveFamily requires resolve`, name, "resolveFamily");
    }
    const conflicts = conflictInput === undefined ? undefined : validateConflictMeta(conflictInput, name, name);
    appendOwnArrayValue(metadata, { name, conflicts });
    if (tokensHook !== undefined) appendOwnArrayValue(tokens, { name, hook: tokensHook });
    if (groupHook !== undefined) appendOwnArrayValue(groups, { name, hook: groupHook });
    if (finalizeHook !== undefined) appendOwnArrayValue(finalizers, { name, hook: finalizeHook });
    if (resolveHook !== undefined) appendOwnArrayValue(resolvers, { name, hook: resolveHook, family: familyHook });
  }

  return { metadata, tokens, groups, finalizers, resolvers, allResolversScoped: resolvers.every((resolver) => resolver.family !== undefined) };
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
    const length = snapshotArrayLength(output);
    if (length === null) {
      throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", expectation, plugin.name, "tokens");
    }
    for (let index = 0; index < length; index++) {
      const raw = snapshotOwnValue(output, index);
      if (raw === MISSING_OWN_VALUE) {
        throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", expectation, plugin.name, "tokens");
      }
      if (typeof raw !== "string" || raw.length === 0) throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", expectation, plugin.name, "tokens");
      const parts = splitClassTokens(raw);
      if (parts.length !== 1 || parts[0] !== raw) throw new MergerProtocolError("INVALID_TOKEN_TRANSFORM_RESULT", expectation, plugin.name, "tokens");
      appendOwnArrayValue(next, raw);
    }
    current = next;
  }

  return current;
}

function classifyResolverFamilies(view: MergerTokenView, resolvers: readonly CompiledResolver[]): readonly (string | null)[] | null {
  let families: (string | null)[] | null = null;
  for (let index = 0; index < resolvers.length; index++) {
    const resolver = resolvers[index];
    if (resolver.family === undefined) continue;
    const hook = resolver.family;
    const family: unknown = hook(view);
    if (family !== null && (typeof family !== "string" || family.length === 0)) {
      throw new MergerProtocolError("INVALID_RESOLVE_FAMILY_RESULT", `plugin "${resolver.name}" resolveFamily() must return null or a non-empty string`, resolver.name, "resolveFamily");
    }
    if (family !== null) (families ??= Array.from({ length: resolvers.length }, () => null))[index] = family as string;
  }
  return families;
}

function classifyOccurrence(raw: string, id: number, hooks: readonly NamedHook<GroupHook>[], resolvers: readonly CompiledResolver[], conflicts: ComposedConflicts, viewToken: (raw: string) => MergerTokenView): RankedOccurrence {
  const view = viewToken(raw);

  for (const plugin of hooks) {
    const hook = plugin.hook;
    const result: unknown = hook(view);
    if (result === null) continue;
    if (result === MERGE_OPAQUE) {
      return { id, view, atoms: [], atomSet: null, dynamic: true, opaque: true, resolverFamilies: null };
    }
    const atoms = normalizeAtoms(result, false);
    if (atoms === null) {
      throw new MergerProtocolError("INVALID_GROUP_RESULT", `plugin "${plugin.name}" group() must return null, MERGE_OPAQUE, or at least one non-empty atom`, plugin.name, "group");
    }
    return { id, view, atoms, atomSet: atoms.length > ATOM_SET_THRESHOLD ? new Set(atoms) : null, dynamic: true, opaque: false, resolverFamilies: classifyResolverFamilies(view, resolvers) };
  }

  const entry = view.keyword ? conflicts.keywords.get(view.prefix) : conflicts.overlaps.get(view.prefix);
  if (entry !== undefined) {
    return { id, view, atoms: entry.atoms, atomSet: entry.atomSet, opaque: false, resolverFamilies: classifyResolverFamilies(view, resolvers) };
  }
  return {
    id,
    view,
    atoms: [view.keyword ? `@teacss/classes:keyword:${view.prefix}` : `@teacss/classes:declaration:${view.prefix}`],
    atomSet: null,
    opaque: false,
    resolverFamilies: classifyResolverFamilies(view, resolvers),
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
  const label = typeof value === "bigint" ? `${value}n` : typeof value === "number" || typeof value === "boolean" || value == null ? String(value) : typeof value;
  return new MergerProtocolError("INVALID_FINALIZER_RESULT", `plugin "${plugin}" finalize() returned invalid occurrence id ${label}`, plugin, "finalize");
}

function collectActiveOccurrences(occurrences: readonly RankedOccurrence[], dropped: Uint8Array): readonly MergerTokenOccurrence[] {
  const active: MergerTokenOccurrence[] = [];
  for (const occurrence of occurrences) {
    if (!occurrence.opaque && dropped[occurrence.id] === 0) appendOwnArrayValue(active, occurrence);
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
    const length = snapshotArrayLength(result);
    if (length === null) {
      throw new MergerProtocolError("INVALID_FINALIZER_RESULT", `plugin "${plugin.name}" finalize() result ${ARRAY_LENGTH_EXPECTATION}`, plugin.name, "finalize");
    }
    if (length === 0) continue;
    const returned = new Set<number>();
    for (let index = 0; index < length; index++) {
      const ownValue = snapshotOwnValue(result, index);
      if (ownValue === MISSING_OWN_VALUE) throw invalidFinalizerId(plugin.name, undefined);
      const value = ownValue;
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

function footprintCovers(left: RankedOccurrence, right: RankedOccurrence): boolean {
  if (sameStaticPrefix(left, right)) return true;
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

function resolveLinearWinners(occurrences: readonly RankedOccurrence[], dropped: Uint8Array, staticPrefix: boolean): void {
  const conditions = createConditionNode();
  for (const occurrence of occurrences) {
    if (occurrence.opaque || dropped[occurrence.id] !== 0) continue;

    // Static-prefix mode partitions by (conditions, keywordness, prefix); the
    // keyword/declaration winner maps encode keywordness without a concat key.
    const winners = staticPrefix ? directWinnerMap(conditions, occurrence.view.conditions, occurrence.view.keyword) : singletonWinnerMap(conditions, occurrence.view.conditions);
    const key = staticPrefix ? occurrence.view.prefix : occurrence.atoms[0];
    const previousId = winners.get(key);
    if (previousId === undefined) {
      winners.set(key, occurrence.id);
      continue;
    }

    const previous = occurrences[previousId];
    if (previous.view.important && !occurrence.view.important) {
      dropped[occurrence.id] = 1;
    } else {
      dropped[previousId] = 1;
      winners.set(key, occurrence.id);
    }
  }
}

function defaultVerdict(earlier: RankedOccurrence, later: RankedOccurrence, laterCoversEarlier: boolean, earlierCoversLater: boolean, overlap: OverlapMode): ResolveVerdict {
  if (earlier.view.important !== later.view.important) {
    if (later.view.important) return laterCoversEarlier ? "earlier" : "none";
    return earlierCoversLater ? "later" : "none";
  }
  return laterCoversEarlier || overlap === "symmetric" ? "earlier" : "none";
}

function resolvePair(earlier: RankedOccurrence, later: RankedOccurrence, overlap: OverlapMode, hooks: readonly CompiledResolver[]): ResolveVerdict {
  const laterCoversEarlier = footprintCovers(later, earlier);
  const earlierCoversLater = footprintCovers(earlier, later);
  const defaultDrop = defaultVerdict(earlier, later, laterCoversEarlier, earlierCoversLater, overlap);

  for (let index = 0; index < hooks.length; index++) {
    const plugin = hooks[index];
    if (plugin.family !== undefined) {
      const earlierFamily = earlier.resolverFamilies?.[index] ?? null;
      const laterFamily = later.resolverFamilies?.[index] ?? null;
      if (earlierFamily === null || earlierFamily !== laterFamily) continue;
    }
    const hook = plugin.hook;
    const verdict: unknown = hook(earlier.view, later.view, { covers: laterCoversEarlier, earlierCoversLater, defaultDrop });
    if (verdict === null) continue;
    if (verdict === "earlier" || verdict === "later" || verdict === "none") return verdict;
    throw new MergerProtocolError("INVALID_RESOLVE_RESULT", `plugin "${plugin.name}" resolve() must return null, "earlier", "later", or "none"`, plugin.name, "resolve");
  }

  return defaultDrop;
}

function resolveAndDrop(earlier: RankedOccurrence, later: RankedOccurrence, overlap: OverlapMode, hooks: readonly CompiledResolver[], dropped: Uint8Array): void {
  const verdict = resolvePair(earlier, later, overlap, hooks);
  if (verdict === "earlier") {
    dropped[earlier.id] = 1;
  } else if (verdict === "later") {
    dropped[later.id] = 1;
  }
}

function resolveQuadraticLaterPairs(earlierIndex: number, survivors: readonly RankedOccurrence[], overlap: OverlapMode, hooks: readonly CompiledResolver[], dropped: Uint8Array): void {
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
  const root = createConditionNode();
  const postingMaps: Map<string, number[]>[] = [];
  const positions: number[][] = [];
  const postingPairBudget = (survivors.length * (survivors.length - 1)) / 2;
  let postingPairVisits = 0;

  for (let occurrenceIndex = 0; occurrenceIndex < survivors.length; occurrenceIndex++) {
    const occurrence = survivors[occurrenceIndex];
    const postingMap = conditionPostings(root, occurrence.view.conditions);
    const occurrencePositions: number[] = [];
    appendOwnArrayValue(postingMaps, postingMap);
    appendOwnArrayValue(positions, occurrencePositions);

    for (const atom of occurrence.atoms) {
      let posting = postingMap.get(atom);
      if (posting === undefined) {
        posting = [];
        postingMap.set(atom, posting);
      }
      postingPairVisits += posting.length;
      if (postingPairVisits > postingPairBudget) return null;
      appendOwnArrayValue(occurrencePositions, posting.length);
      appendOwnArrayValue(posting, occurrenceIndex);
    }
  }

  return { postingMaps, positions, postingPairVisits };
}

function resolveQuadraticPairs(survivors: readonly RankedOccurrence[], overlap: OverlapMode, hooks: readonly CompiledResolver[], dropped: Uint8Array): void {
  for (let earlierIndex = 0; earlierIndex < survivors.length; earlierIndex++) {
    resolveQuadraticLaterPairs(earlierIndex, survivors, overlap, hooks, dropped);
  }
}

function resolvePairs(occurrences: readonly RankedOccurrence[], overlap: OverlapMode, hooks: readonly CompiledResolver[], dropped: Uint8Array, filterSurvivors: boolean, linearMode: "singleton" | "static-prefix" | null): void {
  if (linearMode !== null) {
    resolveLinearWinners(occurrences, dropped, linearMode === "static-prefix");
    return;
  }

  let survivors = occurrences;
  if (filterSurvivors) {
    const active: RankedOccurrence[] = [];
    for (const occurrence of occurrences) {
      if (!occurrence.opaque && dropped[occurrence.id] === 0) appendOwnArrayValue(active, occurrence);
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
        appendOwnArrayValue(candidates, laterIndex);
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
  if (rawTokens.length < 2 && plugins.groups.length === 0 && plugins.finalizers.length === 0 && plugins.resolvers.length === 0) {
    if (rawTokens.length === 0) return "";
    const token = snapshotOwnValue(rawTokens, 0);
    return token === MISSING_OWN_VALUE ? "" : ((token as string | null | undefined) ?? "");
  }

  const occurrences: RankedOccurrence[] = [];
  let hasOpaque = false;
  // Scoped resolvers declare exactly which occurrences they can observe. This
  // permits a linear winner pass only when every family is null for this run.
  const trackLinear = rawTokens.length >= PAIR_INDEX_THRESHOLD && plugins.allResolversScoped;
  let allSingletons = trackLinear;
  let allSameStaticPrefix = trackLinear;
  let firstStaticPrefix: string | undefined;
  let firstStaticKeyword: boolean | undefined;
  let nonOpaqueCount = 0;
  for (let id = 0; id < rawTokens.length; id++) {
    const occurrence = classifyOccurrence(rawTokens[id], id, plugins.groups, plugins.resolvers, conflicts, viewToken);
    if (occurrence.opaque) {
      hasOpaque = true;
    } else {
      nonOpaqueCount++;
      if (occurrence.atoms.length !== 1) allSingletons = false;
      if (occurrence.dynamic === true) {
        allSameStaticPrefix = false;
      } else if (firstStaticPrefix === undefined) {
        firstStaticPrefix = occurrence.view.prefix;
        firstStaticKeyword = occurrence.view.keyword;
      } else if (occurrence.view.prefix !== firstStaticPrefix || occurrence.view.keyword !== firstStaticKeyword) {
        allSameStaticPrefix = false;
      }
      if (occurrence.resolverFamilies !== null) {
        for (const family of occurrence.resolverFamilies) {
          if (family === null) continue;
          allSingletons = false;
          allSameStaticPrefix = false;
          break;
        }
      }
    }
    appendOwnArrayValue(occurrences, occurrence);
  }

  const dropped = new Uint8Array(occurrences.length);
  if (hasOpaque) exactDedupeOpaque(occurrences, dropped);
  const hasFinalizerDrops = runFinalizers(occurrences, plugins.finalizers, dropped, hasOpaque);
  const linearMode = nonOpaqueCount < PAIR_INDEX_THRESHOLD ? null : allSingletons ? "singleton" : allSameStaticPrefix ? "static-prefix" : null;
  resolvePairs(occurrences, overlap, plugins.resolvers, dropped, hasOpaque || hasFinalizerDrops, linearMode);

  const output: string[] = [];
  for (const occurrence of occurrences) {
    if (dropped[occurrence.id] === 0) appendOwnArrayValue(output, occurrence.view.raw);
  }
  return output.join(" ");
}

function templateLiteralAt(strings: TemplateStringsArray, rawStrings: unknown, index: number): string {
  const cooked = snapshotOwnValue(strings, index);
  if (cooked === MISSING_OWN_VALUE) return "";
  if (typeof cooked === "string") return cooked;
  if (Array.isArray(rawStrings)) {
    const raw = snapshotOwnValue(rawStrings, index);
    if (typeof raw === "string") return raw;
  }
  return "";
}

function resolveTemplateExpression(input: unknown): string {
  if (typeof input === "number" || typeof input === "bigint") return String(input);
  return resolveValue(input as ClassValue);
}

function buildTemplateInput(strings: TemplateStringsArray, rawStrings: unknown, args: readonly unknown[]): string {
  let input = "";
  const length = snapshotArrayLength(strings);
  if (length === null) {
    throw new MergerProtocolError("INVALID_ARRAY_LENGTH", `tagged-template strings ${ARRAY_LENGTH_EXPECTATION}`);
  }
  for (let index = 0; index < length; index++) {
    input += templateLiteralAt(strings, rawStrings, index);
    if (index + 1 < length && index + 1 < args.length) {
      const expression = resolveTemplateExpression(args[index + 1]);
      input += expression;
    }
  }
  return input;
}

/** Build a merger bound to static footprints, overlap mode, plugins, and cache. */
export function createMerger<const Options extends MergerOptionsCarrier = {}>(options?: MergerOptionsCarrier & Options & (InvalidMergerOptions<Options> extends never ? unknown : never)): Merger;
export function createMerger(options?: MergerOptions): Merger;
export function createMerger(options: MergerOptionsCarrier = {}): Merger {
  if (!isRecord(options)) {
    throw new MergerProtocolError("INVALID_OPTIONS", "options must be an object");
  }
  const conflictInput = snapshotOptionalOwnValue(options, "conflicts");
  const overlapInput = snapshotOptionalOwnValue(options, "overlap");
  const optionPlugins = snapshotOptionalOwnValue(options, "plugins");
  const cacheOptions = snapshotOptionalOwnValue(options, "cache");
  if (overlapInput !== undefined && overlapInput !== "precise" && overlapInput !== "symmetric") {
    throw new MergerProtocolError("INVALID_OPTIONS", 'options.overlap must be "precise" or "symmetric"');
  }
  if (optionPlugins !== undefined && !Array.isArray(optionPlugins)) {
    throw new MergerProtocolError("INVALID_OPTIONS", "options.plugins must be an array");
  }
  const pluginInput = optionPlugins === undefined ? [] : optionPlugins;
  const plugins = compilePlugins(pluginInput);
  const optionConflicts = conflictInput === undefined ? undefined : validateConflictMeta(conflictInput, "<options.conflicts>");
  const conflicts = composeConflicts(optionConflicts, plugins.metadata);
  const hooksObserveViews = plugins.tokens.length !== 0 || plugins.groups.length !== 0 || plugins.finalizers.length !== 0 || plugins.resolvers.length !== 0;
  const directOnly = !hooksObserveViews && conflicts.keywords.size === 0 && conflicts.overlaps.size === 0;
  const overlap = overlapInput ?? "precise";
  let max = 1500;
  if (cacheOptions === false) {
    max = 0;
  } else if (cacheOptions !== undefined) {
    if (!isRecord(cacheOptions)) {
      throw new MergerProtocolError("INVALID_CACHE_OPTIONS", "options.cache must be false or an object");
    }
    const configuredMax = snapshotOptionalOwnValue(cacheOptions, "max");
    if (configuredMax !== undefined) {
      if (typeof configuredMax !== "number" || !Number.isFinite(configuredMax) || !Number.isInteger(configuredMax) || configuredMax < 0) {
        throw new MergerProtocolError("INVALID_CACHE_OPTIONS", "options.cache.max must be a finite non-negative integer");
      }
      max = configuredMax;
    }
  }
  const cache = max > 0 ? new Map<string, string>() : null;

  function run(input: string): string {
    if (cache !== null) {
      const cached = cache.get(input);
      if (cached !== undefined) {
        cache.delete(input);
        cache.set(input, cached);
        return cached;
      }
    }

    const expanded = expandClassGroups(input).trim();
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
    const rawStrings = Array.isArray(first) ? snapshotOwnValue(first, "raw") : MISSING_OWN_VALUE;
    if (Array.isArray(rawStrings)) {
      const input = buildTemplateInput(first as unknown as TemplateStringsArray, rawStrings, args);
      return run(input);
    }
    return run(toClassString(args as ClassValue[]));
  }

  return merger as Merger;
}
