import { describe, expect, it } from "bun:test";
import { assertHmrPresetLoadingParity, assertVitePresetLoadingParity } from "./preset-loading-parity.mjs";

const HMR_PRESET_SHA256 = "b".repeat(64);
const PRESET_SHA256 = "a".repeat(64);
const CLASS_SELECTOR_SHA256 = "c".repeat(64);
const CSS_SHA256 = "d".repeat(64);
const OUTPUT_SHA256 = "e".repeat(64);
const CORPUS_SHA256 = "f".repeat(64);

function viteValidation() {
  return {
    coverage: { actualCount: 2, complete: true, expectedCount: 2, extra: [], missing: [] },
    declarations: { declarations: 2 },
    output: {
      byType: { css: { brotliBytes: 8, fileCount: 1, gzipBytes: 10, rawBytes: 20 } },
      css: { classSelectorCount: 2, classSelectorSha256: CLASS_SELECTOR_SHA256, declarationCount: 2, ruleCount: 2, sha256: CSS_SHA256 },
      sha256: OUTPUT_SHA256,
      total: { fileCount: 3, rawBytes: 120 },
    },
  };
}

function viteReport(loading) {
  return {
    corpus: { fileCount: 1, occurrenceCount: 2, sha256: CORPUS_SHA256, uniqueCount: 2 },
    scenario: "native-literal",
    teacssPresets: {
      normalized: { loading, sourceSha256: PRESET_SHA256 },
    },
    results: {
      normalized: {
        validation: {
          tailwind: viteValidation(),
          teacss: viteValidation(),
        },
      },
    },
  };
}

function hmrReport(loading) {
  const validation = { classTargetCount: 1, declarations: 2, fileCount: 1, occurrenceCount: 2, uniqueCount: 2 };
  return {
    corpus: { fileCount: 1, occurrenceCount: 2, sha256: CORPUS_SHA256, uniqueCount: 2 },
    mode: "normalized",
    protocol: { measuredRuns: 1 },
    teacssPreset: { loading, sourceSha256: HMR_PRESET_SHA256 },
    results: {
      config: {
        samples: {
          tailwind: [{ finalValidation: validation, generatedRulePresent: true, initialValidation: validation }],
          teacss: [{ finalValidation: validation, generatedRulePresent: true, initialValidation: validation }],
        },
      },
    },
  };
}

describe("preset-loading parity", () => {
  it("accepts byte-identical presets and equivalent Vite CSS validation", () => {
    expect(assertVitePresetLoadingParity({ bare: viteReport("bare-package-preset"), label: "native", local: viteReport("local-preset") })).toEqual({ modes: ["normalized"], sourceSha256ByMode: { normalized: PRESET_SHA256 } });
  });

  it("rejects a Vite CSS difference before comparing timings", () => {
    const local = viteReport("local-preset");
    local.results.normalized.validation.teacss.output.css.sha256 = "f".repeat(64);

    expect(() => assertVitePresetLoadingParity({ bare: viteReport("bare-package-preset"), label: "native", local })).toThrow("CSS validation differs");
  });

  it("rejects different preset source bytes", () => {
    const local = viteReport("local-preset");
    local.teacssPresets.normalized.sourceSha256 = "c".repeat(64);

    expect(() => assertVitePresetLoadingParity({ bare: viteReport("bare-package-preset"), label: "native", local })).toThrow("preset source hash differs");
  });

  it("rejects missing Vite workload identity even when both reports omit it", () => {
    const missingScenarioBare = viteReport("bare-package-preset");
    const missingScenarioLocal = viteReport("local-preset");
    delete missingScenarioBare.scenario;
    delete missingScenarioLocal.scenario;
    expect(() => assertVitePresetLoadingParity({ bare: missingScenarioBare, label: "native", local: missingScenarioLocal })).toThrow("missing a valid scenario");

    const missingCorpusBare = viteReport("bare-package-preset");
    const missingCorpusLocal = viteReport("local-preset");
    delete missingCorpusBare.corpus;
    delete missingCorpusLocal.corpus;
    expect(() => assertVitePresetLoadingParity({ bare: missingCorpusBare, label: "native", local: missingCorpusLocal })).toThrow("missing a valid corpus manifest");
  });

  it("rejects missing Vite correctness evidence instead of equating absent values", () => {
    const missingValidation = viteReport("local-preset");
    delete missingValidation.results.normalized.validation.teacss;
    expect(() => assertVitePresetLoadingParity({ bare: viteReport("bare-package-preset"), label: "native", local: missingValidation })).toThrow("missing local validation");

    const missingOutput = viteReport("local-preset");
    delete missingOutput.results.normalized.validation.teacss.output.sha256;
    expect(() => assertVitePresetLoadingParity({ bare: viteReport("bare-package-preset"), label: "native", local: missingOutput })).toThrow("missing output hash");

    const missingCoverage = viteReport("local-preset");
    delete missingCoverage.results.normalized.validation.teacss.coverage;
    expect(() => assertVitePresetLoadingParity({ bare: viteReport("bare-package-preset"), label: "native", local: missingCoverage })).toThrow("missing selector coverage");

    const missingDeclarations = viteReport("local-preset");
    delete missingDeclarations.results.normalized.validation.teacss.declarations;
    expect(() => assertVitePresetLoadingParity({ bare: viteReport("bare-package-preset"), label: "native", local: missingDeclarations })).toThrow("missing declaration validation");
  });

  it("rejects empty or internally inconsistent Vite correctness evidence", () => {
    const emptyCoverageBare = viteReport("bare-package-preset");
    const emptyCoverageLocal = viteReport("local-preset");
    emptyCoverageBare.results.normalized.validation.teacss.coverage = {};
    emptyCoverageLocal.results.normalized.validation.teacss.coverage = {};
    expect(() => assertVitePresetLoadingParity({ bare: emptyCoverageBare, label: "native", local: emptyCoverageLocal })).toThrow("invalid selector coverage");

    const emptyDeclarationsBare = viteReport("bare-package-preset");
    const emptyDeclarationsLocal = viteReport("local-preset");
    emptyDeclarationsBare.results.normalized.validation.tailwind.declarations = {};
    emptyDeclarationsLocal.results.normalized.validation.tailwind.declarations = {};
    expect(() => assertVitePresetLoadingParity({ bare: emptyDeclarationsBare, label: "native", local: emptyDeclarationsLocal })).toThrow("invalid declaration validation");

    const invalidOutputBare = viteReport("bare-package-preset");
    const invalidOutputLocal = viteReport("local-preset");
    invalidOutputBare.results.normalized.validation.teacss.output.byType.css = {};
    invalidOutputLocal.results.normalized.validation.teacss.output.byType.css = {};
    expect(() => assertVitePresetLoadingParity({ bare: invalidOutputBare, label: "native", local: invalidOutputLocal })).toThrow("invalid CSS output metrics");

    const incompleteBare = viteReport("bare-package-preset");
    const incompleteLocal = viteReport("local-preset");
    incompleteBare.results.normalized.validation.teacss.coverage.complete = false;
    incompleteLocal.results.normalized.validation.teacss.coverage.complete = false;
    expect(() => assertVitePresetLoadingParity({ bare: incompleteBare, label: "native", local: incompleteLocal })).toThrow("incomplete selector coverage");
  });

  it("accepts HMR variants only when live coverage and declaration validation match", () => {
    expect(assertHmrPresetLoadingParity({ bare: hmrReport("bare-package-preset"), label: "normalized", local: hmrReport("local-preset") })).toEqual({ mode: "normalized", sourceSha256: HMR_PRESET_SHA256 });

    const local = hmrReport("local-preset");
    local.results.config.samples.teacss[0].finalValidation.classTargetCount = 2;
    expect(() => assertHmrPresetLoadingParity({ bare: hmrReport("bare-package-preset"), label: "normalized", local })).toThrow("live validation differs");

    const missing = hmrReport("local-preset");
    delete missing.results.config.samples.teacss[0].finalValidation;
    expect(() => assertHmrPresetLoadingParity({ bare: hmrReport("bare-package-preset"), label: "normalized", local: missing })).toThrow("missing initial/final live validation");
  });

  it("rejects empty or corpus-inconsistent HMR live validation", () => {
    const emptyBare = hmrReport("bare-package-preset");
    const emptyLocal = hmrReport("local-preset");
    emptyBare.results.config.samples.teacss[0].initialValidation = {};
    emptyBare.results.config.samples.teacss[0].finalValidation = {};
    emptyLocal.results.config.samples.teacss[0].initialValidation = {};
    emptyLocal.results.config.samples.teacss[0].finalValidation = {};
    expect(() => assertHmrPresetLoadingParity({ bare: emptyBare, label: "normalized", local: emptyLocal })).toThrow("invalid classTargetCount");

    const wrongCorpusBare = hmrReport("bare-package-preset");
    const wrongCorpusLocal = hmrReport("local-preset");
    wrongCorpusBare.results.config.samples.tailwind[0].initialValidation.occurrenceCount = 1;
    wrongCorpusLocal.results.config.samples.tailwind[0].initialValidation.occurrenceCount = 1;
    expect(() => assertHmrPresetLoadingParity({ bare: wrongCorpusBare, label: "normalized", local: wrongCorpusLocal })).toThrow("does not match corpus occurrenceCount");

    const missingModeBare = hmrReport("bare-package-preset");
    const missingModeLocal = hmrReport("local-preset");
    delete missingModeBare.mode;
    delete missingModeLocal.mode;
    expect(() => assertHmrPresetLoadingParity({ bare: missingModeBare, label: "normalized", local: missingModeLocal })).toThrow("missing a valid mode");
  });

  it("rejects HMR reports that omit measured samples or config-generation proof", () => {
    const missingSamplesBare = hmrReport("bare-package-preset");
    const missingSamplesLocal = hmrReport("local-preset");
    missingSamplesBare.results.config.samples.teacss = [];
    missingSamplesLocal.results.config.samples.teacss = [];
    expect(() => assertHmrPresetLoadingParity({ bare: missingSamplesBare, label: "normalized", local: missingSamplesLocal })).toThrow("sample count does not match measuredRuns");

    const missingGenerationBare = hmrReport("bare-package-preset");
    const missingGenerationLocal = hmrReport("local-preset");
    delete missingGenerationBare.results.config.samples.teacss[0].generatedRulePresent;
    delete missingGenerationLocal.results.config.samples.teacss[0].generatedRulePresent;
    expect(() => assertHmrPresetLoadingParity({ bare: missingGenerationBare, label: "normalized", local: missingGenerationLocal })).toThrow("did not prove the config-generated rule");

    const mismatchedRunsBare = hmrReport("bare-package-preset");
    const mismatchedRunsLocal = hmrReport("local-preset");
    mismatchedRunsLocal.protocol.measuredRuns = 2;
    mismatchedRunsLocal.results.config.samples.tailwind.push(structuredClone(mismatchedRunsLocal.results.config.samples.tailwind[0]));
    mismatchedRunsLocal.results.config.samples.teacss.push(structuredClone(mismatchedRunsLocal.results.config.samples.teacss[0]));
    expect(() => assertHmrPresetLoadingParity({ bare: mismatchedRunsBare, label: "normalized", local: mismatchedRunsLocal })).toThrow("bare/local measuredRuns differ");
  });
});
