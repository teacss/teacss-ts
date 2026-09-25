import { type MergeDescriptor, type PairVerdict, standardMergeDescriptors, standardPairVerdict } from "../../packages-presets/preset-standard/src/merge-policy";

export interface CompiledMergePolicy {
  readonly descriptors: readonly MergeDescriptor[];
  readonly prefixes: readonly string[];
  readonly iconId: number;
  readonly rows: readonly (readonly number[])[];
  readonly equalRows: readonly number[];
  readonly importantRows: readonly number[];
  readonly finalizerFlags: readonly number[];
  readonly equalEdges: number;
  readonly importantEdges: number;
}

/** Finite compilation verifies every importance case before using E/I compression. */
export function compileMergePolicy(): CompiledMergePolicy {
  const descriptors = [...standardMergeDescriptors(), { prefix: "icon", keyword: false, grouped: false, atoms: ["@teacss/preset-icons:icon"], resolverKind: null, finalizerFlag: 0 }].sort((a, b) => (a.prefix < b.prefix ? -1 : a.prefix > b.prefix ? 1 : 0));
  const count = descriptors.length;
  const equal = Array.from({ length: count }, () => [] as number[]);
  const important = Array.from({ length: count }, () => [] as number[]);
  let equalEdges = 0;
  let importantEdges = 0;
  for (let source = 0; source < count; source++) {
    for (let target = 0; target < count; target++) {
      const s = descriptors[source];
      const t = descriptors[target];
      const normal = standardPairVerdict(t, false, s, false);
      const both = standardPairVerdict(t, true, s, true);
      const earlierImportant = standardPairVerdict(s, true, t, false);
      const laterImportant = standardPairVerdict(t, false, s, true);
      const context = `${s.prefix} → ${t.prefix}`;
      if (normal !== both || normal === "later") throw new Error(`Equal-importance symmetry failed: ${context}`);
      if (earlierImportant === "earlier" || laterImportant === "later" || (earlierImportant === "later") !== (laterImportant === "earlier")) throw new Error(`Important dominance failed: ${context}`);
      if (source === target && (normal !== "earlier" || earlierImportant !== "later")) throw new Error(`Implicit identity edge failed: ${context}`);
      if (normal === "earlier") {
        equalEdges++;
        if (source !== target) equal[source].push(target);
      }
      if (earlierImportant === "later") {
        importantEdges++;
        if (source !== target) important[source].push(target);
      }
    }
  }

  const { rows, equalRows, importantRows } = compressRows(equal, important);
  const policy = { descriptors, prefixes: descriptors.map((entry) => entry.prefix), iconId: descriptors.findIndex((entry) => entry.prefix === "icon"), rows, equalRows, importantRows, finalizerFlags: descriptors.map((entry) => entry.finalizerFlag), equalEdges, importantEdges };
  // Prove the compressed representation against the normative oracle, including
  // descriptors whose row happens to be shared with a different descriptor.
  for (let a = 0; a < count; a++) {
    for (let b = 0; b < count; b++) {
      for (const importantA of [false, true]) {
        for (const importantB of [false, true]) {
          const expected = standardPairVerdict(descriptors[a], importantA, descriptors[b], importantB);
          const actual = compiledPairVerdict(policy, a, importantA, b, importantB);
          if (expected !== actual) throw new Error(`Compressed pair mismatch: ${descriptors[a].prefix}${importantA ? "!" : ""} / ${descriptors[b].prefix}${importantB ? "!" : ""}: ${actual} !== ${expected}`);
        }
      }
    }
  }
  return policy;
}

function compressRows(equal: number[][], important: number[][]) {
  const rows: number[][] = [[]];
  const rowIds = new Map<string, number>([["", 0]]);
  const intern = (row: number[]) => {
    const key = row.join(",");
    let id = rowIds.get(key);
    if (id === undefined) {
      id = rows.length;
      rowIds.set(key, id);
      rows.push(row);
    }
    return id;
  };
  const equalRows = equal.map(intern);
  const importantRows = important.map(intern);
  return { rows, equalRows, importantRows };
}

/** Isolated declaration identities are exactly the generic same-prefix fallback. */
export function runtimeMergePolicy(full: CompiledMergePolicy): CompiledMergePolicy {
  const incoming = new Uint8Array(full.prefixes.length);
  for (const row of full.rows) for (const id of row) incoming[id] = 1;
  const kept: number[] = [];
  const indices = new Map<number, number>();
  for (let id = 0; id < full.prefixes.length; id++) {
    if (id !== full.iconId && !incoming[id] && full.equalRows[id] === 0 && full.importantRows[id] === 0 && full.finalizerFlags[id] === 0) continue;
    indices.set(id, kept.length);
    kept.push(id);
  }
  const remap = (which: readonly number[]) =>
    kept.map((source) =>
      full.rows[which[source]].map((target) => {
        const id = indices.get(target);
        if (id === undefined) throw new Error("Elided descriptor has an incoming edge");
        return id;
      }),
    );
  const { rows, equalRows, importantRows } = compressRows(remap(full.equalRows), remap(full.importantRows));
  return {
    descriptors: kept.map((id) => full.descriptors[id]),
    prefixes: kept.map((id) => full.prefixes[id]),
    iconId: indices.get(full.iconId)!,
    rows,
    equalRows,
    importantRows,
    finalizerFlags: kept.map((id) => full.finalizerFlags[id]),
    equalEdges: full.equalEdges - (full.prefixes.length - kept.length),
    importantEdges: full.importantEdges - (full.prefixes.length - kept.length),
  };
}

export function compiledPairVerdict(policy: CompiledMergePolicy, earlier: number, importantA: boolean, later: number, importantB: boolean): PairVerdict {
  const has = (rows: readonly number[], source: number, target: number) => source === target || policy.rows[rows[source]].includes(target);
  if (importantA !== importantB) return importantA ? (has(policy.importantRows, earlier, later) ? "later" : "none") : has(policy.importantRows, later, earlier) ? "earlier" : "none";
  return has(policy.equalRows, later, earlier) ? "earlier" : "none";
}
