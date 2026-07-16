// TeaCSS-only cache-threshold benchmark. This intentionally does not include
// Tailwind: cold-cache and repeat generation are TeaCSS lifecycle diagnostics,
// not a cross-engine comparison.
import { createHash } from "node:crypto";
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { presetStandard } from "../packages-presets/preset-standard/dist/index.js";
import { LITERAL_CORPUS_SIZE, literalCorpus } from "./literal-corpus.mjs";

const DEFAULT_COUNTS = [9_000, 10_000, 10_001, 12_000, 31_000];
const GENERATE_OPTIONS = { preflights: false, safelist: false };

function option(name) {
  const prefix = `--${name}=`;
  const argument = process.argv.find((value) => value.startsWith(prefix));
  return argument?.slice(prefix.length);
}

function integerOption(name, fallback, minimum) {
  const raw = option(name) ?? String(fallback);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new Error(`--${name} must be an integer of at least ${minimum}; received ${raw}`);
  }
  return value;
}

function countOption() {
  const raw = option("counts");
  if (!raw) return DEFAULT_COUNTS;
  const counts = raw.split(",").map(Number);
  if (counts.length === 0 || counts.some((count) => !Number.isSafeInteger(count) || count < 1 || count > LITERAL_CORPUS_SIZE)) {
    throw new Error(`--counts must contain comma-separated integers between 1 and ${LITERAL_CORPUS_SIZE}; received ${raw}`);
  }
  return [...new Set(counts)];
}

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function milliseconds(value) {
  return `${value.toFixed(2)}ms`;
}

function pad(value, width) {
  return String(value).padEnd(width);
}

function assertMatched(result, count, phase) {
  if (result.matched.size !== count) {
    throw new Error(`${phase} generation matched ${result.matched.size}/${count} strict literal tokens`);
  }
}

function materialize(result, count, phase) {
  const start = performance.now();
  const css = result.css;
  const elapsed = performance.now() - start;
  if (!css) throw new Error(`${phase} generation emitted empty CSS for ${count} tokens`);
  return { css, elapsed };
}

async function sample(tokens) {
  // Generator setup is deliberately outside both generation measurements.
  const generator = await createGenerator({ presets: [presetStandard()] });

  const coldStart = performance.now();
  const coldResult = await generator.generate(tokens, GENERATE_OPTIONS);
  const coldGenerate = performance.now() - coldStart;
  assertMatched(coldResult, tokens.length, "cold");
  const coldCss = materialize(coldResult, tokens.length, "cold");

  const repeatStart = performance.now();
  const repeatResult = await generator.generate(tokens, GENERATE_OPTIONS);
  const repeatGenerate = performance.now() - repeatStart;
  assertMatched(repeatResult, tokens.length, "repeat");
  const repeatCss = materialize(repeatResult, tokens.length, "repeat");

  if (coldCss.css !== repeatCss.css) {
    throw new Error(`repeat generation changed the strict literal CSS for ${tokens.length} tokens`);
  }

  return {
    coldGenerate,
    coldCss: coldCss.elapsed,
    css: coldCss.css,
    repeatGenerate,
    repeatCss: repeatCss.elapsed,
  };
}

const counts = countOption();
const runs = integerOption("runs", 3, 1);
const warmups = integerOption("warmups", 1, 0);
const corpus = literalCorpus();
const checksum = createHash("sha256");
let verifiedGenerations = 0;

console.log("TeaCSS cache-threshold benchmark");
console.log(`protocol: median of ${runs} measured samples after ${warmups} warmups; fresh generator setup excluded`);
console.log("cold = empty generator token cache; repeat = same generator and same complete token set");
console.log("generation and first CSS materialization are timed separately; Tailwind is intentionally out of scope");
console.log(`\n  ${pad("N", 10)}${pad("cold generate", 17)}${pad("cold css", 13)}${pad("repeat generate", 19)}repeat css`);

for (const count of counts) {
  const tokens = corpus.slice(0, count).map(({ tea }) => tea);
  const uniqueTokenCount = new Set(tokens).size;
  if (tokens.length !== count || uniqueTokenCount !== count) {
    throw new Error(`cache-threshold benchmark received ${tokens.length} tokens (${uniqueTokenCount} unique); expected ${count}`);
  }
  const measured = [];

  for (let iteration = 0; iteration < warmups + runs; iteration++) {
    const result = await sample(tokens);
    verifiedGenerations += 2;
    if (iteration >= warmups) measured.push(result);
  }

  // A single output per row is enough to make the correctness sink stable
  // without putting hashing inside either timed phase.
  checksum.update(String(count));
  checksum.update("\0");
  checksum.update(measured[0].css);

  console.log(
    `  ${pad(count, 10)}${pad(milliseconds(median(measured.map(({ coldGenerate }) => coldGenerate))), 17)}${pad(milliseconds(median(measured.map(({ coldCss }) => coldCss))), 13)}${pad(milliseconds(median(measured.map(({ repeatGenerate }) => repeatGenerate))), 19)}${milliseconds(median(measured.map(({ repeatCss }) => repeatCss)))}`,
  );
}

const expectedGenerations = counts.length * (warmups + runs) * 2;
if (verifiedGenerations !== expectedGenerations) {
  throw new Error(`verified ${verifiedGenerations}/${expectedGenerations} expected cold and repeat generations`);
}

console.log(`\ncoverage: ${counts.map((count) => `${count}/${count}`).join(", ")} matched on every cold and repeat generation`);
console.log(`checksum: ${checksum.digest("hex")}`);
