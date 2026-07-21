import { afterEach, describe, expect, it } from "bun:test";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAppCorpus } from "./app-corpus.mjs";
import { auditGeneratedFixtureCorpus, createPresetTransformDiskCacheMeasurementProtocol, prepareAppFixtures, presetTransformDiskCacheEntryCount, presetTransformDiskCacheProtocol, renderComponentModule } from "./app-fixtures.mjs";

let temporaryRoot;

afterEach(async () => {
  if (temporaryRoot) await rm(temporaryRoot, { force: true, recursive: true });
  temporaryRoot = undefined;
});

describe("application benchmark fixtures", () => {
  it("labels local preset disk-cache state without calling an inherited cache cold", () => {
    expect(presetTransformDiskCacheProtocol("bare-package-preset", {})).toEqual({ applicable: false, controlled: true, state: "not-applicable" });
    expect(presetTransformDiskCacheProtocol("local-preset", { TEACSS_PRESET_TRANSFORM_CACHE: "false" })).toEqual({ applicable: true, controlled: true, environment: "TEACSS_PRESET_TRANSFORM_CACHE=false", state: "disabled" });
    expect(presetTransformDiskCacheProtocol("local-preset", {})).toEqual({ applicable: true, controlled: false, environment: "TEACSS_PRESET_TRANSFORM_CACHE=<default-enabled>", state: "enabled-uncontrolled" });
    expect(presetTransformDiskCacheProtocol("local-preset", { TEACSS_PRESET_TRANSFORM_CACHE: "true" })).toEqual({ applicable: true, controlled: false, environment: "TEACSS_PRESET_TRANSFORM_CACHE=true", state: "enabled-uncontrolled" });
  });

  it("promotes only an observed empty-cache prime to warm-prime", () => {
    expect(
      createPresetTransformDiskCacheMeasurementProtocol({
        cacheEntriesAfterPreparation: 2,
        cacheEntriesBeforePreparation: 0,
        environment: {},
        measurementsRun: true,
        preparation: "correctness-validation",
        presetLoading: "local-preset",
      }),
    ).toEqual({
      applicable: true,
      cacheEntriesAfterPreparation: 2,
      cacheEntriesBeforePreparation: 0,
      controlled: true,
      environment: "TEACSS_PRESET_TRANSFORM_CACHE=<default-enabled>",
      fixtureCache: "isolated",
      measurement: "warm-prime",
      preparation: "correctness-validation",
      scope: "local-preset-transform-disk-cache",
      state: "warm-prime",
    });
    expect(
      createPresetTransformDiskCacheMeasurementProtocol({
        cacheEntriesAfterPreparation: 0,
        cacheEntriesBeforePreparation: 0,
        environment: { TEACSS_PRESET_TRANSFORM_CACHE: "false" },
        measurementsRun: true,
        preparation: "correctness-validation",
        presetLoading: "local-preset",
      }),
    ).toEqual({
      applicable: true,
      cacheEntriesAfterPreparation: 0,
      cacheEntriesBeforePreparation: 0,
      controlled: true,
      environment: "TEACSS_PRESET_TRANSFORM_CACHE=false",
      fixtureCache: "isolated",
      measurement: "disabled",
      preparation: "correctness-validation",
      scope: "local-preset-transform-disk-cache",
      state: "disabled",
    });
  });

  it("rejects inherited, unprimed, and cache-writing disabled states", () => {
    const input = { cacheEntriesAfterPreparation: 1, cacheEntriesBeforePreparation: 1, environment: {}, measurementsRun: true, preparation: "validation", presetLoading: "local-preset" };
    expect(() => createPresetTransformDiskCacheMeasurementProtocol(input)).toThrow("must start empty");
    expect(() => createPresetTransformDiskCacheMeasurementProtocol({ ...input, cacheEntriesBeforePreparation: 0, cacheEntriesAfterPreparation: 0 })).toThrow("did not prime");
    expect(() => createPresetTransformDiskCacheMeasurementProtocol({ ...input, cacheEntriesBeforePreparation: 0, environment: { TEACSS_PRESET_TRANSFORM_CACHE: "false" } })).toThrow("disabled cache wrote");
  });

  it("renders static equivalent TSX modules for both utility syntaxes", () => {
    const corpus = createAppCorpus({ fileCount: 1, occurrenceCount: 4, uniqueCount: 4 });
    const tailwind = renderComponentModule("tailwind", 0, corpus.files[0]);
    const teacss = renderComponentModule("teacss", 0, corpus.files[0]);

    expect(tailwind.includes('className="p-[1px] px-[1px] py-[1px] pt-[1px]"')).toEqual(true);
    expect(teacss.includes('className="p:[1px] p-a:[1px] p-c:[1px] p-t:[1px]"')).toEqual(true);
    expect(tailwind.includes("${")).toEqual(false);
    expect(teacss.includes("${")).toEqual(false);
    expect(tailwind.match(/<article/g)?.length).toEqual(teacss.match(/<article/g)?.length);
  });

  it("materializes mirrored fixtures with an auditable manifest", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-app-fixtures-"));
    const corpus = createAppCorpus({ fileCount: 3, occurrenceCount: 10, uniqueCount: 4 });
    const prepared = await prepareAppFixtures({ corpus, fixtureRoot: temporaryRoot, mode: "normalized" });

    const tailwindModules = await readdir(join(prepared.tailwind.root, "src", "generated"));
    const teacssModules = await readdir(join(prepared.teacss.root, "src", "generated"));
    const tailwindManifest = JSON.parse(await readFile(prepared.tailwind.manifestPath, "utf8"));
    const teacssManifest = JSON.parse(await readFile(prepared.teacss.manifestPath, "utf8"));
    const tailwindCss = await readFile(join(prepared.tailwind.root, "src", "index.css"), "utf8");
    const teacssCss = await readFile(join(prepared.teacss.root, "src", "index.css"), "utf8");
    const teacssPreset = await readFile(join(prepared.teacss.root, "benchmark-preset.mjs"), "utf8");
    const tailwindApp = await readFile(join(prepared.tailwind.root, "src", "app.tsx"), "utf8");
    const teacssApp = await readFile(join(prepared.teacss.root, "src", "app.tsx"), "utf8");
    const tailwindMain = await readFile(join(prepared.tailwind.root, "src", "main.tsx"), "utf8");
    const teacssMain = await readFile(join(prepared.teacss.root, "src", "main.tsx"), "utf8");

    expect(tailwindModules.filter((name) => /^module-\d{4}\.tsx$/.test(name)).length).toEqual(3);
    expect(teacssModules.filter((name) => /^module-\d{4}\.tsx$/.test(name)).length).toEqual(3);
    expect(tailwindManifest).toEqual(teacssManifest);
    expect(tailwindManifest.corpus).toEqual(corpus.manifest);
    expect(tailwindManifest.fixtureVersion).toEqual(2);
    expect(prepared.tailwind.sourceAudit).toEqual({ classTargetCount: 3, fileCount: 3, occurrenceCount: 10, sha256: prepared.tailwind.sourceAudit.sha256, uniqueCount: 4 });
    expect(prepared.teacss.sourceAudit).toEqual({ classTargetCount: 3, fileCount: 3, occurrenceCount: 10, sha256: prepared.teacss.sourceAudit.sha256, uniqueCount: 4 });
    expect(prepared.tailwind.sourceAudit.sha256 === prepared.teacss.sourceAudit.sha256).toEqual(false);
    expect(tailwindCss.includes('@import "tailwindcss/utilities.css" source(none);')).toEqual(true);
    expect(tailwindCss.includes('@source "./generated/**/*.tsx";')).toEqual(true);
    expect(teacssCss.includes('@preset "../benchmark-preset.mjs";')).toEqual(true);
    expect(teacssCss.includes('@source "./generated/**/*.tsx";')).toEqual(true);
    expect(teacssPreset.includes("presetStandard({ compileClass: false, preflight: false })")).toEqual(true);
    expect(teacssPreset.includes("preflights: [],")).toEqual(true);
    expect(teacssPreset.includes("safelist: [],")).toEqual(true);
    expect(teacssPreset.includes("content:")).toEqual(true);
    expect(teacssPreset.includes("pipeline:")).toEqual(true);
    expect(tailwindApp).toEqual(teacssApp);
    expect(teacssApp.includes("data-browser-benchmark-lcp")).toEqual(true);
    expect(tailwindMain.includes('import "./index.css";')).toEqual(true);
    expect(teacssMain.includes('import "virtual:teacss.css";')).toEqual(true);
    expect(teacssMain.includes('import "./index.css";')).toEqual(false);
    expect(teacssMain.indexOf('import "virtual:teacss.css";') < teacssMain.indexOf('import "./base.css";')).toEqual(true);

    const defaults = await prepareAppFixtures({ corpus, fixtureRoot: temporaryRoot, mode: "defaults" });
    const defaultTeacssCss = await readFile(join(defaults.teacss.root, "src", "index.css"), "utf8");
    const defaultTeacssPreset = await readFile(join(defaults.teacss.root, "benchmark-preset.mjs"), "utf8");
    expect(defaultTeacssCss.includes('@preset "../benchmark-preset.mjs";')).toEqual(true);
    expect(defaultTeacssPreset.includes("presetStandard();")).toEqual(true);
    expect(defaultTeacssPreset.includes("preflights: [],")).toEqual(false);
    expect(defaultTeacssPreset.includes("safelist: [],")).toEqual(false);
    expect(defaultTeacssPreset.includes("pipeline:")).toEqual(true);
  });

  it("rejects a generated fixture whose class order changes without changing its manifest", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-app-fixture-audit-"));
    const corpus = createAppCorpus({ fileCount: 1, occurrenceCount: 4, uniqueCount: 4 });
    const prepared = await prepareAppFixtures({ corpus, fixtureRoot: temporaryRoot, mode: "normalized" });
    const generatedRoot = join(prepared.teacss.root, "src", "generated");
    const modulePath = join(generatedRoot, "module-0000.tsx");
    const source = await readFile(modulePath, "utf8");

    await writeFile(modulePath, source.replace("p:[1px] p-a:[1px]", "p-a:[1px] p:[1px]"));

    await expect(auditGeneratedFixtureCorpus({ corpus, generatedRoot, side: "teacss" })).rejects.toThrow("class sequence mismatch");
  });

  it("materializes byte-identical local and bare-package TeaCSS presets", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-app-preset-loading-"));
    const corpus = createAppCorpus({ fileCount: 1, occurrenceCount: 4, uniqueCount: 4 });
    const local = await prepareAppFixtures({ corpus, fixtureRoot: join(temporaryRoot, "local"), mode: "normalized", presetLoading: "local-preset" });
    const bare = await prepareAppFixtures({ corpus, fixtureRoot: join(temporaryRoot, "bare"), mode: "normalized", presetLoading: "bare-package-preset" });

    const localSource = await readFile(join(local.teacss.root, "benchmark-preset.mjs"), "utf8");
    const barePackageRoot = join(bare.teacss.root, "node_modules", "@teacss-bench", "preset");
    const bareSource = await readFile(join(barePackageRoot, "index.mjs"), "utf8");
    const barePackage = JSON.parse(await readFile(join(barePackageRoot, "package.json"), "utf8"));
    const localCss = await readFile(join(local.teacss.root, "src", "index.css"), "utf8");
    const bareCss = await readFile(join(bare.teacss.root, "src", "index.css"), "utf8");

    expect(await readdir(join(local.teacss.root, "node_modules"))).toEqual([]);
    expect(await presetTransformDiskCacheEntryCount(local.teacss.root)).toEqual(0);
    expect(bareSource).toEqual(localSource);
    expect(localCss).toContain('@preset "../benchmark-preset.mjs";');
    expect(bareCss).toContain('@preset "@teacss-bench/preset";');
    expect(barePackage).toEqual({ exports: "./index.mjs", name: "@teacss-bench/preset", private: true, type: "module" });
    expect(local.manifest.teacssPreset.loading).toEqual("local-preset");
    expect(local.manifest.teacssPreset.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(bare.manifest.teacssPreset).toEqual({ loading: "bare-package-preset", sourceSha256: local.manifest.teacssPreset.sourceSha256 });
  });

  it("materializes an explicit preset source for specialized benchmark fixtures", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-app-custom-preset-"));
    const corpus = createAppCorpus({ fileCount: 1, occurrenceCount: 1, uniqueCount: 1 });
    const source = "export default { rules: [] };\n";
    const prepared = await prepareAppFixtures({ corpus, fixtureRoot: temporaryRoot, mode: "defaults", presetLoading: "bare-package-preset", teacssPresetSource: source });

    const actual = await readFile(join(prepared.teacss.root, "node_modules", "@teacss-bench", "preset", "index.mjs"), "utf8");

    expect(actual).toEqual(source);
    expect(prepared.manifest.teacssPreset.loading).toEqual("bare-package-preset");
    expect(typeof prepared.manifest.teacssPreset.sourceSha256).toEqual("string");
  });

  it("rejects an unknown TeaCSS preset-loading strategy", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-app-preset-loading-invalid-"));
    const corpus = createAppCorpus({ fileCount: 1, occurrenceCount: 1, uniqueCount: 1 });

    await expect(prepareAppFixtures({ corpus, fixtureRoot: temporaryRoot, mode: "defaults", presetLoading: "unknown" })).rejects.toThrow("presetLoading must be bare-package-preset or local-preset");
  });
});
