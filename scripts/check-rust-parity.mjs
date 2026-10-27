// Compares, token by token, what the TS generator and the Rust engine
// (teacss-rs, the primary implementation) emit for the Standard, Icons and
// Official vocabulary, then the assembled sheet layer by layer. Differences
// already reviewed live in scripts/rust-parity-baseline.json; the check fails
// only on drift the baseline does not cover.
//
//   TEACSS_RS=/path/to/teacss-rs bun run check:rust-parity [--update-baseline]
//
// Without TEACSS_RS the check reports skipped and passes. The Rust side is the
// napi binding a teacss-rs checkout builds in packages/engine; this repository
// takes no dependency on it.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { presetIcons } from "@teacss/preset-icons";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard } from "@teacss/preset-standard";
import ts from "typescript";
import { buildBaseline, compareSheets, compareTokens, diffBaseline, fromRustUtil, fromTsUtil, UNREVIEWED } from "./lib/rust-parity.mjs";

const BASELINE_PATH = "scripts/rust-parity-baseline.json";
const VOCAB_TABLES_DIR = "stories/standard/_vocab/tables.generated";
const RULE_TEST_ROOT = "packages-presets";
const RULE_TEST_HELPERS = new Set(["assertRule", "assertMatched"]);
// The bundled datasets of packages-presets/preset-icons/src/bundled.ts, keyed by collection name.
const ICON_DATASETS = { carbon: "carbon", crypto: "cryptocurrency-color", flagpack: "flagpack", logo: "bxl", lucide: "lucide" };
const EXAMPLES_PER_GROUP = 5;

function vocabTableTokens() {
  const tokens = new Set();
  for (const file of readdirSync(VOCAB_TABLES_DIR)) {
    for (const rows of Object.values(JSON.parse(readFileSync(join(VOCAB_TABLES_DIR, file), "utf8")))) {
      for (const row of rows) tokens.add(row.class);
    }
  }
  return tokens;
}

function literalStrings(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node.text];
  if (ts.isTaggedTemplateExpression(node) && ts.isNoSubstitutionTemplateLiteral(node.template)) return [node.template.rawText ?? node.template.text];
  if (ts.isArrayLiteralExpression(node)) return node.elements.flatMap(literalStrings);
  return [];
}

/** Literal first arguments of `assertRule`/`assertMatched` in the preset tests, split into tokens. */
function ruleTestTokens(dir = RULE_TEST_ROOT, tokens = new Set()) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) ruleTestTokens(path, tokens);
    else if (entry.name.endsWith(".test.ts")) {
      const visit = (node) => {
        if (ts.isCallExpression(node) && node.arguments[0]) {
          const callee = node.expression;
          const name = ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : "";
          if (RULE_TEST_HELPERS.has(name)) {
            for (const text of literalStrings(node.arguments[0])) for (const token of text.split(/\s+/)) if (token) tokens.add(token);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true));
    }
  }
  return tokens;
}

async function iconTokens() {
  const tokens = new Set();
  for (const [collection, dataset] of Object.entries(ICON_DATASETS)) {
    const { icons } = await import(`@iconify-json/${dataset}`);
    for (const id of [...Object.keys(icons.icons), ...Object.keys(icons.aliases ?? {})]) tokens.add(`icon:${collection}-${id}`);
  }
  return tokens;
}

async function collectTokens(generator) {
  const sources = {
    "vocab tables": vocabTableTokens(),
    "autocomplete enumerate": await createAutocomplete(generator).enumerate(),
    "rule tests": ruleTestTokens(),
    "icon datasets": await iconTokens(),
  };
  const tokens = [...new Set(Object.values(sources).flatMap((set) => [...set]))].sort();
  return { tokens, sources: Object.fromEntries(Object.entries(sources).map(([name, set]) => [name, set.size])) };
}

async function runTs(generator, tokens) {
  const perToken = await generator.generate(tokens, { preflights: false, safelist: false, extendedInfo: true });
  const outputs = new Map([...perToken.matched].map(([token, info]) => [token, info.data.map(fromTsUtil)]));
  const sheet = await generator.generate(tokens);
  const layers = new Map(sheet.layers.map((name) => [name, sheet.getLayer(name) ?? ""]));
  return { outputs, layers };
}

function loadRustEngine(checkout) {
  const binding = join(checkout, "packages/engine/binding.js");
  const native = existsSync(join(checkout, "packages/engine")) ? readdirSync(join(checkout, "packages/engine")).find((file) => file.endsWith(".node")) : undefined;
  if (!existsSync(binding) || !native) {
    throw new Error(`TEACSS_RS=${checkout} has no built napi binding (packages/engine/binding.js and a .node file). Build it there with \`npm run build\` in packages/engine.`);
  }
  let head = "unknown";
  try {
    head = execFileSync("git", ["-C", checkout, "log", "-1", "--format=%h %cI"], { encoding: "utf8" }).trim();
  } catch {}
  return { binding, head, builtAt: statSync(join(checkout, "packages/engine", native)).mtime.toISOString() };
}

async function runRust(binding, tokens) {
  const { Engine } = await import(pathToFileURL(binding).href);
  const engine = new Engine();
  try {
    engine.loadProject({ root: "/rust-parity", entry: null, presets: [{ kind: "standard" }, { kind: "icons" }, { kind: "official" }], declarationFiles: [], envMode: "build", unmatched: "off" });
    const perToken = engine.generate({ kind: "tokens", tokens }, { preflights: false, safelist: false, extendedInfo: true, css: false });
    const outputs = new Map(perToken.matchedInfo.map(({ token, data }) => [token, data.map(fromRustUtil)]));
    const sheet = engine.generate({ kind: "tokens", tokens }, { css: false });
    return { outputs, layers: new Map(sheet.layers.map(({ name, css }) => [name, css])) };
  } finally {
    engine.dispose();
  }
}

function readBaseline() {
  return existsSync(BASELINE_PATH) ? JSON.parse(readFileSync(BASELINE_PATH, "utf8")) : { tokens: {}, sheet: [] };
}

function countBy(items, key) {
  const counts = new Map();
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return [...counts].sort(([left], [right]) => (left < right ? -1 : 1));
}

function truncate(text, length = 160) {
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

function printSummary(tokenResults, sheetEntries, baseline, sources) {
  console.log(
    `tokens: ${tokenResults.length} (${Object.entries(sources)
      .map(([name, size]) => `${name} ${size}`)
      .join(", ")}; union deduplicated)`,
  );
  console.log(
    `  ${countBy(tokenResults, (result) => result.status)
      .map(([status, count]) => `${status} ${count}`)
      .join(", ")}`,
  );
  const differing = tokenResults.filter((result) => result.status !== "equal" && result.status !== "unmatched");
  for (const [group, count] of countBy(differing, (result) => `${result.status} ${result.kinds?.join("+") ?? ""}`.trim())) {
    const examples = differing.filter((result) => `${result.status} ${result.kinds?.join("+") ?? ""}`.trim() === group).slice(0, EXAMPLES_PER_GROUP);
    console.log(`  ${group}: ${count} (e.g. ${examples.map((result) => result.token).join(", ")})`);
  }
  console.log(`sheet: ${sheetEntries.length} differing blocks`);
  for (const [group, count] of countBy(sheetEntries, (entry) => `${entry.layer} ${entry.kind}`)) console.log(`  ${group}: ${count}`);
  const reasons = [...Object.values(baseline.tokens ?? {}), ...(baseline.sheet ?? [])];
  if (reasons.length > 0)
    console.log(
      `baseline reasons: ${countBy(reasons, (entry) => entry.reason)
        .map(([reason, count]) => `${reason} ${count}`)
        .join(", ")}`,
    );
}

function printDrift({ drift, resolved, unreviewed }, tsOutputs, rustOutputs) {
  for (const result of drift.tokens.slice(0, 20)) {
    console.error(`new drift: ${result.token} (${result.status}${result.kinds ? `: ${result.kinds.join(", ")}` : ""})`);
    console.error(`  ts:   ${truncate(JSON.stringify(tsOutputs.get(result.token) ?? []), 400)}`);
    console.error(`  rust: ${truncate(JSON.stringify(rustOutputs.get(result.token) ?? []), 400)}`);
  }
  if (drift.tokens.length > 20) console.error(`… and ${drift.tokens.length - 20} more tokens`);
  for (const entry of drift.sheet.slice(0, 20)) console.error(`new sheet drift: [${entry.layer}] ${entry.kind} ${truncate(entry.block)}`);
  if (drift.sheet.length > 20) console.error(`… and ${drift.sheet.length - 20} more sheet blocks`);
  if (resolved.tokens.length + resolved.sheet.length > 0) {
    console.log(`resolved: ${resolved.tokens.length} tokens and ${resolved.sheet.length} sheet blocks in the baseline no longer differ; run with --update-baseline to drop them`);
  }
  for (const entry of unreviewed.slice(0, 20)) console.error(`unreviewed baseline entry (reason "${UNREVIEWED}"): ${truncate(entry)}`);
}

async function main() {
  const checkout = process.env.TEACSS_RS;
  if (!checkout) {
    console.log("check:rust-parity skipped: set TEACSS_RS to a teacss-rs checkout with a built packages/engine binding to compare against the Rust engine");
    return 0;
  }
  const rust = loadRustEngine(resolve(checkout));
  console.log(`teacss-rs ${checkout} at ${rust.head}; binding built ${rust.builtAt}`);

  const generator = await createGenerator({ presets: [presetStandard(), presetIcons(), presetOfficial()], envMode: "build" });
  const { tokens, sources } = await collectTokens(generator);
  const tsSide = await runTs(generator, tokens);
  const rustSide = await runRust(rust.binding, tokens);
  const results = { tokens: compareTokens(tokens, tsSide.outputs, rustSide.outputs), sheet: compareSheets(tsSide.layers, rustSide.layers) };

  const baseline = readBaseline();
  if (process.argv.includes("--update-baseline")) {
    const next = buildBaseline(results, baseline);
    writeFileSync(BASELINE_PATH, `${JSON.stringify(next, null, 2)}\n`);
    printSummary(results.tokens, results.sheet, next, sources);
    const serialized = JSON.stringify(next);
    console.log(serialized.includes(`"${UNREVIEWED}"`) ? `wrote ${BASELINE_PATH}; replace every "${UNREVIEWED}" reason with a reviewed category` : `wrote ${BASELINE_PATH}`);
    return 0;
  }

  printSummary(results.tokens, results.sheet, baseline, sources);
  const comparison = diffBaseline(results, baseline);
  printDrift(comparison, tsSide.outputs, rustSide.outputs);
  const failed = comparison.drift.tokens.length + comparison.drift.sheet.length + comparison.unreviewed.length > 0;
  console.log(failed ? "check:rust-parity failed: TS and Rust output drifted beyond the reviewed baseline" : "check:rust-parity passed: no drift beyond the reviewed baseline");
  return failed ? 1 : 0;
}

process.exitCode = await main();
