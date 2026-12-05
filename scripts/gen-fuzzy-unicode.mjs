import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const OUT = "packages-engine/autocomplete/src/fuzzy-unicode.generated.ts";
const NUCLEO = "nucleo-matcher-0.3.1";
const SEGMENTATION = "unicode-segmentation-1.13.3";
const check = process.argv.includes("--check");

const GRAPHEME_CATEGORIES = ["Any", "CR", "Control", "Extend", "Extended_Pictographic", "InCB_Consonant", "L", "LF", "LV", "LVT", "Prepend", "Regional_Indicator", "SpacingMark", "T", "V", "ZWJ"];

function crateSource(name) {
  const registry = join(process.env.CARGO_HOME ?? join(homedir(), ".cargo"), "registry", "src");
  for (const index of existsSync(registry) ? readdirSync(registry) : []) {
    const path = join(registry, index, name);
    if (existsSync(path)) return path;
  }
  throw new Error(`${name} is not in ${registry}; fetch it with \`cargo fetch\` in a teacss-rs checkout`);
}

function parseChar(literal) {
  const body = literal.slice(1, -1);
  if (!body.startsWith("\\")) {
    if ([...body].length !== 1) throw new Error(`not a char literal: ${literal}`);
    return body.codePointAt(0);
  }
  const unicode = body.match(/^\\u\{([0-9a-fA-F]+)\}$/);
  if (unicode) return Number.parseInt(unicode[1], 16);
  const escapes = { "\\\\": 92, "\\'": 39, '\\"': 34, "\\n": 10, "\\r": 13, "\\t": 9, "\\0": 0 };
  if (body in escapes) return escapes[body];
  throw new Error(`unsupported char literal: ${literal}`);
}

const CHAR = String.raw`'(?:\\u\{[0-9a-fA-F]+\}|\\.|[^'\\])'`;

function block(source, start) {
  const from = source.indexOf(start);
  if (from < 0) throw new Error(`missing ${start}`);
  return source.slice(from, source.indexOf("];", from)).replace(/\/\/[^\n]*/g, "");
}

function tuples(text, fields) {
  const matches = [...text.matchAll(new RegExp(String.raw`\(${fields}\)`, "gu"))];
  const expected = text.split("('").length - 1;
  if (matches.length !== expected) throw new Error(`parsed ${matches.length} of ${expected} tuples`);
  return matches;
}

function charPairs(text) {
  return tuples(text, String.raw`(${CHAR}),\s*(${CHAR})`).map((match) => [parseChar(match[1]), parseChar(match[2])]);
}

// chars/normalize.rs: nucleo fills each dense table from its own keys but always takes the value
// from DATA1 at the same index, so the second and third tables map to DATA1's letters.
function normalizeTables(source) {
  const data = ["DATA1", "DATA2", "DATA3"].map((name) => charPairs(block(source, `const ${name}:`)));
  return data.map((pairs) => {
    const start = pairs[0][0];
    const end = pairs.at(-1)[0] + 1;
    let targets = "";
    let entry = 0;
    for (let code = start; code < end; code++) {
      if (pairs[entry][0] === code) {
        const target = data[0][entry][1];
        if (!/^[A-Za-z]$/.test(String.fromCodePoint(target))) throw new Error(`normalize target U+${target.toString(16)} is not an ASCII letter`);
        targets += String.fromCodePoint(target);
        entry++;
      } else targets += ".";
    }
    return [start, targets];
  });
}

function caseFoldRuns(source) {
  const pairs = charPairs(block(source, "pub const CASE_FOLDING_SIMPLE"));
  for (let index = 1; index < pairs.length; index++) {
    if (pairs[index][0] <= pairs[index - 1][0]) throw new Error("CASE_FOLDING_SIMPLE is not sorted by key");
  }
  const runs = [];
  for (const [key, folded] of pairs) {
    const run = runs.at(-1);
    const offset = folded - key;
    if (run && run.offset === offset && (run.count === 1 || key - run.last === run.step) && key - run.last <= 2) {
      run.step = key - run.last;
      run.last = key;
      run.count++;
    } else runs.push({ start: key, last: key, count: 1, step: 1, offset });
  }
  return runs.map(({ start, count, step, offset }) => `${start.toString(16)},${count.toString(16)},${step},${offset < 0 ? "-" : ""}${Math.abs(offset).toString(16)}`).join(" ");
}

function graphemeRuns(source) {
  const variants = block(source, "pub enum GraphemeCat")
    .match(/GC_\w+/g)
    .map((name) => name.slice(3));
  if (variants.join() !== GRAPHEME_CATEGORIES.join()) throw new Error(`GraphemeCat changed: ${variants.join(", ")}`);
  const ranges = tuples(block(source, "const grapheme_cat_table:"), String.raw`(${CHAR}),\s*(${CHAR}),\s*GC_(\w+)`).map((match) => [parseChar(match[1]), parseChar(match[2]), GRAPHEME_CATEGORIES.indexOf(match[3])]);
  const runs = [[0x7f, 0]];
  const push = (start, category) => {
    const last = runs.at(-1);
    if (last[0] !== start) {
      if (last[1] !== category) runs.push([start, category]);
    } else if (runs.at(-2)?.[1] === category) runs.pop();
    else last[1] = category;
  };
  for (const [low, high, category] of ranges) {
    if (high < 0x7f) continue;
    push(Math.max(low, 0x7f), category);
    if (high < 0x10ffff) push(high + 1, 0);
  }
  let previous = 0;
  return runs
    .map(([start, category]) => {
      const token = `${(start - previous).toString(36)}${category.toString(16)}`;
      previous = start;
      return token;
    })
    .join(" ");
}

function incbExtendBounds(source) {
  const ranges = charPairs(block(source, "const InCB_Extend_table:"));
  const bounds = [];
  for (const [low, high] of ranges) {
    if (bounds.at(-1) === low) bounds.pop();
    else bounds.push(low);
    bounds.push(high + 1);
  }
  let previous = 0;
  return bounds
    .map((bound) => {
      const token = (bound - previous).toString(36);
      previous = bound;
      return token;
    })
    .join(" ");
}

function incbLinkers(source) {
  const from = source.indexOf("matches!(", source.indexOf("pub fn is_incb_linker"));
  const body = source.slice(from, source.indexOf(")", from));
  return [...body.matchAll(new RegExp(CHAR, "gu"))].map((match) => `0x${parseChar(match[0]).toString(16)}`).join(", ");
}

const nucleo = crateSource(NUCLEO);
const segmentation = crateSource(SEGMENTATION);
const normalizeSource = readFileSync(join(nucleo, "src/chars/normalize.rs"), "utf8");
const caseFoldSource = readFileSync(join(nucleo, "src/chars/case_fold.rs"), "utf8");
const tablesSource = readFileSync(join(segmentation, "src/tables.rs"), "utf8");

const output = `// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

// Generated by scripts/gen-fuzzy-unicode.mjs from ${NUCLEO} and ${SEGMENTATION}.
// Do not edit by hand.
// biome-ignore-all format: generated tables keep one table per line.

${GRAPHEME_CATEGORIES.map((name, index) => `export const grapheme${name.replaceAll("_", "")} = ${index};`).join("\n")}

const normalizeTables: readonly (readonly [number, string])[] = ${JSON.stringify(normalizeTables(normalizeSource))};
const caseFoldRuns = ${JSON.stringify(caseFoldRuns(caseFoldSource))};
const graphemeCategoryRuns = ${JSON.stringify(graphemeRuns(tablesSource))};
const incbExtendBounds = ${JSON.stringify(incbExtendBounds(tablesSource))};
const incbLinkers = new Set([${incbLinkers(tablesSource)}]);

export function normalizeCharacter(code: number) {
  for (const [start, targets] of normalizeTables) {
    if (code < start) return code;
    if (code < start + targets.length) return targets[code - start] === "." ? code : targets.charCodeAt(code - start);
  }
  return code;
}

export function isUpperCase(code: number) {
  return decodedTables().caseFolds.has(code);
}

export function foldCase(code: number) {
  return decodedTables().caseFolds.get(code) ?? code;
}

export function graphemeCategory(code: number) {
  if (code <= 0x7e) return code >= 0x20 ? graphemeAny : code === 10 ? graphemeLF : code === 13 ? graphemeCR : graphemeControl;
  const { graphemeStarts, graphemeCategories } = decodedTables();
  return graphemeCategories[lastAtOrBelow(graphemeStarts, code)];
}

export function isIncbLinker(code: number) {
  return incbLinkers.has(code);
}

export function isIncbExtend(code: number) {
  return lastAtOrBelow(decodedTables().incbExtendStarts, code) % 2 === 0;
}

interface DecodedTables {
  caseFolds: Map<number, number>;
  graphemeStarts: Int32Array;
  graphemeCategories: Uint8Array;
  incbExtendStarts: Int32Array;
}

let tables: DecodedTables | undefined;

function decodedTables() {
  return (tables ??= decodeTables());
}

function decodeTables(): DecodedTables {
  const caseFolds = new Map<number, number>();
  for (const run of caseFoldRuns.split(" ")) {
    const [start, count, step, offset] = run.split(",").map((field) => Number.parseInt(field, 16));
    for (let code = start; code < start + count * step; code += step) caseFolds.set(code, code + offset);
  }
  const graphemeRuns = graphemeCategoryRuns.split(" ");
  const graphemeStarts = new Int32Array(graphemeRuns.length);
  const graphemeCategories = new Uint8Array(graphemeRuns.length);
  let start = 0;
  for (const [index, run] of graphemeRuns.entries()) {
    start += Number.parseInt(run.slice(0, -1), 36);
    graphemeStarts[index] = start;
    graphemeCategories[index] = Number.parseInt(run.slice(-1), 16);
  }
  let bound = 0;
  const incbExtendStarts = Int32Array.from(incbExtendBounds.split(" "), (distance) => (bound += Number.parseInt(distance, 36)));
  return { caseFolds, graphemeStarts, graphemeCategories, incbExtendStarts };
}

function lastAtOrBelow(values: Int32Array, code: number) {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (values[middle] <= code) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}
`;

if (check) {
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (current !== output) {
    console.error(`${OUT} is stale; run bun run scripts/gen-fuzzy-unicode.mjs`);
    process.exit(1);
  }
  console.log(`${OUT} is up to date`);
} else {
  writeFileSync(OUT, output);
  console.log(`wrote ${OUT}`);
}
