import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { extractorSplit } from "../packages-engine/core/dist/index.js";
import { createAppCorpus } from "./app-corpus.mjs";

const require = createRequire(import.meta.url);
const { Scanner } = require("../crates/native-node");
const RUNS = 10;
const WARMUPS = 3;

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
}

function extractCandidates(content) {
  return extractorSplit.extract({ code: content }).filter(Boolean);
}

function initializeJavaScript(sources) {
  const bySource = new Map();
  for (const source of sources) bySource.set(source.id, new Set(extractCandidates(source.content)));
  const candidates = new Set();
  for (const sourceCandidates of bySource.values()) {
    for (const candidate of sourceCandidates) candidates.add(candidate);
  }
  return { bySource, candidates };
}

function initializeNative(sources) {
  const scanner = new Scanner();
  const delta = scanner.updateSources(sources);
  assert.deepEqual(delta.removed, []);
  return { candidates: new Set(delta.added), scanner };
}

function updateJavaScript(state, source) {
  state.bySource.set(source.id, new Set(extractCandidates(source.content)));
  const candidates = new Set();
  for (const sourceCandidates of state.bySource.values()) {
    for (const candidate of sourceCandidates) candidates.add(candidate);
  }
  state.candidates = candidates;
}

function updateNative(state, source) {
  const delta = state.scanner.updateSources([source]);
  for (const candidate of delta.removed) state.candidates.delete(candidate);
  for (const candidate of delta.added) state.candidates.add(candidate);
}

function assertSameCandidates(javaScript, native) {
  assert.deepEqual([...native.scanner.getAllCandidates()], [...javaScript.candidates]);
  assert.deepEqual([...native.candidates].sort(), [...javaScript.candidates].sort());
}

const corpus = createAppCorpus({ fileCount: 100, occurrenceCount: 10_000, uniqueCount: 10_000 });
const sources = corpus.files.map((pairs, index) => ({
  id: `source-${index}.tsx`,
  content: pairs.map(({ tea }) => tea).join(" "),
}));
const changed = {
  id: sources[0].id,
  content: [...corpus.files[0].slice(1).map(({ tea }) => tea), "bench:changed"].join(" "),
};
const initialJavaScript = [];
const initialNative = [];
const incrementalJavaScript = [];
const incrementalNative = [];

for (let iteration = 0; iteration < WARMUPS + RUNS; iteration++) {
  let startedAt = performance.now();
  const javaScript = initializeJavaScript(sources);
  const javaScriptInitialElapsed = performance.now() - startedAt;

  startedAt = performance.now();
  const native = initializeNative(sources);
  const nativeInitialElapsed = performance.now() - startedAt;
  assertSameCandidates(javaScript, native);

  startedAt = performance.now();
  updateJavaScript(javaScript, changed);
  const javaScriptIncrementalElapsed = performance.now() - startedAt;

  startedAt = performance.now();
  updateNative(native, changed);
  const nativeIncrementalElapsed = performance.now() - startedAt;
  assertSameCandidates(javaScript, native);

  if (iteration >= WARMUPS) {
    initialJavaScript.push(javaScriptInitialElapsed);
    initialNative.push(nativeInitialElapsed);
    incrementalJavaScript.push(javaScriptIncrementalElapsed);
    incrementalNative.push(nativeIncrementalElapsed);
  }
}

function result(label, javaScript, native) {
  const javaScriptMedian = median(javaScript);
  const nativeMedian = median(native);
  console.log(`${label}: JS ${javaScriptMedian.toFixed(3)}ms | native ${nativeMedian.toFixed(3)}ms | ${(javaScriptMedian / nativeMedian).toFixed(2)}x`);
}

console.log("TeaCSS native scanner benchmark");
console.log(`corpus: 100 sources, 10,000 unique candidates; median of ${RUNS} runs after ${WARMUPS} warmups`);
result("initial batch", initialJavaScript, initialNative);
result("single-source update", incrementalJavaScript, incrementalNative);
