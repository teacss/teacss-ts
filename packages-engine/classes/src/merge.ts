/** Fixed declaration policy and Official numbered typography grouping. */
import { expandClassGroups, parseClassToken, splitClassTokens } from "@teacss/core";
import { StringCache, TupleCache } from "./cache";
import { equalRows, finalizerFlags, importantRows, prefixes, rows } from "./generated/merge-policy";
import { appendOwnArrayValue, type ClassValue, type Merger, normalizeInput, toClassString } from "./input";

export type { ClassDict, ClassValue, Merger } from "./input";

const ids = new Map(prefixes.map((prefix, id) => [prefix, id]));
const dimensionFamilies = [
  ["dimensions", "w", "h"],
  ["min-dimensions", "min-w", "min-h"],
  ["max-dimensions", "max-w", "max-h"],
  ["size", "inline-size", "block-size"],
  ["min-size", "min-inline-size", "min-block-size"],
  ["max-size", "max-inline-size", "max-block-size"],
] as const;
const dimensionEffects = new Map<number, readonly number[]>();
const dimensionCombinations = new Map<number, number>();
for (let group = 0; group < dimensionFamilies.length; group++) {
  const [combined, first, second] = dimensionFamilies[group];
  const combinedId = ids.get(combined);
  const firstId = ids.get(first);
  const secondId = ids.get(second);
  if (combinedId === undefined || firstId === undefined || secondId === undefined) continue;
  dimensionEffects.set(combinedId, [group * 2, group * 2 + 1]);
  dimensionEffects.set(firstId, [group * 2]);
  dimensionEffects.set(secondId, [group * 2 + 1]);
  dimensionCombinations.set(combinedId, group);
}
const unsafeFragment = /[{}[\]()\\'"\x60]|\/\*/;
const namedLanguage = /^!?lang-[a-zA-Z]+(?:-[a-zA-Z0-9]+)*$/;
const numberedTypography = /^(?:label|prose|heading)-[1-9]x(?:-mono)?$/;
const stateCount = prefixes.length * 2;
const MAX_SCRATCH = 4096; // Power of two, matching shared scratch growth.

interface Token {
  readonly raw: string;
  readonly id: number;
  readonly important: number;
  readonly condition: string;
  readonly identity: string;
  readonly family: number;
}

export interface PreparedFragment {
  readonly raw: string;
  readonly tokens?: readonly Token[];
}

/** Source-only controls for equivalence tests and performance ablation. */
export interface RuntimeOptions {
  readonly tupleCache?: boolean;
  readonly resultCache?: boolean;
  readonly descriptorCache?: boolean;
  readonly epochLimit?: number;
}

function tokenWeight(key: string, token: Token): number {
  return 2 * (key.length + token.raw.length + token.condition.length + token.identity.length);
}

function conditionKey(conditions: readonly string[]): string {
  if (!conditions.length) return "";
  if (conditions.length === 1) return "\0" + conditionIdentity(conditions[0]);
  let key = "\x01";
  for (let index = 0; index < conditions.length; index++) {
    const condition = conditionIdentity(conditions[index]);
    key += condition.length + ":" + condition;
  }
  return key;
}

function conditionIdentity(condition: string): string {
  // Only named language tags are case-insensitive; preserve selector text and order.
  return namedLanguage.test(condition) ? condition.toLowerCase() : condition;
}

function classify(raw: string): Token {
  const { keyword, property, body, important, conditions } = parseClassToken(raw);
  const prefix = property ?? body;
  const id = keyword ? -1 : (ids.get(prefix) ?? -1);
  return {
    raw,
    id,
    important: +important,
    condition: conditionKey(conditions),
    // This fixed keyword group replaces all three typography metrics. Other
    // shortcuts keep their own identity; their declarations are never expanded.
    identity: keyword ? (numberedTypography.test(prefix) ? "t" : "k" + prefix) : id < 0 ? "d" + prefix : "",
    family: id >= 0 ? finalizerFlags[id] : 0,
  };
}

interface Scratch {
  dropped: Uint8Array;
  blocked: Uint32Array;
  expanded: Uint32Array;
  epoch: number;
}

function createScratch(size = 0): Scratch {
  return { dropped: new Uint8Array(size), blocked: new Uint32Array(stateCount), expanded: new Uint32Array(stateCount), epoch: 0 };
}

export function createRuntime(options: RuntimeOptions = {}) {
  const tuples = options.tupleCache === false ? undefined : new TupleCache();
  const results = options.resultCache === false ? undefined : new StringCache<string>(1500, 1048576, (key, value) => 2 * (key.length + value.length));
  const descriptors = options.descriptorCache === false ? undefined : new StringCache<Token>(4096, 524288, tokenWeight);
  const scratch = createScratch();
  const epochLimit = options.epochLimit ?? 0xffffffff;
  let active = false;

  function read(raw: string, persistent: boolean): Token {
    const cached = persistent ? descriptors?.get(raw) : undefined;
    if (cached !== undefined) return cached;
    // A short slice must not pin its entire class-list parent in a persistent cache.
    // Splitting UTF-16 units and joining detaches storage without changing lone surrogates.
    const owned = persistent && descriptors ? raw.split("").join("") : raw;
    const token = classify(owned);
    if (persistent) descriptors?.set(owned, token);
    return token;
  }

  function nextEpoch(work: Scratch): number {
    if (work.epoch >= epochLimit) {
      work.blocked.fill(0);
      work.expanded.fill(0);
      work.epoch = 0;
    }
    return ++work.epoch;
  }

  function merge(tokens: readonly Token[]): string {
    const size = tokens.length;
    if (size === 0) return "";
    if (size === 1) return tokens[0].raw;
    const work = active || size > MAX_SCRATCH ? createScratch(size) : scratch;
    const previousActive = active;
    active = true;
    // Large and reentrant calls already have exact capacity; only shared
    // scratch grows here, with size bounded by the power-of-two MAX_SCRATCH.
    if (work.dropped.length < size) work.dropped = new Uint8Array(2 ** Math.ceil(Math.log2(size)));
    const dropped = work.dropped;
    dropped.fill(0, 0, size);
    try {
      let sameCondition = true;
      for (let index = 1; index < size; index++) {
        if (tokens[index].condition !== tokens[0].condition) {
          sameCondition = false;
          break;
        }
      }
      function bucket(indices?: readonly number[]): void {
        // Callers already exclude empty and single-token buckets.
        const length = indices?.length ?? size;
        // A two-item bucket needs only one compiled verdict and no sequence workspace.
        if (length === 2) {
          const first = indices ? indices[0] : 0;
          const second = indices ? indices[1] : 1;
          const a = tokens[first];
          const b = tokens[second];
          if (a.id >= 0 && b.id >= 0 && !(a.family || b.family)) {
            if (a.important === b.important) {
              if (a.id === b.id || rows[equalRows[b.id]].includes(a.id)) dropped[first] = 1;
            } else {
              const winner = a.important ? a : b;
              const loser = a.important ? b : a;
              if (winner.id === loser.id || rows[importantRows[winner.id]].includes(loser.id)) dropped[a.important ? second : first] = 1;
            }
            return;
          }
        }
        const components = new Uint8Array(5);
        const barriers = new Int32Array(5).fill(-1);
        // Finalizers observe the original sequence, before any pair deletion.
        for (let position = length - 1; position >= 0; position--) {
          const index = indices ? indices[position] : position;
          const token = tokens[index];
          if (!token.family || !token.important) continue;
          const family = token.family >> 1;
          if (!(token.family & 1)) components[family] = 1;
          else if (components[family] && barriers[family] < 0) barriers[family] = index;
        }
        let unknown: Map<string, number> | undefined;
        for (let position = 0; position < length; position++) {
          const index = indices ? indices[position] : position;
          const token = tokens[index];
          const family = token.family >> 1;
          if (family && (index <= barriers[family] || (token.family & 1 && !token.important && components[family]))) {
            dropped[index] = 2;
          } else if (token.id < 0) {
            const winners = (unknown ??= new Map());
            const previous = winners.get(token.identity);
            if (previous !== undefined) {
              if (tokens[previous].important && !token.important) {
                dropped[index] = 1;
                continue;
              }
              dropped[previous] = 1;
            }
            winners.set(token.identity, index);
          }
        }
        const { blocked, expanded } = work;
        // An earlier important token may delete a later ordinary token.
        let epoch = nextEpoch(work);
        for (let position = 0; position < length; position++) {
          const index = indices ? indices[position] : position;
          const token = tokens[index];
          if (token.id < 0 || dropped[index] === 2) continue;
          if (!token.important) {
            if (blocked[token.id] === epoch) dropped[index] = 1;
          } else if (expanded[token.id] !== epoch) {
            blocked[token.id] = epoch;
            const victims = rows[importantRows[token.id]];
            for (let edge = 0; edge < victims.length; edge++) blocked[victims[edge]] = epoch;
            expanded[token.id] = epoch;
          }
        }
        // Later equal-importance tokens and important tokens delete earlier items.
        epoch = nextEpoch(work);
        for (let position = length - 1; position >= 0; position--) {
          const index = indices ? indices[position] : position;
          const token = tokens[index];
          if (token.id < 0 || dropped[index] === 2) continue;
          const state = token.id * 2 + token.important;
          if (blocked[state] === epoch) dropped[index] = 1;
          if (expanded[state] === epoch) continue;
          blocked[state] = epoch;
          const equal = rows[equalRows[token.id]];
          for (let edge = 0; edge < equal.length; edge++) blocked[equal[edge] * 2 + token.important] = epoch;
          if (token.important) {
            blocked[state - 1] = epoch;
            const strong = rows[importantRows[token.id]];
            for (let edge = 0; edge < strong.length; edge++) blocked[strong[edge] * 2] = epoch;
          }
          // Pair-deleted tokens still contribute their full adjacency row.
          expanded[state] = epoch;
        }
        // A combined sizing token survives a single-axis override. Remove it
        // only when the two axes have independent winning declarations.
        let hasCombination = false;
        for (let position = 0; position < length; position++) {
          const index = indices ? indices[position] : position;
          if (dimensionCombinations.has(tokens[index].id)) {
            hasCombination = true;
            break;
          }
        }
        if (hasCombination) {
          const winners = new Int32Array(dimensionFamilies.length * 2).fill(-1);
          for (let position = 0; position < length; position++) {
            const index = indices ? indices[position] : position;
            const token = tokens[index];
            const effects = dimensionEffects.get(token.id);
            if (effects === undefined) continue;
            for (const effect of effects) {
              const previous = winners[effect];
              if (previous < 0 || token.important >= tokens[previous].important) winners[effect] = index;
            }
          }
          for (let position = 0; position < length; position++) {
            const index = indices ? indices[position] : position;
            const group = dimensionCombinations.get(tokens[index].id);
            if (group !== undefined && winners[group * 2] !== index && winners[group * 2 + 1] !== index) dropped[index] = 1;
          }
        }
      }
      if (sameCondition) bucket();
      else {
        const groups = new Map<string, number | number[]>();
        for (let index = 0; index < size; index++) {
          const key = tokens[index].condition;
          const group = groups.get(key);
          if (group === undefined) groups.set(key, index);
          else if (typeof group === "number") groups.set(key, [group, index]);
          else appendOwnArrayValue(group, index);
        }
        for (const group of groups.values()) {
          if (typeof group !== "number") bucket(group);
        }
      }
      let result = "";
      for (let index = 0; index < size; index++) {
        if (dropped[index] === 0) result += (result ? " " : "") + tokens[index].raw;
      }
      return result;
    } finally {
      active = previousActive;
    }
  }

  function parse(input: string): readonly Token[] {
    const raws = splitClassTokens(expandClassGroups(input).trim());
    const tokens: Token[] = [];
    // Bypass persistent substring caching when the parent input can exceed the budget.
    const persistent = input.length * 2 <= 524288;
    for (let index = 0; index < raws.length; index++) appendOwnArrayValue(tokens, read(raws[index], persistent));
    return tokens;
  }

  function run(input: string): string {
    const cached = results?.get(input);
    if (cached !== undefined) return cached;
    const result = merge(parse(input));
    results?.set(input, result);
    return result;
  }

  const cn: Merger = (...args: ClassValue[]): string => {
    if (!args.length) return "";
    let strings = args.length <= 4;
    if (strings) {
      for (let index = 0; index < args.length; index++) {
        if (typeof args[index] !== "string") {
          strings = false;
          break;
        }
      }
    }
    if (!strings) return run(normalizeInput(args));
    const values = args as string[];
    const cached = tuples?.get(values);
    if (cached !== undefined) return cached;
    let input = "";
    for (let index = 0; index < values.length; index++) {
      if (values[index]) input += (input ? " " : "") + values[index];
    }
    const result = run(input);
    tuples?.set(values, result);
    return result;
  };

  function prepareFragment(raw: string): PreparedFragment {
    return { raw, tokens: unsafeFragment.test(raw) ? undefined : parse(raw) };
  }

  function mergePrepared(fragments: readonly PreparedFragment[], caller: ClassValue): string {
    if (fragments.length === 0 && Array.isArray(caller)) return cn(caller);
    const tail = caller === undefined ? "" : toClassString([caller]);
    let input = "";
    let safe = !unsafeFragment.test(tail);
    for (let index = 0; index < fragments.length; index++) {
      const fragment = fragments[index];
      if (fragment.raw) input += (input ? " " : "") + fragment.raw;
      safe &&= fragment.tokens !== undefined;
    }
    if (tail) input += (input ? " " : "") + tail;
    if (!safe) return run(input);
    const cached = results?.get(input);
    if (cached !== undefined) return cached;
    const tokens: Token[] = [];
    for (let index = 0; index < fragments.length; index++) {
      const prepared = fragments[index].tokens!;
      for (let item = 0; item < prepared.length; item++) appendOwnArrayValue(tokens, prepared[item]);
    }
    if (tail) {
      const parsed = parse(tail);
      for (let index = 0; index < parsed.length; index++) appendOwnArrayValue(tokens, parsed[index]);
    }
    const result = merge(tokens);
    results?.set(input, result);
    return result;
  }

  return {
    cn,
    prepareFragment,
    mergePrepared,
    inspect: () => ({
      tuples: { size: tuples?.size ?? 0, bytes: tuples?.bytes ?? 0, nodes: tuples?.nodes ?? 0 },
      results: { size: results?.values.size ?? 0, bytes: results?.bytes ?? 0 },
      descriptors: { size: descriptors?.values.size ?? 0, bytes: descriptors?.bytes ?? 0 },
      scratch: { bytes: scratch.dropped.byteLength + scratch.blocked.byteLength + scratch.expanded.byteLength },
    }),
  };
}

export const { cn, prepareFragment, mergePrepared } = /* @__PURE__ */ createRuntime();
