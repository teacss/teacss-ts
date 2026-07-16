// TeaCSS vs Tailwind v4 — literal utility generation + output-size benchmark.
//
// Fairness protocol (see README.md):
//  - literal-only utilities with an exact property/value mapping on both sides.
//  - no theme output and no preflight/reset output on either side.
//  - candidates are passed directly; content scanning is not measured.
//  - every candidate must emit exactly one rule with the expected declaration.
//  - generation timing excludes engine setup, validation, minification, and gzip.
//  - measured samples use an even count and alternate which engine runs first,
//    giving both engines the same number of first-position samples.
//
// Run `bun run build` at the repository root before this file.
import { gzipSync } from "node:zlib";
import { compile } from "@tailwindcss/node";
import { transform } from "lightningcss";
// Compare the packages' built artifacts, as Tailwind is also consumed as a build.
import { createGenerator } from "../packages-engine/core/dist/index.js";
import { presetStandard } from "../packages-presets/preset-standard/dist/index.js";

const TAILWIND_INPUT = '@import "tailwindcss/utilities.css";';
const TEACSS_GENERATE_OPTIONS = { preflights: false, safelist: false };
const RUNS = 10;
const WARMUP_RUNS = 2;
const VALIDATE_ONLY = process.argv.includes("--validate-only");

const newTea = () => createGenerator({ presets: [presetStandard()] });
const newTailwind = () =>
  compile(TAILWIND_INPUT, {
    base: import.meta.dir,
    onDependency() {},
  });

// These current-syntax pairs all resolve to one literal declaration. Avoid
// theme aliases, preflights, transforms, and utilities that need helper rules.
const LENGTH_FAMILIES = [
  ["p", "p", "padding"],
  ["px", "p-a", "padding-inline"],
  ["py", "p-c", "padding-block"],
  ["pt", "p-t", "padding-top"],
  ["pr", "p-r", "padding-right"],
  ["pb", "p-b", "padding-bottom"],
  ["pl", "p-l", "padding-left"],
  ["m", "m", "margin"],
  ["mx", "m-a", "margin-inline"],
  ["my", "m-c", "margin-block"],
  ["mt", "m-t", "margin-top"],
  ["mr", "m-r", "margin-right"],
  ["mb", "m-b", "margin-bottom"],
  ["ml", "m-l", "margin-left"],
  ["gap", "gap", "gap"],
  ["gap-x", "gap-column", "column-gap"],
  ["gap-y", "gap-row", "row-gap"],
  ["w", "w", "width"],
  ["h", "h", "height"],
  ["min-w", "min-w", "min-width"],
  ["max-w", "max-w", "max-width"],
  ["min-h", "min-h", "min-height"],
  ["max-h", "max-h", "max-height"],
  ["top", "i-t", "top"],
  ["right", "i-r", "right"],
  ["bottom", "i-b", "bottom"],
  ["left", "i-l", "left"],
  ["text", "font-size", "font-size"],
];

function literalCorpus(valueCount = 1_000) {
  const pairs = [];
  for (let value = 1; value <= valueCount; value++) {
    for (const [tailwindPrefix, teaPrefix, property] of LENGTH_FAMILIES) {
      pairs.push({
        tailwind: `${tailwindPrefix}-[${value}px]`,
        tea: `${teaPrefix}:[${value}px]`,
        declaration: `${property}:${value}px`,
      });
    }
    pairs.push({
      tailwind: `z-[${value}]`,
      tea: `z-index:[${value}]`,
      declaration: `z-index:${value}`,
    });
    pairs.push({
      tailwind: `grid-cols-[repeat(3,${value}px)]`,
      tea: `grid-columns:[repeat(3,${value}px)]`,
      declaration: `grid-template-columns:repeat(3,${value}px)`,
    });
    pairs.push({
      tailwind: `grid-rows-[${value}px_${value + 1}px]`,
      tea: `grid-rows:[${value}px_${value + 1}px]`,
      declaration: `grid-template-rows:${value}px ${value + 1}px`,
    });
  }
  return pairs;
}

function assertUniqueTokens(pairs) {
  for (const side of ["tea", "tailwind"]) {
    const seen = new Set();
    for (const pair of pairs) {
      if (seen.has(pair[side])) {
        throw new Error(`duplicate ${side} candidate: ${pair[side]}`);
      }
      seen.add(pair[side]);
    }
  }
}

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

function minify(css) {
  const { code } = transform({
    filename: "benchmark.css",
    code: Buffer.from(css),
    minify: true,
  });
  return Buffer.from(code).toString();
}

function escapedClassSelector(token) {
  return `.${token.replace(/[^a-zA-Z0-9_-]/g, (character) => `\\${character}`)}`;
}

function canonicalDeclarations(body) {
  const declarations = body
    .split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean)
    .map((declaration) => {
      const separator = declaration.indexOf(":");
      if (separator <= 0) {
        throw new Error(`invalid CSS declaration: ${declaration}`);
      }
      const property = declaration.slice(0, separator).trim();
      const value = declaration.slice(separator + 1).trim();
      return `${property}:${value}`;
    });
  declarations.sort();
  return declarations.join(";");
}

function assertSingleRawDeclaration(body, side, selector) {
  const declarations = body
    .split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean);
  if (declarations.length !== 1 || declarations[0].indexOf(":") <= 0) {
    throw new Error(`${side} must emit exactly one declaration for ${selector}; received ${body.trim()}`);
  }
}

function parseFlatClassRules(source, side) {
  const rules = new Map();
  const rulePattern = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  let parsedEnd = 0;

  while ((match = rulePattern.exec(source)) !== null) {
    if (match.index !== parsedEnd) {
      const unparsed = source.slice(parsedEnd, match.index).trim().slice(0, 80);
      throw new Error(`${side} emitted CSS outside a flat utility rule: ${unparsed}`);
    }
    const selector = match[1].trim();
    if (!selector.startsWith(".")) {
      throw new Error(`${side} emitted a non-utility rule in the literal-only suite: ${selector}`);
    }
    if (rules.has(selector)) {
      throw new Error(`${side} emitted duplicate rules for ${selector}`);
    }
    assertSingleRawDeclaration(match[2], side, selector);
    rules.set(selector, match[2]);
    parsedEnd = rulePattern.lastIndex;
  }

  if (source.slice(parsedEnd).trim()) {
    throw new Error(`${side} emitted CSS that the flat literal-suite validator could not parse`);
  }
  return rules;
}

function expectRawParserFailure(source, description) {
  try {
    parseFlatClassRules(source, "validator self-check");
  } catch {
    return;
  }
  throw new Error(`raw CSS validator self-check did not reject ${description}`);
}

function selfCheckRawParser() {
  const valid = parseFlatClassRules(".self-check{width:1px;}", "validator self-check");
  if (valid.size !== 1) {
    throw new Error("raw CSS validator self-check did not accept one flat utility rule");
  }
  expectRawParserFailure(".self-check{width:1px;}@broken{.later{height:1px;}", "an unparsed gap between rules");
  expectRawParserFailure(".self-check{width:1px;}.self-check{width:2px;}", "a duplicate selector");
  expectRawParserFailure(".self-check{width:1px;height:1px;}", "an extra declaration");
}

function expectedSelectors(pairs, side) {
  return new Set(pairs.map((pair) => escapedClassSelector(pair[side])));
}

function assertRawCoverage(pairs, teaRules, tailwindRules) {
  const expectedTea = expectedSelectors(pairs, "tea");
  const expectedTailwind = expectedSelectors(pairs, "tailwind");
  const failures = [];

  for (const pair of pairs) {
    if (!teaRules.has(escapedClassSelector(pair.tea))) {
      failures.push(`TeaCSS dropped ${pair.tea}`);
    }
    if (!tailwindRules.has(escapedClassSelector(pair.tailwind))) {
      failures.push(`Tailwind dropped ${pair.tailwind}`);
    }
  }

  for (const [side, rules, expected] of [
    ["TeaCSS", teaRules, expectedTea],
    ["Tailwind", tailwindRules, expectedTailwind],
  ]) {
    for (const selector of rules.keys()) {
      if (!expected.has(selector)) {
        failures.push(`${side} emitted unexpected selector ${selector}`);
      }
    }
  }

  if (failures.length > 0 || teaRules.size !== pairs.length || tailwindRules.size !== pairs.length) {
    throw new Error(
      `raw literal corpus coverage failed (expected ${pairs.length}; TeaCSS ${teaRules.size}; Tailwind ${tailwindRules.size}):\n${failures
        .slice(0, 20)
        .map((failure) => `  - ${failure}`)
        .join("\n")}`,
    );
  }
}

function canonicalRuleMap(minifiedCss, side) {
  const rules = parseFlatClassRules(minifiedCss, `${side} after canonical minification`);
  return new Map([...rules].map(([selector, body]) => [selector, canonicalDeclarations(body)]));
}

async function validateCorpus(pairs) {
  assertUniqueTokens(pairs);

  const teaGenerator = await newTea();
  const tailwindCompiler = await newTailwind();
  const teaRaw = (
    await teaGenerator.generate(
      pairs.map(({ tea }) => tea),
      TEACSS_GENERATE_OPTIONS,
    )
  ).css;
  const tailwindRaw = tailwindCompiler.build(pairs.map(({ tailwind }) => tailwind));
  const teaSource = stripComments(teaRaw);
  const tailwindSource = stripComments(tailwindRaw);

  // Validate raw output first. Minification must not be allowed to hide a
  // duplicate selector, extra rule, or extra declaration.
  const teaRawRules = parseFlatClassRules(teaSource, "TeaCSS");
  const tailwindRawRules = parseFlatClassRules(tailwindSource, "Tailwind");
  assertRawCoverage(pairs, teaRawRules, tailwindRawRules);

  // Both already-validated outputs now pass through the same minifier so value
  // normalization cannot create a one-sided semantic comparison.
  const teaMinified = minify(teaSource);
  const tailwindMinified = minify(tailwindSource);
  const teaRules = canonicalRuleMap(teaMinified, "TeaCSS");
  const tailwindRules = canonicalRuleMap(tailwindMinified, "Tailwind");
  const failures = [];

  for (const pair of pairs) {
    const teaSelector = escapedClassSelector(pair.tea);
    const tailwindSelector = escapedClassSelector(pair.tailwind);

    for (const [side, rules, selector, token] of [
      ["TeaCSS", teaRules, teaSelector, pair.tea],
      ["Tailwind", tailwindRules, tailwindSelector, pair.tailwind],
    ]) {
      const actual = rules.get(selector);
      if (actual === undefined) {
        failures.push(`${side} dropped ${token}`);
      } else if (actual !== pair.declaration) {
        failures.push(`${side} changed ${token}: expected ${pair.declaration}, received ${actual}`);
      }
    }
  }

  if (failures.length > 0) {
    throw new Error(
      `literal corpus validation failed (${failures.length} errors):\n${failures
        .slice(0, 20)
        .map((failure) => `  - ${failure}`)
        .join("\n")}`,
    );
  }

  return {
    tea: { minified: teaMinified },
    tailwind: { minified: tailwindMinified },
  };
}

function median(values) {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function summarize(samples) {
  const middle = median(samples);
  return {
    median: middle,
    min: Math.min(...samples),
    max: Math.max(...samples),
    spread: (Math.max(...samples) - Math.min(...samples)) / middle,
  };
}

function assertSampleCount(runs) {
  if (runs < 4 || runs % 2 !== 0) {
    throw new Error(`measured sample count must be even and at least 4; received ${runs}`);
  }
}

function teaRunsFirst(round) {
  return round % 2 === 0;
}

function operationsForRound(teaOperation, tailwindOperation, round) {
  return teaRunsFirst(round)
    ? [
        ["tea", teaOperation],
        ["tailwind", tailwindOperation],
      ]
    : [
        ["tailwind", tailwindOperation],
        ["tea", teaOperation],
      ];
}

async function timeAlternating(teaOperation, tailwindOperation, { runs = RUNS, warmup = WARMUP_RUNS } = {}) {
  assertSampleCount(runs);
  const teaSamples = [];
  const tailwindSamples = [];

  for (let round = 0; round < warmup + runs; round++) {
    const operations = operationsForRound(teaOperation, tailwindOperation, round);

    for (const [side, operation] of operations) {
      const start = performance.now();
      await operation();
      const elapsed = performance.now() - start;
      if (round >= warmup) {
        (side === "tea" ? teaSamples : tailwindSamples).push(elapsed);
      }
    }
  }

  return {
    tea: summarize(teaSamples),
    tailwind: summarize(tailwindSamples),
  };
}

let materializedOutputCount = 0;
let materializedCssBytes = 0;

function consumeCss(css) {
  if (typeof css !== "string" || css.length === 0) {
    throw new Error("benchmark engine did not return a non-empty CSS string");
  }
  materializedOutputCount++;
  materializedCssBytes += css.length;
}

async function timeGeneration(teaTokens, tailwindTokens, { runs = RUNS, warmup = WARMUP_RUNS } = {}) {
  assertSampleCount(runs);
  const teaSamples = [];
  const tailwindSamples = [];

  for (let round = 0; round < warmup + runs; round++) {
    let teaGenerator;
    let tailwindCompiler;
    if (teaRunsFirst(round)) {
      teaGenerator = await newTea();
      tailwindCompiler = await newTailwind();
    } else {
      tailwindCompiler = await newTailwind();
      teaGenerator = await newTea();
    }

    const operations = operationsForRound(
      async () => consumeCss((await teaGenerator.generate(teaTokens, TEACSS_GENERATE_OPTIONS)).css),
      () => consumeCss(tailwindCompiler.build(tailwindTokens)),
      round,
    );

    for (const [side, operation] of operations) {
      const start = performance.now();
      await operation();
      const elapsed = performance.now() - start;
      if (round >= warmup) {
        (side === "tea" ? teaSamples : tailwindSamples).push(elapsed);
      }
    }
  }

  return {
    tea: summarize(teaSamples),
    tailwind: summarize(tailwindSamples),
  };
}

const milliseconds = (value) => `${value.toFixed(2)}ms`;
const kilobytes = (value) => `${(value / 1_024).toFixed(1)}KB`;
const percentage = (value) => `${(value * 100).toFixed(1)}%`;
const pad = (value, width) => String(value).padEnd(width);

async function run() {
  selfCheckRawParser();
  const pairs = literalCorpus();
  const output = await validateCorpus(pairs);

  console.log("\n══ LITERAL — exact arbitrary values (theme-free, preflight-free) ══");
  console.log(`coverage ${pairs.length}/${pairs.length} on both engines; exact declarations validated`);

  if (VALIDATE_ONLY) {
    console.log("validation-only: timing and size measurement skipped");
    return;
  }

  console.log(`protocol: median of ${RUNS} measured samples after ${WARMUP_RUNS} warmups; execution order alternates with equal first-position counts`);
  console.log("scope: generation-only from fresh preconfigured engines; excludes setup, scanning, validation, minification, and gzip");

  const setup = await timeAlternating(newTea, newTailwind);
  console.log(`setup-only diagnostic (excluded below): TeaCSS ${milliseconds(setup.tea.median)} · Tailwind ${milliseconds(setup.tailwind.median)} · spread ${percentage(setup.tea.spread)}/${percentage(setup.tailwind.spread)}`);

  console.log("\n  generation-only");
  console.log(`    ${pad("N", 9)}${pad("TeaCSS", 13)}${pad("Tailwind", 13)}${pad("ratio", 9)}spread (Tea/TW)`);
  const sweepCounts = [200, 2_000, 10_000, pairs.length];
  for (const count of sweepCounts) {
    const subset = pairs.slice(0, count);
    const result = await timeGeneration(
      subset.map(({ tea }) => tea),
      subset.map(({ tailwind }) => tailwind),
    );
    console.log(`    ${pad(count, 9)}${pad(milliseconds(result.tea.median), 13)}${pad(milliseconds(result.tailwind.median), 13)}${pad(`${(result.tea.median / result.tailwind.median).toFixed(2)}x`, 9)}${percentage(result.tea.spread)}/${percentage(result.tailwind.spread)}`);
  }

  const expectedMaterializedOutputs = sweepCounts.length * (RUNS + WARMUP_RUNS) * 2;
  if (materializedOutputCount !== expectedMaterializedOutputs || materializedCssBytes === 0) {
    throw new Error(`generation timing consumed ${materializedOutputCount}/${expectedMaterializedOutputs} expected CSS outputs`);
  }

  const teaMinified = Buffer.byteLength(output.tea.minified);
  const tailwindMinified = Buffer.byteLength(output.tailwind.minified);
  const teaGzip = gzipSync(output.tea.minified).length;
  const tailwindGzip = gzipSync(output.tailwind.minified).length;
  console.log(`\n  size (${pairs.length} validated utilities; comments removed; same minifier)`);
  console.log(`    ${pad("", 12)}${pad("minified", 13)}gzip`);
  console.log(`    ${pad("TeaCSS", 12)}${pad(kilobytes(teaMinified), 13)}${kilobytes(teaGzip)}`);
  console.log(`    ${pad("Tailwind", 12)}${pad(kilobytes(tailwindMinified), 13)}${kilobytes(tailwindGzip)}`);
  console.log(`    ${pad("ratio", 12)}${pad(`${(teaMinified / tailwindMinified).toFixed(2)}x`, 13)}${(teaGzip / tailwindGzip).toFixed(2)}x`);
}

await run();
