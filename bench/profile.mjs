// CPU-profile TeaCSS generation on the same strict literal corpus as bench.mjs.
// Run under Node's sampling profiler:
//
//   node --cpu-prof --cpu-prof-dir . --cpu-prof-name tea.cpuprofile profile.mjs
//   node analyze-prof.mjs tea.cpuprofile
//
import { createHash } from "node:crypto";
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { presetStandard } from "../packages-presets/preset-standard/dist/index.js";
import { LITERAL_CORPUS_SIZE, literalCorpusSlice } from "./literal-corpus.mjs";

const GENERATE_OPTIONS = { preflights: false, safelist: false };

function positiveIntegerOption(name, fallback) {
  const prefix = `--${name}=`;
  const argument = process.argv.find((value) => value.startsWith(prefix));
  const value = Number(argument ? argument.slice(prefix.length) : fallback);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`--${name} must be a positive integer; received ${argument?.slice(prefix.length) ?? fallback}`);
  }
  return value;
}

const count = positiveIntegerOption("count", LITERAL_CORPUS_SIZE);
const iterations = positiveIntegerOption("iterations", process.env.ITERS ?? 6);
const tokens = literalCorpusSlice(count).map(({ tea }) => tea);
const uniqueTokenCount = new Set(tokens).size;
if (tokens.length !== count || uniqueTokenCount !== count) {
  throw new Error(`strict literal profile received ${tokens.length} tokens (${uniqueTokenCount} unique); expected ${count}`);
}
const checksum = createHash("sha256");
let generateMilliseconds = 0;
let cssMilliseconds = 0;
let cssBytes = 0;

console.log(`strict literal profile: tokens=${tokens.length} iterations=${iterations}`);

for (let iteration = 0; iteration < iterations; iteration++) {
  const generator = await createGenerator({ presets: [presetStandard()] });

  const generateStart = performance.now();
  const result = await generator.generate(tokens, GENERATE_OPTIONS);
  generateMilliseconds += performance.now() - generateStart;
  if (result.matched.size !== tokens.length) {
    throw new Error(`strict literal profile matched ${result.matched.size}/${tokens.length} tokens in iteration ${iteration + 1}`);
  }

  const cssStart = performance.now();
  const css = result.css;
  cssMilliseconds += performance.now() - cssStart;
  if (!css) throw new Error(`strict literal profile emitted empty CSS in iteration ${iteration + 1}`);

  cssBytes += Buffer.byteLength(css);
  checksum.update(css);
}

console.log(`matched=${tokens.length} generate=${generateMilliseconds.toFixed(2)}ms css=${cssMilliseconds.toFixed(2)}ms cssBytes=${cssBytes} checksum=${checksum.digest("hex")}`);
