import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { equalRows, finalizerFlags, importantRows, prefixes, rows } from "../../../packages-engine/classes/src/generated/merge-policy";
import { compiledPairVerdict, compileMergePolicy, runtimeMergePolicy } from "../../../scripts/lib/merge-policy";
import { historicalAlignmentPrefix, migrateMergePrefix } from "../../../scripts/lib/v061-merge-migration.mjs";
import { type PairVerdict, standardMergeDescriptors, standardPairVerdict } from "../src/merge-policy";
import baseline from "./fixtures/merge-policy-baseline.json";
import fixture from "./fixtures/merge-policy-v061.json";

const fullPolicy = compileMergePolicy();
const policy = runtimeMergePolicy(fullPolicy);
const hash = (value: string | Uint8Array) => createHash("sha256").update(value).digest("hex");

// Both fixtures predate the correction that animation leaves composition intact.
// Project only that reviewed difference back to history, preserving every hash.
function historicalAnimationAtoms(prefix: string, atoms: readonly string[]): readonly string[] {
  if (prefix !== "animation") return atoms;
  expect(atoms).not.toContain("animation-composition");
  const position = atoms.indexOf("animation-play-state");
  expect(position).toBeGreaterThanOrEqual(0);
  return [...atoms.slice(0, position + 1), "animation-composition", ...atoms.slice(position + 1)];
}

function historicalAnimationVerdict(earlier: string, later: string, importantA: boolean, importantB: boolean, current: PairVerdict): PairVerdict {
  if (earlier === "animation-composition" && later === "animation") {
    expect(current).toBe("none");
    return importantA && !importantB ? "none" : "earlier";
  }
  if (earlier === "animation" && later === "animation-composition") {
    expect(current).toBe("none");
    return importantA && !importantB ? "later" : "none";
  }
  return current;
}

function assertPair(earlier: string, later: string, expected: "none" | "earlier" | "later"): void {
  const a = policy.prefixes.indexOf(earlier.replace(/!$/, ""));
  const b = policy.prefixes.indexOf(later.replace(/!$/, ""));
  expect(a).toBeGreaterThanOrEqual(0);
  expect(b).toBeGreaterThanOrEqual(0);
  expect(compiledPairVerdict(policy, a, earlier.endsWith("!"), b, later.endsWith("!"))).toBe(expected);
}

describe("fixed merge policy", () => {
  test("the naming migration preserves the historical graph except the reviewed composition correction", () => {
    // Test-only migration mapping: the historical fixture and its hashes remain
    // immutable. No accepted old spelling enters the runtime policy.
    const byPrefix = new Map(fullPolicy.descriptors.map((entry) => [entry.prefix, entry]));
    const migrated = baseline.prefixes.map((prefix) => {
      const entry = byPrefix.get(migrateMergePrefix(prefix));
      expect(entry).toBeDefined();
      return entry!;
    });
    const historical = migrated.map(({ keyword, grouped, atoms, resolverKind }, index) => ({
      prefix: baseline.prefixes[index],
      keyword,
      grouped,
      atoms: historicalAnimationAtoms(migrated[index].prefix, atoms).map((atom) => atom.replace(/^@teacss\/preset-standard:space:(inline|block):/, (_, axis) => `@teacss/preset-standard:space:${axis === "inline" ? "a" : "c"}:`)),
      resolverKind,
    }));
    expect(historical).toHaveLength(baseline.descriptorCount);
    expect(hash(JSON.stringify(historical))).toBe(baseline.descriptorHash);
    const ids = migrated.map((entry) => fullPolicy.prefixes.indexOf(entry.prefix));
    const matrix = new Uint8Array(baseline.pairCases);
    let offset = 0;
    for (const a of ids) {
      for (const b of ids) {
        for (const importantA of [false, true]) {
          for (const importantB of [false, true]) {
            const current = compiledPairVerdict(fullPolicy, a, importantA, b, importantB);
            const verdict = historicalAnimationVerdict(fullPolicy.prefixes[a], fullPolicy.prefixes[b], importantA, importantB, current);
            matrix[offset++] = verdict === "earlier" ? 1 : verdict === "later" ? 2 : 0;
          }
        }
      }
    }
    expect(offset).toBe(baseline.pairCases);
    expect(hash(matrix)).toBe(baseline.pairMatrixHash);
  });

  test("all 0.6.1 descriptors and pair cases retain their pinned policy after the composition correction", () => {
    expect(fullPolicy.descriptors.length).toBe(fixture.descriptorCount);
    // Project 0.7.0 alignment shorthands back to their pinned names and order.
    const projected = fullPolicy.descriptors
      .map((entry) => ({ entry, historical: historicalAlignmentPrefix(entry.prefix) }))
      .sort((a, b) => (a.historical < b.historical ? -1 : a.historical > b.historical ? 1 : 0));
    const descriptors = projected.map(({ entry: { prefix, keyword, grouped, atoms, resolverKind }, historical }) => ({ prefix: historical, keyword, grouped, atoms: historicalAnimationAtoms(prefix, atoms), resolverKind }));
    expect(hash(JSON.stringify(descriptors))).toBe(fixture.descriptorHash);
    expect(descriptors.map((entry) => entry.prefix)).toEqual(fixture.prefixes);
    const runtimeIds = projected.map(({ entry }) => policy.prefixes.indexOf(entry.prefix));
    const matrix = new Uint8Array(fixture.pairCases);
    let offset = 0;
    for (let a = 0; a < descriptors.length; a++) {
      for (let b = 0; b < descriptors.length; b++) {
        for (const importantA of [false, true]) {
          for (const importantB of [false, true]) {
            const current = runtimeIds[a] < 0 || runtimeIds[b] < 0 ? (a !== b ? "none" : importantA && !importantB ? "later" : "earlier") : compiledPairVerdict(policy, runtimeIds[a], importantA, runtimeIds[b], importantB);
            const verdict = historicalAnimationVerdict(descriptors[a].prefix, descriptors[b].prefix, importantA, importantB, current);
            matrix[offset++] = verdict === "earlier" ? 1 : verdict === "later" ? 2 : 0;
          }
        }
      }
    }
    expect(offset).toBe(fixture.pairCases);
    expect(hash(matrix)).toBe(fixture.pairMatrixHash);
  });

  test("front coding and row compression decode the complete finite graph", () => {
    expect(prefixes).toEqual([...policy.prefixes]);
    expect(equalRows).toEqual([...policy.equalRows]);
    expect(importantRows).toEqual([...policy.importantRows]);
    expect(rows).toEqual(policy.rows.map((row) => [...row]));
    expect([...finalizerFlags]).toEqual([...policy.finalizerFlags]);
    expect(rows[0]).toEqual([]);
    expect(new Set(rows.map((row) => JSON.stringify(row))).size).toBe(rows.length);
    for (let id = 0; id < prefixes.length; id++) {
      expect(rows[equalRows[id]]).not.toContain(id);
      expect(rows[importantRows[id]]).not.toContain(id);
    }
  });

  test("elision removes only declarations with implicit self edges and no sequence role", () => {
    const ids = new Set(policy.prefixes);
    for (let id = 0; id < fullPolicy.prefixes.length; id++) {
      if (ids.has(fullPolicy.prefixes[id])) continue;
      expect(fullPolicy.equalRows[id]).toBe(0);
      expect(fullPolicy.importantRows[id]).toBe(0);
      expect(fullPolicy.finalizerFlags[id]).toBe(0);
      expect(fullPolicy.rows.some((row) => row.includes(id))).toBe(false);
    }
    expect(ids.has("icon")).toBe(false);
  });

  test("generated decoding creates own array slots during module initialization", () => {
    const moduleUrl = new URL("../../../packages-engine/classes/src/generated/merge-policy.ts", import.meta.url).href;
    const script = `const old = Object.getOwnPropertyDescriptor(Array.prototype, "1");
let count = 0;
try {
  Object.defineProperty(Array.prototype, "1", { configurable: true, get() { return "inherited"; } });
  count = (await import(${JSON.stringify(moduleUrl)})).prefixes.length;
} finally {
  if (old) Object.defineProperty(Array.prototype, "1", old);
  else Reflect.deleteProperty(Array.prototype, "1");
}
if (count !== ${prefixes.length}) throw new Error("Incomplete descriptor initialization");`;
    const result = Bun.spawnSync([process.execPath, "--eval", script]);
    expect(result.exitCode).toBe(0);
    expect(result.stderr.toString()).toBe("");
  });

  test("compilation keeps directional overlap and every fixed resolver exception", () => {
    assertPair("p-x", "p", "earlier");
    assertPair("p", "p-x", "none");
    assertPair("p", "p-x!", "none");
    assertPair("transform!", "rotate-x", "later");
    assertPair("transform", "rotate-x!", "none");
    assertPair("translate-x!", "translate", "later");
    assertPair("border-spacing-x!", "border-spacing", "later");
    assertPair("g-1", "g-1-color", "earlier");
    assertPair("g-1!", "g-1-color", "none");
    assertPair("border-image", "border", "earlier");
    assertPair("border!", "border-image", "later");
    assertPair("border-image!", "border-g", "none");
    assertPair("filter", "blur!", "none");
    assertPair("mask-g-linear", "mask-g-radial", "none");
  });

  test("enumeration accepts only the baseline gradient and mask spellings", () => {
    const declarations = new Set(standardMergeDescriptors().map((entry) => entry.prefix));
    for (const prefix of ["g-1-angle", "bg-g-9-position", "mask-g-linear-1-position", "mask-g-conic-9-angle", "mask-x-1-color", "mask-b-9-position"]) expect(declarations.has(prefix)).toBe(true);
    for (const prefix of ["g-0", "g-10", "mask-g-linear-1-angle", "mask-g-conic-9-position", "mask-g-radial-from", "mask-x-2-color", "mask-b-9-angle"]) expect(declarations.has(prefix)).toBe(false);
    expect(declarations.has("icon")).toBe(false);
    expect(policy.descriptors.every((entry) => !entry.keyword)).toBe(true);
  });

  test("only the four declared sequence families receive fixed flags", () => {
    const flag = (prefix: string) => finalizerFlags[prefixes.indexOf(prefix)];
    expect(flag("filter")).toBe(3);
    expect(flag("blur")).toBe(2);
    expect(flag("backdrop-filter")).toBe(5);
    expect(flag("backdrop-blur")).toBe(4);
    expect(flag("scrollbar-color")).toBe(7);
    expect(flag("scrollbar-thumb")).toBe(6);
    expect(flag("box-shadow")).toBe(9);
    expect(flag("shadow-outline-width")).toBe(8);
    expect(flag("transform")).toBe(0);
    expect([...finalizerFlags].filter(Boolean)).toHaveLength(29);
  });

  test("manifest hashes the complete emitted data", () => {
    const manifest = JSON.parse(readFileSync(new URL("../../../packages-engine/classes/src/generated/merge-policy.manifest.json", import.meta.url), "utf8"));
    const data = readFileSync(new URL("../../../packages-engine/classes/src/generated/merge-policy.ts", import.meta.url));
    expect(manifest.dataHash).toBe(hash(data));
    expect(manifest.dataBytes).toBe(data.byteLength);
    expect(manifest.descriptors).toBe(fullPolicy.prefixes.length);
    expect(manifest.runtimeDescriptors).toBe(prefixes.length);
    expect(manifest.elidedDescriptors).toBe(fullPolicy.prefixes.length - prefixes.length);
    expect(manifest.equalEdges).toBe(fullPolicy.equalEdges);
    expect(manifest.runtimeEqualEdges).toBe(policy.equalEdges);
    expect(manifest.importantEdges).toBe(fullPolicy.importantEdges);
    expect(manifest.runtimeImportantEdges).toBe(policy.importantEdges);
    expect(manifest.baseline).toBe(fixture.baseline);
  });

  test("keyword and grouped origins remain explicit in the authoring oracle", () => {
    const descriptor = policy.descriptors[policy.prefixes.indexOf("p")];
    expect(standardPairVerdict(descriptor, false, descriptor, true)).toBe("earlier");
    expect(policy.descriptors[policy.prefixes.indexOf("translate")].grouped).toBe(true);
    expect(descriptor.grouped).toBe(false);
  });
});
