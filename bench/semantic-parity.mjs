import { dirname, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { generate, parse } from "css-tree";
import { decodeCssIdentifier } from "./output-metrics.mjs";
import { loadSemanticCorpusManifest } from "./semantic-corpus.mjs";

const BENCH_DIRECTORY = dirname(fileURLToPath(import.meta.url));

export function parseSemanticCss(css, side, { allowPropertyResources = false, allowSelectorLists = false } = {}) {
  const stylesheet = parse(css, { context: "stylesheet" });
  const rules = new Map();
  const resourceNames = new Set();
  const resources = [];

  for (const node of stylesheet.children) {
    if (node.type === "Comment") continue;
    if (node.type === "Atrule" && allowPropertyResources && node.name === "property") {
      const name = node.prelude ? generate(node.prelude) : "";
      const declarations = node.block ? [...node.block.children] : [];
      if (!name.startsWith("--") || declarations.length === 0 || declarations.some((declaration) => declaration.type !== "Declaration")) {
        throw new Error(`${side} emitted an invalid @property resource: ${generate(node)}`);
      }
      if (resourceNames.has(name)) throw new Error(`${side} emitted duplicate @property resource ${name}`);
      resourceNames.add(name);
      resources.push(generate(node));
      continue;
    }
    if (node.type !== "Rule") throw new Error(`${side} emitted non-flat CSS: ${node.type}`);
    const selectors = [...node.prelude.children];
    const classSelectors = selectors.map((selector) => {
      const parts = selector.type === "Selector" ? [...selector.children] : [];
      return parts.length === 1 && parts[0].type === "ClassSelector" ? parts[0] : undefined;
    });
    if ((!allowSelectorLists && selectors.length !== 1) || classSelectors.some((selector) => selector === undefined)) {
      throw new Error(`${side} emitted a non-class or compound selector: ${generate(node.prelude)}`);
    }
    const declarations = [...node.block.children];
    if (declarations.length !== 1 || declarations[0].type !== "Declaration") {
      throw new Error(`${side} must emit one declaration for ${generate(node.prelude)}`);
    }
    for (const classSelector of classSelectors) {
      const token = decodeCssIdentifier(classSelector.name);
      if (rules.has(token)) throw new Error(`${side} emitted duplicate selector ${token}`);
      rules.set(token, generate(declarations[0]));
    }
  }
  return { resources, rules };
}

export function parseSingleDeclarationClassRules(css, side) {
  return parseSemanticCss(css, side).rules;
}

function assertExactCoverage(rules, expected, side) {
  const expectedSet = new Set(expected);
  const missing = [...expectedSet].filter((token) => !rules.has(token));
  const extra = [...rules.keys()].filter((token) => !expectedSet.has(token));
  if (missing.length || extra.length || rules.size !== expectedSet.size) {
    throw new Error(`${side} semantic coverage failed: ${missing.length} missing, ${extra.length} extra, ${rules.size}/${expectedSet.size} rules`);
  }
}

async function loadEngines() {
  const [{ compile }, { transform }, { createGenerator }, { presetStandard }] = await Promise.all([import("@tailwindcss/node"), import("lightningcss"), import("../packages-engine/core/dist/index.js"), import("../packages-presets/preset-standard/dist/index.js")]);
  return { compile, createGenerator, presetStandard, transform };
}

function minify(transform, css) {
  return Buffer.from(transform({ code: Buffer.from(css), filename: "semantic-parity.css", minify: true }).code).toString();
}

export async function validateSemanticParity(manifest, engines) {
  manifest ??= await loadSemanticCorpusManifest();
  engines ??= await loadEngines();
  const teaGenerator = await engines.createGenerator({ presets: [engines.presetStandard({ compileClass: false, preflight: false })] });
  const tailwindCompiler = await engines.compile('@import "tailwindcss/utilities.css";', { base: BENCH_DIRECTORY, onDependency() {} });
  const teaTokens = manifest.pairs.map((pair) => pair.tea);
  const tailwindTokens = manifest.pairs.map((pair) => pair.tailwind);
  const teaRaw = (await teaGenerator.generate(teaTokens, { preflights: false, safelist: false })).css;
  const tailwindRaw = tailwindCompiler.build(tailwindTokens);

  const teaParsed = parseSemanticCss(teaRaw, "TeaCSS", { allowPropertyResources: true });
  const tailwindParsed = parseSemanticCss(tailwindRaw, "Tailwind", { allowPropertyResources: true });
  assertExactCoverage(teaParsed.rules, teaTokens, "TeaCSS");
  assertExactCoverage(tailwindParsed.rules, tailwindTokens, "Tailwind");

  const expectedCss = manifest.pairs.map((pair, index) => `.expected-${index}{${pair.declaration}}`).join("");
  const expectedRules = parseSemanticCss(minify(engines.transform, expectedCss), "expected declarations", { allowSelectorLists: true }).rules;
  const teaCanonical = parseSemanticCss(minify(engines.transform, teaRaw), "TeaCSS canonical output", {
    allowPropertyResources: true,
    allowSelectorLists: true,
  }).rules;
  const tailwindCanonical = parseSemanticCss(minify(engines.transform, tailwindRaw), "Tailwind canonical output", {
    allowPropertyResources: true,
    allowSelectorLists: true,
  }).rules;
  const failures = [];

  for (const [index, pair] of manifest.pairs.entries()) {
    const expected = expectedRules.get(`expected-${index}`);
    if (teaCanonical.get(pair.tea) !== expected) failures.push(`TeaCSS ${pair.tea}: expected ${expected}, received ${teaCanonical.get(pair.tea)}`);
    if (tailwindCanonical.get(pair.tailwind) !== expected) failures.push(`Tailwind ${pair.tailwind}: expected ${expected}, received ${tailwindCanonical.get(pair.tailwind)}`);
  }
  if (failures.length) throw new Error(`semantic declaration parity failed (${failures.length}):\n${failures.slice(0, 20).join("\n")}`);

  return {
    pairs: manifest.pairs.length,
    tailwindResources: tailwindParsed.resources,
    tailwindRules: tailwindParsed.rules.size,
    teaResources: teaParsed.resources,
    teaRules: teaParsed.rules.size,
  };
}

async function main() {
  const result = await validateSemanticParity();
  process.stdout.write(
    `semantic parity valid: ${result.pairs} pairs, TeaCSS ${result.teaRules} rules + ${result.teaResources.length} resources, Tailwind ${result.tailwindRules} rules + ${result.tailwindResources.length} resources\n`,
  );
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
