import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { extractorSplit } from "../packages-engine/core/dist/index.js";
import { createAppCorpus } from "./app-corpus.mjs";

const require = createRequire(import.meta.url);
const { Scanner: TeaCssScanner } = require("../packages-engine/native");
const { Scanner: OxideScanner } = require("./node_modules/@tailwindcss/oxide");
const { version: oxideVersion } = require("./node_modules/@tailwindcss/oxide/package.json");
const RUNS = 10;
const WARMUPS = 3;
const SCENARIOS = [
  { label: "unique-heavy", fileCount: 100, occurrenceCount: 10_000, uniqueCount: 10_000 },
  { label: "literal-repeats", fileCount: 100, occurrenceCount: 50_000, uniqueCount: 1_000 },
];

assert.equal(oxideVersion, "4.3.3", "benchmark requires @tailwindcss/oxide 4.3.3");

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)];
}

function measure(action) {
  const startedAt = performance.now();
  const value = action();
  return { elapsed: performance.now() - startedAt, value };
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
  const scanner = new TeaCssScanner();
  const delta = scanner.updateSources(sources);
  return { candidates: new Set(delta.added), initialRemoved: delta.removed, scanner };
}

function initializeOxide(sources) {
  const scanner = new OxideScanner({ sources: [] });
  const candidates = scanner.scanFiles(sources);
  return { candidates: new Set(candidates), scanner };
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

function updateOxide(state, source) {
  const added = state.scanner.scanFiles([source]);
  for (const candidate of added) state.candidates.add(candidate);
}

function assertCandidates(label, actual, expected) {
  assert.equal(actual.size, expected.size, `${label} candidate count`);
  assert.deepEqual([...actual].sort(), [...expected].sort(), `${label} candidates`);
}

function assertNativeCandidates(state, expected) {
  assert.deepEqual(state.initialRemoved, [], "@teacss/native initial removed candidates");
  assertCandidates("@teacss/native delta state", state.candidates, expected);
  assertCandidates("@teacss/native scanner state", new Set(state.scanner.getAllCandidates()), expected);
}

function assertOxideCandidates(state, expected) {
  assertCandidates("@tailwindcss/oxide delta state", state.candidates, expected);
  assertCandidates("@tailwindcss/oxide scanner state", new Set(state.scanner.scan()), expected);
}

function result(label, javaScript, native, oxide) {
  const javaScriptMedian = median(javaScript);
  const nativeMedian = median(native);
  const oxideMedian = median(oxide);
  console.log(`${label}: current JS ${javaScriptMedian.toFixed(3)}ms | @teacss/native ${nativeMedian.toFixed(3)}ms | Oxide ${oxideMedian.toFixed(3)}ms | Tea/Oxide time ${(nativeMedian / oxideMedian).toFixed(2)}x`);
}

function runScenario({ label, fileCount, occurrenceCount, uniqueCount }) {
  const corpus = createAppCorpus({ fileCount, occurrenceCount, uniqueCount });
  const teaSources = corpus.files.map((pairs, index) => ({
    id: `source-${index}.tsx`,
    content: pairs.map(({ tea }) => tea).join(" "),
  }));
  // Oxide treats `file` as a path to read. In-memory scans must pass only content + extension.
  const tailwindSources = corpus.files.map((pairs) => ({
    content: pairs.map(({ tailwind }) => tailwind).join(" "),
    extension: "tsx",
  }));
  const teaBytes = teaSources.reduce((total, source) => total + Buffer.byteLength(source.content), 0);
  const tailwindBytes = tailwindSources.reduce((total, source) => total + Buffer.byteLength(source.content), 0);
  const changedTeaSource = {
    id: teaSources[0].id,
    content: `${teaSources[0].content} bench:changed`,
  };
  const changedTailwindSource = {
    content: `${tailwindSources[0].content} bench:changed`,
    extension: "tsx",
  };
  const initialTeaCandidates = new Set(corpus.pairs.map(({ tea }) => tea));
  const initialTailwindCandidates = new Set(corpus.pairs.map(({ tailwind }) => tailwind));
  const changedTeaCandidates = new Set([...initialTeaCandidates, "bench:changed"]);
  const changedTailwindCandidates = new Set([...initialTailwindCandidates, "bench:changed"]);
  const initialJavaScript = [];
  const initialNative = [];
  const initialOxide = [];
  const incrementalJavaScript = [];
  const incrementalNative = [];
  const incrementalOxide = [];

  assert.equal(initialTeaCandidates.size, uniqueCount, "TeaCSS corpus unique candidates");
  assert.equal(initialTailwindCandidates.size, uniqueCount, "Tailwind corpus unique candidates");

  for (let iteration = 0; iteration < WARMUPS + RUNS; iteration++) {
    const javaScriptInitial = measure(() => initializeJavaScript(teaSources));
    const javaScript = javaScriptInitial.value;
    let nativeInitial;
    let oxideInitial;

    if (iteration % 2 === 0) {
      nativeInitial = measure(() => initializeNative(teaSources));
      oxideInitial = measure(() => initializeOxide(tailwindSources));
    } else {
      oxideInitial = measure(() => initializeOxide(tailwindSources));
      nativeInitial = measure(() => initializeNative(teaSources));
    }

    const native = nativeInitial.value;
    const oxide = oxideInitial.value;
    assertCandidates("current JavaScript", javaScript.candidates, initialTeaCandidates);
    assertNativeCandidates(native, initialTeaCandidates);
    assertOxideCandidates(oxide, initialTailwindCandidates);

    const javaScriptIncremental = measure(() => updateJavaScript(javaScript, changedTeaSource));
    let nativeIncremental;
    let oxideIncremental;

    if (iteration % 2 === 0) {
      nativeIncremental = measure(() => updateNative(native, changedTeaSource));
      oxideIncremental = measure(() => updateOxide(oxide, changedTailwindSource));
    } else {
      oxideIncremental = measure(() => updateOxide(oxide, changedTailwindSource));
      nativeIncremental = measure(() => updateNative(native, changedTeaSource));
    }

    assertCandidates("current JavaScript after update", javaScript.candidates, changedTeaCandidates);
    assertNativeCandidates(native, changedTeaCandidates);
    assertOxideCandidates(oxide, changedTailwindCandidates);

    if (iteration >= WARMUPS) {
      initialJavaScript.push(javaScriptInitial.elapsed);
      initialNative.push(nativeInitial.elapsed);
      initialOxide.push(oxideInitial.elapsed);
      incrementalJavaScript.push(javaScriptIncremental.elapsed);
      incrementalNative.push(nativeIncremental.elapsed);
      incrementalOxide.push(oxideIncremental.elapsed);
    }
  }

  console.log(`\n${label}: ${fileCount} sources, ${occurrenceCount.toLocaleString("en-US")} occurrences, ${uniqueCount.toLocaleString("en-US")} paired unique candidates`);
  console.log(`input: TeaCSS ${teaBytes.toLocaleString("en-US")} bytes | Tailwind ${tailwindBytes.toLocaleString("en-US")} bytes | Tea/Tailwind bytes ${(teaBytes / tailwindBytes).toFixed(2)}x`);
  result("initial batch (warm process)", initialJavaScript, initialNative, initialOxide);
  result("single-source add", incrementalJavaScript, incrementalNative, incrementalOxide);
}

console.log(`TeaCSS native scanner vs @tailwindcss/oxide ${oxideVersion} on paired synthetic literal corpora`);
console.log(`Rayon threads: ${process.env.RAYON_NUM_THREADS ?? "default"}`);
console.log(`median of ${RUNS} runs after ${WARMUPS} warmups; Tea/Oxide time below 1.00x means TeaCSS is faster`);
console.log("incremental case adds one candidate; TeaCSS also supports source replacement/removal semantics, which Oxide's add-only scanFiles comparison does not measure");

for (const scenario of SCENARIOS) runScenario(scenario);
