import { afterEach, describe, expect, it } from "bun:test";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAppCorpus } from "./app-corpus.mjs";
import { prepareAppFixtures, renderComponentModule } from "./app-fixtures.mjs";

let temporaryRoot;

afterEach(async () => {
  if (temporaryRoot) await rm(temporaryRoot, { force: true, recursive: true });
  temporaryRoot = undefined;
});

describe("application benchmark fixtures", () => {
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
    expect(teacssMain.includes('import "./index.css";')).toEqual(true);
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
});
