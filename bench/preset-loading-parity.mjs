import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { runViteBenchmark } from "./vite-bench.mjs";

const SIDES = ["tailwind", "teacss"];
const HMR_MODES = ["defaults", "normalized"];
const VITE_SCENARIOS = ["native-literal", "semantic-direct"];
const SHA256_PATTERN = /^[a-f0-9]{64}$/;

function assertEqual(actual, expected, message) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(message);
}

function assertLoading(metadata, expected, label) {
  if (metadata?.loading !== expected) {
    throw new Error(`${label} must report ${expected}; received ${metadata?.loading ?? "missing"}`);
  }
  if (!SHA256_PATTERN.test(metadata.sourceSha256 ?? "")) {
    throw new Error(`${label} is missing a preset source hash`);
  }
}

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function requireCorpusManifest(corpus, label) {
  if (!corpus || typeof corpus !== "object" || !isPositiveInteger(corpus.fileCount) || !isPositiveInteger(corpus.occurrenceCount) || !isPositiveInteger(corpus.uniqueCount) || corpus.fileCount > corpus.occurrenceCount || corpus.uniqueCount > corpus.occurrenceCount || !SHA256_PATTERN.test(corpus.sha256 ?? "")) {
    throw new Error(`${label} is missing a valid corpus manifest`);
  }
  return corpus;
}

export function requireViteValidation(validation, corpus, label, variant) {
  if (!validation || typeof validation !== "object") throw new Error(`${label} is missing ${variant} validation`);
  if (!SHA256_PATTERN.test(validation.output?.sha256 ?? "")) throw new Error(`${label} ${variant} validation is missing output hash`);
  if (!SHA256_PATTERN.test(validation.output?.css?.sha256 ?? "")) throw new Error(`${label} ${variant} validation is missing CSS hash`);
  if (!validation.coverage || typeof validation.coverage !== "object") throw new Error(`${label} ${variant} validation is missing selector coverage`);
  if (!validation.declarations || typeof validation.declarations !== "object") throw new Error(`${label} ${variant} validation is missing declaration validation`);

  const coverage = validation.coverage;
  if (!isPositiveInteger(coverage.actualCount) || !isPositiveInteger(coverage.expectedCount) || coverage.expectedCount !== corpus.uniqueCount || coverage.actualCount < coverage.expectedCount || !Array.isArray(coverage.extra) || !Array.isArray(coverage.missing)) {
    throw new Error(`${label} ${variant} validation has invalid selector coverage`);
  }
  if (coverage.complete !== true || coverage.missing.length !== 0) {
    throw new Error(`${label} ${variant} validation has incomplete selector coverage`);
  }
  if (coverage.actualCount !== coverage.expectedCount + coverage.extra.length) {
    throw new Error(`${label} ${variant} validation has inconsistent selector coverage counts`);
  }

  if (!isPositiveInteger(validation.declarations.declarations) || validation.declarations.declarations !== coverage.expectedCount) {
    throw new Error(`${label} ${variant} validation has invalid declaration validation`);
  }

  const css = validation.output.css;
  const cssBytes = validation.output.byType?.css;
  if (
    !SHA256_PATTERN.test(css.classSelectorSha256 ?? "") ||
    !isPositiveInteger(css.classSelectorCount) ||
    css.classSelectorCount !== coverage.actualCount ||
    !isPositiveInteger(css.declarationCount) ||
    css.declarationCount < validation.declarations.declarations ||
    !isPositiveInteger(css.ruleCount) ||
    !isPositiveInteger(cssBytes?.brotliBytes) ||
    !isPositiveInteger(cssBytes?.fileCount) ||
    !isPositiveInteger(cssBytes?.gzipBytes) ||
    !isPositiveInteger(cssBytes?.rawBytes)
  ) {
    throw new Error(`${label} ${variant} validation has invalid CSS output metrics`);
  }
  if (!isPositiveInteger(validation.output.total?.fileCount) || !isPositiveInteger(validation.output.total?.rawBytes) || validation.output.total.rawBytes < cssBytes.rawBytes) {
    throw new Error(`${label} ${variant} validation has invalid total output metrics`);
  }
  return validation;
}

export function assertVitePresetLoadingParity({ bare, label = "Vite", local }) {
  if (typeof bare?.scenario !== "string" || bare.scenario.length === 0) throw new Error(`${label} bare report is missing a valid scenario`);
  if (typeof local?.scenario !== "string" || local.scenario.length === 0) throw new Error(`${label} local report is missing a valid scenario`);
  const bareCorpus = requireCorpusManifest(bare?.corpus, `${label} bare report`);
  requireCorpusManifest(local?.corpus, `${label} local report`);
  assertEqual(local?.corpus, bare?.corpus, `${label} bare/local corpus differs`);
  assertEqual(local?.scenario, bare?.scenario, `${label} bare/local scenario differs`);
  const modes = Object.keys(bare?.results ?? {}).toSorted();
  assertEqual(Object.keys(local?.results ?? {}).toSorted(), modes, `${label} bare/local modes differ`);
  if (modes.length === 0) throw new Error(`${label} has no Vite modes to validate`);

  const sourceSha256ByMode = {};
  for (const mode of modes) {
    const barePreset = bare.teacssPresets?.[mode];
    const localPreset = local.teacssPresets?.[mode];
    assertLoading(barePreset, "bare-package-preset", `${label}/${mode} bare preset`);
    assertLoading(localPreset, "local-preset", `${label}/${mode} local preset`);
    if (barePreset.sourceSha256 !== localPreset.sourceSha256) {
      throw new Error(`${label}/${mode} preset source hash differs between bare and local loading`);
    }
    sourceSha256ByMode[mode] = barePreset.sourceSha256;

    for (const side of SIDES) {
      const bareValidation = requireViteValidation(bare.results[mode]?.validation?.[side], bareCorpus, `${label}/${mode}/${side}`, "bare");
      const localValidation = requireViteValidation(local.results[mode]?.validation?.[side], bareCorpus, `${label}/${mode}/${side}`, "local");
      assertEqual(localValidation?.output?.sha256, bareValidation?.output?.sha256, `${label}/${mode}/${side} output hash differs between bare and local loading`);
      assertEqual(localValidation?.output?.css, bareValidation?.output?.css, `${label}/${mode}/${side} CSS validation differs between bare and local loading`);
      assertEqual(localValidation?.coverage, bareValidation?.coverage, `${label}/${mode}/${side} selector coverage differs between bare and local loading`);
      assertEqual(localValidation?.declarations, bareValidation?.declarations, `${label}/${mode}/${side} declaration validation differs between bare and local loading`);
    }
  }

  return { modes, sourceSha256ByMode };
}

export function requireHmrValidation(validation, corpus, label) {
  if (!validation || typeof validation !== "object") throw new Error(`${label} is missing live validation`);
  for (const name of ["classTargetCount", "declarations", "fileCount", "occurrenceCount", "uniqueCount"]) {
    if (!isPositiveInteger(validation[name])) throw new Error(`${label} has invalid ${name}`);
  }
  for (const name of ["fileCount", "occurrenceCount", "uniqueCount"]) {
    if (validation[name] !== corpus[name]) throw new Error(`${label} ${name} does not match corpus ${name}`);
  }
  if (validation.declarations !== corpus.uniqueCount) throw new Error(`${label} declarations do not match corpus uniqueCount`);
  if (validation.classTargetCount > corpus.occurrenceCount) throw new Error(`${label} classTargetCount exceeds corpus occurrenceCount`);
  return validation;
}

function liveValidations(report, side, label) {
  const measuredRuns = report?.protocol?.measuredRuns;
  if (!isPositiveInteger(measuredRuns)) throw new Error(`${label} has invalid measuredRuns`);
  const samples = report?.results?.config?.samples?.[side];
  if (!Array.isArray(samples) || samples.length !== measuredRuns) {
    throw new Error(`${label}/${side} config sample count does not match measuredRuns: expected ${measuredRuns}, received ${Array.isArray(samples) ? samples.length : "missing"}`);
  }
  return samples.map((sample, index) => {
    if (!sample.initialValidation || typeof sample.initialValidation !== "object" || !sample.finalValidation || typeof sample.finalValidation !== "object") {
      throw new Error(`HMR/${side} config sample ${index + 1} is missing initial/final live validation`);
    }
    if (sample.generatedRulePresent !== true) {
      throw new Error(`${label}/${side} config sample ${index + 1} did not prove the config-generated rule`);
    }
    return {
      finalValidation: requireHmrValidation(sample.finalValidation, report.corpus, `${label}/${side} config sample ${index + 1} final validation`),
      generatedRulePresent: sample.generatedRulePresent,
      initialValidation: requireHmrValidation(sample.initialValidation, report.corpus, `${label}/${side} config sample ${index + 1} initial validation`),
    };
  });
}

export function assertHmrPresetLoadingParity({ bare, label = "HMR", local }) {
  if (!HMR_MODES.includes(bare?.mode)) throw new Error(`${label} bare report is missing a valid mode`);
  if (!HMR_MODES.includes(local?.mode)) throw new Error(`${label} local report is missing a valid mode`);
  requireCorpusManifest(bare?.corpus, `${label} bare report`);
  requireCorpusManifest(local?.corpus, `${label} local report`);
  assertEqual(local?.corpus, bare?.corpus, `${label} bare/local corpus differs`);
  assertEqual(local?.mode, bare?.mode, `${label} bare/local mode differs`);
  if (!isPositiveInteger(bare?.protocol?.measuredRuns) || !isPositiveInteger(local?.protocol?.measuredRuns)) {
    throw new Error(`${label} bare/local reports have invalid measuredRuns`);
  }
  assertEqual(local.protocol.measuredRuns, bare.protocol.measuredRuns, `${label} bare/local measuredRuns differ`);
  assertLoading(bare?.teacssPreset, "bare-package-preset", `${label} bare preset`);
  assertLoading(local?.teacssPreset, "local-preset", `${label} local preset`);
  if (bare.teacssPreset.sourceSha256 !== local.teacssPreset.sourceSha256) {
    throw new Error(`${label} preset source hash differs between bare and local loading`);
  }

  for (const side of SIDES) {
    const bareValidation = liveValidations(bare, side, `${label}/bare`);
    const localValidation = liveValidations(local, side, `${label}/local`);
    assertEqual(localValidation, bareValidation, `${label}/${side} initial/final live validation differs between bare and local loading`);
  }

  return { mode: bare.mode, sourceSha256: bare.teacssPreset.sourceSha256 };
}

export async function validatePresetLoadingParity() {
  const results = {};
  for (const scenario of VITE_SCENARIOS) {
    const bare = await runViteBenchmark({ mode: "both", presetLoading: "bare-package-preset", scenario, validateOnly: true });
    const local = await runViteBenchmark({ mode: "both", presetLoading: "local-preset", scenario, validateOnly: true });
    results[scenario] = assertVitePresetLoadingParity({ bare, label: scenario, local });
  }
  return results;
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  validatePresetLoadingParity()
    .then((result) => process.stdout.write(`${JSON.stringify(result, null, 2)}\n`))
    .catch((error) => {
      process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
      process.exitCode = 1;
    });
}
