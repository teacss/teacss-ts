import { describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { categories } from "../stories/standard/_vocab/categories.ts";
import metadata from "../stories/standard/_vocab/metadata.generated.json" with { type: "json" };
import tables from "../stories/standard/_vocab/tables.generated.ts";

const staleTypographyTokens = [...Array.from({ length: 9 }, (_, index) => `text-indent:${index + 1}x`), ...["tight", "dense", "basic", "loose", "spacy", "roomy"].map((value) => `line-height:${value}`), ...["packed", "snugly", "narrow", "spaced", "looser", "widest"].map((value) => `letter-spacing:${value}`)];
const globalKeywords = ["inherit", "initial", "revert", "revert-layer", "unset"];

function authoredTokens(category) {
  return categories[category].flatMap((group) => {
    const values = group.globals === true ? [...group.values, ...globalKeywords] : group.globals == null ? group.values : [...group.values, ...group.globals];
    return group.bare ? values : group.prefixes.flatMap((prefix) => values.map((value) => `${prefix}:${value}`));
  });
}

function groupFor(category, property) {
  return categories[category].find((group) => group.property === property);
}

function isolatedGeneratorSource(root) {
  const categoriesUrl = pathToFileURL(join(root, "stories/standard/_vocab/categories.ts")).href;
  const declsUrl = pathToFileURL(join(root, "stories/standard/_vocab/declsOf.ts")).href;
  return readFileSync(join(root, "scripts/gen-vocab.mjs"), "utf8").replace('from "../stories/standard/_vocab/categories.ts"', `from "${categoriesUrl}"`).replace('from "../stories/standard/_vocab/declsOf.ts"', `from "${declsUrl}"`);
}

describe("gen-vocab script", () => {
  it("deduplicates tokens within each property without dropping shared tokens from sibling properties", () => {
    const root = fileURLToPath(new URL("..", import.meta.url));
    const tempDir = mkdtempSync(join(root, "scripts/.tmp-gen-vocab-"));
    const tempScript = join(tempDir, "gen-vocab-property-scope.mjs");
    const source = isolatedGeneratorSource(root).replace(
      'const TABLES_DIR = "stories/standard/_vocab/tables.generated";',
      'for (const category of Object.keys(categories)) delete categories[category];\ncategories.gradients = [\n  { property: "background-gradient", prefixes: ["g-to"], values: ["top"] },\n  { property: "background-gradient", prefixes: ["g-to"], values: ["top"] },\n  { property: "border-gradient", prefixes: ["g-to"], values: ["top"] },\n  { property: "mask-gradient", prefixes: ["g-to"], values: ["top"] },\n];\ncategories.typography = [];\n\nconst TABLES_DIR = "stories/standard/_vocab/tables.generated";',
    );
    writeFileSync(tempScript, source);
    mkdirSync(join(tempDir, "stories/standard/typography"), { recursive: true });
    mkdirSync(join(tempDir, ".storybook"), { recursive: true });
    writeFileSync(join(tempDir, ".storybook/preview.tsx"), "const order = [\n  // gen:vocab standard categories:start\n  // gen:vocab standard categories:end\n];\n");

    try {
      const result = spawnSync("bun", [tempScript], { cwd: tempDir, encoding: "utf8" });
      const gradients = JSON.parse(readFileSync(join(tempDir, "stories/standard/_vocab/tables.generated/gradients.json"), "utf8"));

      expect({ status: result.status, stderr: result.stderr }).toEqual({ status: 0, stderr: "" });
      expect(gradients["background-gradient"]).toEqual([{ class: "g-to:top", css: "--T-g-linear:to top;" }]);
      expect(gradients["border-gradient"]).toEqual([{ class: "g-to:top", css: "--T-g-linear:to top;" }]);
      expect(gradients["mask-gradient"]).toEqual([{ class: "g-to:top", css: "--T-g-linear:to top;" }]);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("publishes shared gradient controls on every gradient surface page", () => {
    const sharedDirection = { class: "g-to:top", css: "--T-g-linear:to top;" };

    expect(tables.gradients["background-gradient"].find((row) => row.class === "g-to:top")).toEqual(sharedDirection);
    expect(tables.gradients["border-gradient"].find((row) => row.class === "g-to:top")).toEqual(sharedDirection);
    expect(tables.gradients["mask-gradient"].find((row) => row.class === "g-to:top")).toEqual(sharedDirection);
  });

  it("authors all five CSS-wide values for every border-radius prefix group", () => {
    const radiusGroups = categories.borders.filter((group) => group.property === "border-radius");
    const borderTokens = new Set(authoredTokens("borders"));

    expect(radiusGroups.map((group) => group.globals)).toEqual([true, true, true]);
    expect(globalKeywords.filter((keyword) => !borderTokens.has(`rd:${keyword}`))).toEqual([]);
    expect(globalKeywords.filter((keyword) => !borderTokens.has(`rd-t:${keyword}`))).toEqual([]);
    expect(globalKeywords.filter((keyword) => !borderTokens.has(`rd-tl:${keyword}`))).toEqual([]);
    expect([...borderTokens].filter((token) => /^radius(?:-|:)/.test(token))).toEqual([]);
  });

  it("publishes category-scoped tables, a lazy browser loader, and an inline sidebar order", () => {
    const sizing = JSON.parse(readFileSync("stories/standard/_vocab/tables.generated/sizing.json", "utf8"));
    const loaderSource = readFileSync("stories/standard/_vocab/tableLoaders.generated.ts", "utf8");
    const previewSource = readFileSync(".storybook/preview.tsx", "utf8");
    const generatedOrder = previewSource.match(/\/\/ gen:vocab standard categories:start\n([\s\S]*?)\n\s*\/\/ gen:vocab standard categories:end/)?.[1];

    expect(sizing.width.some((row) => row.class === "w:100%")).toEqual(true);
    expect(loaderSource.includes('() => import("./tables.generated/sizing.json")')).toEqual(true);
    expect(loaderSource.includes('import sizing from "./tables.generated/sizing.json"')).toEqual(false);
    expect(
      generatedOrder
        ?.split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    ).toEqual(Object.keys(categories).map((category) => `${JSON.stringify(category)},`));
    expect(previewSource.includes("...standardCategoryOrder")).toEqual(false);
  });

  it("injects CSS-wide keywords only through explicit group metadata", () => {
    const embeddedGlobals = [];
    const mismatchedGlobals = [];
    const generatedClasses = [];

    for (const [category, groups] of Object.entries(categories)) {
      for (const group of groups) {
        const embedded = group.values.filter((value) => globalKeywords.includes(value));
        if (embedded.length) embeddedGlobals.push(`${category}/${group.property}: ${embedded.join(", ")}`);
        if (group.bare) continue;

        const expectedGlobals = group.globals === true ? globalKeywords : (group.globals ?? []);
        const classes = new Set(tables[category][group.property].map((row) => row.class));
        for (const prefix of group.prefixes) {
          const actualGlobals = globalKeywords.filter((keyword) => classes.has(`${prefix}:${keyword}`));
          if (actualGlobals.join("\0") !== expectedGlobals.join("\0")) mismatchedGlobals.push(`${category}/${group.property}/${prefix}: expected ${expectedGlobals.join(", ") || "none"}; received ${actualGlobals.join(", ") || "none"}`);
        }
      }
    }
    for (const pages of Object.values(tables)) {
      for (const rows of Object.values(pages)) {
        for (const row of rows) generatedClasses.push(row.class);
      }
    }

    expect(embeddedGlobals).toEqual([]);
    expect(mismatchedGlobals).toEqual([]);
    // Ink adds twelve steps across twenty-seven color prefixes: 324 new rows.
    // The variable example now references the default primary role.
    expect(generatedClasses.length).toEqual(23_994);
    expect(new Set(generatedClasses).size).toEqual(23_430);
    expect(createHash("sha256").update(generatedClasses.toSorted().join("\0")).digest("hex")).toEqual("a80308a78cfe3a35f7100ffe18171957951f533e35b5f8c9060cc9a48d6bd78b");
  });

  it("keeps removed preset shortcuts out of property vocabulary", () => {
    expect(Object.keys(tables.bases)).toEqual(["variable"]);
    expect(Object.hasOwn(metadata.bases, "reset")).toEqual(false);
    expect(tables.transitions.transition.some((row) => !row.class.includes(":"))).toEqual(false);
    expect(Object.hasOwn(tables.navigations, "screen-reader")).toEqual(false);
  });

  it("keeps the aggregate table entry out of browser story modules", () => {
    const aggregateImporters = [...new Bun.Glob("stories/**/*.tsx").scanSync(".")].filter((file) => !file.includes(".test.")).filter((file) => readFileSync(file, "utf8").includes("tables.generated.ts"));

    expect(aggregateImporters).toEqual([]);
  });

  it("keeps the complete border palette once and representative directional color forms", () => {
    const rows = tables.borders["border-color"];
    const classes = new Set(rows.map((row) => row.class));

    expect(rows.length < 1_000).toEqual(true);
    expect(classes.has("border-color:gray-100")).toEqual(true);
    expect(classes.has("border-t-color:red-500")).toEqual(true);
    expect(classes.has("border-t-color:red-500/50")).toEqual(true);
    expect(classes.has("border-t-color:$color")).toEqual(true);
    expect(classes.has("border-t-color:inherit")).toEqual(true);
    expect(classes.has("border-t-color:gray-100")).toEqual(false);
  });

  it("keeps per-token generation on the no-preflight path", () => {
    const source = readFileSync("scripts/gen-vocab.mjs", "utf8");

    expect(/gen\.generate\(cls,\s*\{\s*preflights:\s*false\s*\}\)/s.test(source)).toEqual(true);
    expect(source.includes("extendedInfo")).toEqual(false);
  });

  it("keeps legitimate fixed-family mask declarations in the vocabulary", () => {
    const source = readFileSync("scripts/gen-vocab.mjs", "utf8");
    const limit = Number(source.match(/const MAX_UTILITY_DECLARATIONS_LENGTH = (\d+);/)?.[1] ?? 0);

    expect(limit >= 1600).toEqual(true);
  });

  it("does not author the 21 stale typography tokens that generate empty CSS", () => {
    const typographyTokens = new Set(authoredTokens("typography"));

    expect(staleTypographyTokens.filter((token) => typographyTokens.has(token))).toEqual([]);
  });

  it("keeps the text-indent core examples in the generated reference", () => {
    const textIndentClasses = tables.typography["text-indent"].map((row) => row.class);

    expect(textIndentClasses.includes("text-indent:8")).toEqual(true);
    expect(textIndentClasses.includes("text-indent:16")).toEqual(true);
  });

  it("keeps canonical typography values and excludes the removed orientation value", () => {
    const typographyTokens = new Set(authoredTokens("typography"));

    expect(typographyTokens.has("text-combine-upright:digits")).toEqual(true);
    expect(typographyTokens.has("text-combine-upright:[digits]")).toEqual(false);
    expect(typographyTokens.has("text-combine-upright:[digits_2]")).toEqual(true);
    expect(typographyTokens.has("ruby-overhang:spaces")).toEqual(true);
    expect(typographyTokens.has("hyphenate-limit-chars:0")).toEqual(true);
    expect(typographyTokens.has("hyphenate-limit-lines:0")).toEqual(true);
    expect(typographyTokens.has("text-orientation:use-glyph-orientation")).toEqual(false);
  });

  it("generates the typography scanner source from vocabulary data", () => {
    const generatedSource = readFileSync("stories/standard/typography/typographyExampleSource.generated.ts", "utf8");
    const rendererSource = readFileSync("stories/standard/typography/TypographyExamples.tsx", "utf8");

    expect(generatedSource.includes("text-combine-upright:digits")).toEqual(true);
    expect(generatedSource.includes("ruby-overhang:spaces")).toEqual(true);
    expect(generatedSource.includes("text-orientation:use-glyph-orientation")).toEqual(false);
    expect(rendererSource.includes('export { typographyExampleSourceHint } from "./typographyExampleSource.generated";')).toEqual(true);
    expect(rendererSource.includes('"text-align:left text-align:center')).toEqual(false);
  });

  it("keeps canonical representatives and omits stale entries for every cleaned non-typography family", () => {
    const tokens = new Set(Object.keys(categories).flatMap(authoredTokens));
    const staleRepresentatives = ["grid-auto-columns:1c", "grid-auto-rows:1c", "inherit", "blur:7x", "perspective:near", "perspective:-100", "perspective:50%", "transform:gpu", "i-shadow:3x", "text-shadow:6x", "property:transform"];
    const canonicalRepresentatives = ["grid-auto-columns:fr", "grid-auto-rows:fr", "pos:relative", "blur:6x", "perspective:800", "transform:none", "inset-shadow:3x", "text-shadow:5x", "transition-property:transform"];

    expect(staleRepresentatives.filter((token) => tokens.has(token))).toEqual([]);
    expect(canonicalRepresentatives.filter((token) => !tokens.has(token))).toEqual([]);
  });

  it("keeps complete block-step shorthand forms and globals without a bare default", () => {
    expect(tables.typography["block-step"]).toEqual([
      { class: "block-step:[24px_padding-box_start_nearest]", css: "block-step:24px padding-box start nearest;" },
      { class: "block-step:$value", css: "block-step:var(--value);" },
      { class: "block-step:inherit", css: "block-step:inherit;" },
      { class: "block-step:initial", css: "block-step:initial;" },
      { class: "block-step:revert", css: "block-step:revert;" },
      { class: "block-step:revert-layer", css: "block-step:revert-layer;" },
      { class: "block-step:unset", css: "block-step:unset;" },
    ]);
  });

  it("includes representative supported forms and all five global keywords on every value-bearing typography page", () => {
    const pagesWithoutSupportedForms = [];
    const pagesMissingGlobalKeywords = [];
    const bareProperties = new Set(categories.typography.filter((group) => group.bare).map((group) => group.property));

    for (const [property, rows] of Object.entries(tables.typography)) {
      if (bareProperties.has(property)) continue;
      const values = rows.map((row) => row.class.slice(row.class.indexOf(":") + 1));
      const missingGlobalKeywords = globalKeywords.filter((keyword) => !values.includes(keyword));
      if (!values.some((value) => value.startsWith("$") || value.startsWith("[") || (/^-?\d/.test(value) && !/^\d+x$/.test(value)))) pagesWithoutSupportedForms.push(property);
      if (missingGlobalKeywords.length) pagesMissingGlobalKeywords.push(`${property}: ${missingGlobalKeywords.join(", ")}`);
    }

    expect(pagesWithoutSupportedForms).toEqual([]);
    expect(pagesMissingGlobalKeywords).toEqual([]);
  });

  it("includes representative supported forms and all five global keywords on every decorations page", () => {
    const pagesWithoutSupportedForms = [];
    const pagesMissingGlobalKeywords = [];

    for (const [property, rows] of Object.entries(tables.decorations)) {
      const values = rows.map((row) => (row.class.includes(":") ? row.class.slice(row.class.indexOf(":") + 1) : row.class));
      const missingGlobalKeywords = globalKeywords.filter((keyword) => !values.includes(keyword));
      if (!values.some((value) => value.startsWith("$") || value.startsWith("[") || (/^-?\d/.test(value) && !/^\d+x$/.test(value)))) pagesWithoutSupportedForms.push(property);
      if (missingGlobalKeywords.length) pagesMissingGlobalKeywords.push(`${property}: ${missingGlobalKeywords.join(", ")}`);
    }

    expect(pagesWithoutSupportedForms).toEqual([]);
    expect(pagesMissingGlobalKeywords).toEqual([]);
  });

  it("keeps authored decoration measurements in the generated reference", () => {
    const thicknessClasses = tables.decorations["text-decoration-thickness"].map((row) => row.class);
    const offsetClasses = tables.decorations["text-underline-offset"].map((row) => row.class);

    expect(thicknessClasses.includes("decoration-thickness:2")).toEqual(true);
    expect(thicknessClasses.includes("decoration-thickness:4")).toEqual(true);
    expect(offsetClasses.includes("underline-offset:2")).toEqual(true);
    expect(offsetClasses.includes("underline-offset:4")).toEqual(true);
  });

  it("keeps line-through as a direct CSS value without bare decoration-line utilities", () => {
    const rows = tables.decorations["text-decoration-line"];
    const classes = rows.map((row) => row.class);

    expect(rows.find((row) => row.class === "decoration-line:line-through")?.css).toEqual("text-decoration-line:line-through;");
    expect(classes.includes("decoration-line:strikeline")).toEqual(false);
    expect(classes.includes("underline")).toEqual(false);
    expect(classes.includes("overline")).toEqual(false);
    expect(classes.includes("strikeline")).toEqual(false);
    expect(classes.includes("blinkline")).toEqual(false);
    expect(classes.includes("noneline")).toEqual(false);
  });

  it("keeps speech boundary longhands without shorthand property pages", () => {
    expect(tables.speech.pause).toEqual(undefined);
    expect(tables.speech.rest).toEqual(undefined);
    expect(tables.speech.cue).toEqual(undefined);
    expect(tables.speech["pause-before"].some((row) => row.class === "pause-before:200")).toEqual(true);
    expect(tables.speech["pause-after"].some((row) => row.class === "pause-after:200")).toEqual(true);
    expect(tables.speech["rest-before"].some((row) => row.class === "rest-before:120")).toEqual(true);
    expect(tables.speech["rest-after"].some((row) => row.class === "rest-after:120")).toEqual(true);
    expect(tables.speech["cue-before"].some((row) => row.class === "cue-before:url(#chime)")).toEqual(true);
    expect(tables.speech["cue-after"].some((row) => row.class === "cue-after:url(#chime)")).toEqual(true);
  });

  it("uses concise spatial navigation utility prefixes", () => {
    const containClasses = tables.navigations["spatial-navigation-contain"].map((row) => row.class);
    const actionClasses = tables.navigations["spatial-navigation-action"].map((row) => row.class);
    const functionClasses = tables.navigations["spatial-navigation-function"].map((row) => row.class);

    expect(containClasses.includes("spatial-nav-contain:contain")).toEqual(true);
    expect(actionClasses.includes("spatial-nav-action:focus")).toEqual(true);
    expect(functionClasses.includes("spatial-nav-function:grid")).toEqual(true);
    expect(containClasses.includes("spatial-navigation-contain:contain")).toEqual(false);
    expect(actionClasses.includes("spatial-navigation-action:focus")).toEqual(false);
    expect(functionClasses.includes("spatial-navigation-function:grid")).toEqual(false);
  });

  it("publishes only complete transition shorthand escapes", () => {
    expect(tables.transitions.transition.map((row) => row.class)).toEqual(["transition:none", "transition:[opacity_200ms_ease]", "transition:$transition", "transition:inherit", "transition:initial", "transition:revert", "transition:revert-layer", "transition:unset"]);
  });

  it("keeps normalized and complete flex shorthand forms on the public surface", () => {
    const rows = tables.flexbox.flex;

    expect(rows.find((row) => row.class === "flex:2")?.css).toEqual("flex:2 1 0%;");
    expect(rows.find((row) => row.class === "flex:[2_2_0%]")?.css).toEqual("flex:2 2 0%;");
    expect(rows.find((row) => row.class === "flex:$x")?.css).toEqual("flex:var(--x);");
  });

  it("includes complete border and outline shorthand escapes", () => {
    expect(tables.borders.border.some((row) => row.class === "border")).toEqual(false);
    expect(tables.borders.border.some((row) => row.class === "border:[1px_solid_red]" && row.css === "border:1px solid red;")).toEqual(true);
    expect(tables.borders.border.some((row) => row.class === "border-x:$border")).toEqual(true);
    expect(tables.borders.border.some((row) => row.class === "border-t:inherit")).toEqual(true);
    expect(tables.outlines.outline.some((row) => row.class === "outline")).toEqual(false);
    expect(tables.outlines.outline.some((row) => row.class === "outline:[2px_solid_red]" && row.css === "outline:2px solid red;")).toEqual(true);
    expect(tables.outlines.outline.some((row) => row.class === "outline:$outline")).toEqual(true);
    expect(tables.outlines.outline.some((row) => row.class === "outline:unset")).toEqual(true);
  });

  it("declares the authored choice hierarchy", () => {
    expect(groupFor("typography", "text-align")?.kind).toEqual("shorthand");
    expect(groupFor("typography", "text-align-last")?.tier).toEqual("advanced");
    expect(groupFor("typography", "text-wrap-mode")?.tier).toEqual("advanced");
    expect(groupFor("typography", "text-group-align")?.tier).toEqual("experimental");
    expect(groupFor("overflows", "line-clamp")?.kind).toEqual("composite");
    expect(groupFor("navigations", "screen-reader")).toEqual(undefined);
    expect(groupFor("transforms", "translate-x")?.kind).toEqual("composer");
    expect(groupFor("decorations", "text-emphasis")?.kind).toEqual("shorthand");
    expect(groupFor("decorations", "text-stroke")?.kind).toEqual("shorthand");
    expect(groupFor("decorations", "text-stroke")?.tier).toEqual("advanced");
    expect(groupFor("decorations", "text-stroke")?.browserGate).toEqual("Non-standard WebKit-prefixed shorthand; confirm browser support before production use.");
    expect(groupFor("gutters", "rule")?.browserGate).toEqual("CSS gap decorations are a draft feature with limited browser support.");
    expect(groupFor("scrolling", "scroll-initial-target")?.tier).toEqual("experimental");
    expect(groupFor("svgs", "fill-color")?.browserGate).toEqual(undefined);
    expect(groupFor("svgs", "stroke-color")?.values.includes("[red,_blue]")).toEqual(false);
    expect(groupFor("adjustments", "window-drag")?.tier).toEqual("experimental");
    expect(groupFor("animations", "animation")?.kind).toEqual("shorthand");
    expect(groupFor("layouts", "box-sizing")?.aliases).toEqual(undefined);
    expect(categories.layouts.find((group) => group.property === "box-sizing" && group.bare)).toEqual(undefined);
  });

  it("omits withdrawn draft properties from generated vocabulary", () => {
    expect(tables.grids["item-direction"]).toEqual(undefined);
    expect(tables.grids["item-track"]).toEqual(undefined);
    expect(tables.grids["item-wrap"]).toEqual(undefined);
    expect(tables.grids["item-cross"]).toEqual(undefined);
    expect(tables.grids["item-pack"]).toEqual(undefined);
    expect(tables.scrolling["scroll-start-target"]).toEqual(undefined);
  });

  it("keeps one canonical spelling and omits removed convenience aliases", () => {
    expect(tables.layouts["box-sizing"].find((row) => row.class === "box-sizing:border-box")?.role).toEqual(undefined);
    expect(tables.layouts["box-sizing"].find((row) => row.class === "box-sizing:border")).toEqual(undefined);
    expect(tables.layouts["box-sizing"].find((row) => row.class === "border-box")).toEqual(undefined);
    expect(tables.backgrounds["background-repeat"].find((row) => row.class === "bg-repeat:repeat")?.role).toEqual(undefined);
    expect(tables.backgrounds["background-repeat"].find((row) => row.class === "bg-repeat:both")).toEqual(undefined);
    expect(tables.masking["mask-repeat"].find((row) => row.class === "mask-repeat:x")).toEqual(undefined);
    expect(tables.typography["overflow-wrap"].find((row) => row.class === "overflow-wrap:break")).toEqual(undefined);
    expect(tables.typography["word-break"].find((row) => row.class === "word-break:all")).toEqual(undefined);
    expect(tables.typography["text-transform"].find((row) => row.class === "text-transform:normalcase")).toEqual(undefined);
    expect(tables.tables["border-collapse"].find((row) => row.class === "border-collapse")).toEqual(undefined);
  });

  it("publishes only the prefixed position values, the bare keywords having been retired", () => {
    expect(tables.layouts.position.find((row) => row.class === "pos:static")?.css).toEqual("position:static;");
    expect(tables.layouts.position.find((row) => row.class === "pos:relative")?.css).toEqual("position:relative;");
    expect(tables.layouts.position.find((row) => row.class === "pos:sticky")?.css).toEqual("position:sticky;");
    for (const retired of ["static", "relative", "absolute", "fixed", "sticky"]) {
      expect(tables.layouts.position.find((row) => row.class === retired)).toEqual(undefined);
    }
  });

  it("does not publish unapproved duplicate non-escape tokens with identical CSS", () => {
    const duplicateGroups = [];

    for (const [category, pages] of Object.entries(tables)) {
      for (const [property, rows] of Object.entries(pages)) {
        if (categories[category].some((group) => group.property === property && group.allowEquivalentDeclarations === true)) continue;
        const byCss = new Map();
        for (const row of rows) {
          const value = row.class.includes(":") ? row.class.slice(row.class.indexOf(":") + 1) : row.class;
          if (row.role === "alias" || value.startsWith("[") || value.startsWith("$")) continue;
          const classes = byCss.get(row.css) ?? [];
          classes.push(row.class);
          byCss.set(row.css, classes);
        }
        for (const classes of byCss.values()) {
          if (classes.length > 1) duplicateGroups.push(`${category}/${property}: ${classes.join(", ")}`);
        }
      }
    }

    expect(duplicateGroups).toEqual([]);
  });

  it("generates one validated metadata entry for every vocabulary page", () => {
    const missingMetadata = [];
    const orphanedMetadata = [];
    const invalidRoles = [];

    for (const [category, pages] of Object.entries(tables)) {
      for (const [property, rows] of Object.entries(pages)) {
        if (metadata[category]?.[property] == null) missingMetadata.push(`${category}/${property}`);
        if (rows.some((row) => row.role != null && row.role !== "alias")) invalidRoles.push(`${category}/${property}`);
      }
    }
    for (const [category, pages] of Object.entries(metadata)) {
      for (const property of Object.keys(pages)) {
        if (tables[category]?.[property] == null) orphanedMetadata.push(`${category}/${property}`);
      }
    }

    expect(missingMetadata).toEqual([]);
    expect(orphanedMetadata).toEqual([]);
    expect(invalidRoles).toEqual([]);
    expect(metadata.typography["text-group-align"].tier).toEqual("experimental");
    expect(metadata.overflows["line-clamp"].kind).toEqual("composite");
    expect(metadata.overflows["text-overflow"].kind).toEqual("direct");
    expect(metadata.overflows["text-overflow"].kinds).toEqual(["direct"]);
    expect(tables.overflows["text-overflow"].find((row) => row.class === "text-overflow:truncate")).toEqual(undefined);
    expect(metadata.gradients["background-gradient"].kind).toEqual("composer");
    expect(metadata.filters.blur.kind).toEqual("composer");
    expect(metadata.scrollbars["scrollbar-thumb"].kind).toEqual("composer");
    expect(metadata.spacing.space.kind).toEqual("composer");
    expect(metadata.transforms.translate.kind).toEqual("mixed");
    expect(metadata.transforms.scale.kind).toEqual("mixed");
    expect(metadata.transforms.skew.kind).toEqual("composer");
    expect(metadata.shadows.shadow.kind).toEqual("composer");
    expect(metadata.shadows["inset-shadow"].kind).toEqual("composer");
    expect(metadata.shadows["box-shadow"].kind).toEqual("shorthand");
    expect(tables.shadows["box-shadow"].map((row) => row.class)).toEqual(["box-shadow:[0_1px_2px_red]", "box-shadow:$boxShadow", "box-shadow:inherit", "box-shadow:initial", "box-shadow:revert", "box-shadow:revert-layer", "box-shadow:unset"]);
    expect(metadata.shadows["text-shadow"].kind).toEqual("mixed");
    expect(tables.shadows["text-shadow"].find((row) => row.class === "text-shadow:[0_1px_2px_3px_red_inset]")).toEqual({
      class: "text-shadow:[0_1px_2px_3px_red_inset]",
      css: "text-shadow:0 1px 2px 3px red inset;",
      kind: "direct",
      tier: "experimental",
      browserGate: "CSS Text Decoration Level 4 spread and inset text shadows have limited browser support.",
    });
    expect(metadata.shadows["text-shadow"].tokenStatuses).toEqual({
      "text-shadow:[0_1px_2px_3px_red_inset]": {
        tier: "experimental",
        browserGate: "CSS Text Decoration Level 4 spread and inset text shadows have limited browser support.",
      },
    });
    expect(metadata.borders.border.forms).toEqual({ arbitrary: true, variable: true, global: true });
    expect(metadata.spacing.margin.forms).toEqual({ arbitrary: true, variable: true, global: true });
    expect(metadata.spacing.margin.prefixForms.m).toEqual({ arbitrary: true, variable: true, global: true });
    expect(metadata.grids["grid-columns"].forms).toEqual({ arbitrary: true, variable: true, global: true });
    expect(metadata.layouts["box-sizing"].aliases).toEqual([]);
  });

  it("keeps filter roots limited to explicit value-bearing forms", () => {
    expect(tables.filters.filter.map((row) => row.class)).toEqual(["filter:none", "filter:inherit", "filter:initial", "filter:revert", "filter:revert-layer", "filter:unset"]);
    expect(tables.filters["backdrop-filter"].map((row) => row.class)).toEqual(["backdrop-filter:none", "backdrop-filter:inherit", "backdrop-filter:initial", "backdrop-filter:revert", "backdrop-filter:revert-layer", "backdrop-filter:unset"]);
  });

  it("keeps animation range endpoints and dynamic animation forms", () => {
    expect(tables.animations["animation-range"]).toEqual(undefined);
    expect(tables.animations["animation-range-start"].some((row) => row.class === "animation-range-start:scroll")).toEqual(true);
    expect(tables.animations["animation-range-end"].some((row) => row.class === "animation-range-end:scroll")).toEqual(true);
    expect(tables.animations["animation-name"].some((row) => row.class === "animation-name:custom-animation")).toEqual(true);
    expect(tables.animations["animation-name"].some((row) => row.class === "animation-name:[slide-in,_fade-out]")).toEqual(true);
    expect(tables.animations["animation-name"].some((row) => row.class === "animation-name:$animationName")).toEqual(true);
    expect(tables.animations["animation-name"].some((row) => row.class === "animation-name:inherit")).toEqual(true);
    expect(tables.animations["animation-direction"].some((row) => row.class === "animation-direction:[normal,_reverse]")).toEqual(true);
    expect(tables.animations["animation-direction"].some((row) => row.class === "animation-direction:$direction")).toEqual(true);
    expect(tables.animations["animation-fill-mode"].some((row) => row.class === "animation-fill:[none,_both]")).toEqual(true);
    expect(tables.animations["animation-fill-mode"].some((row) => row.class === "animation-fill:$fillMode")).toEqual(true);
    expect(tables.animations["animation-play-state"].some((row) => row.class === "animation-play:[running,_paused]")).toEqual(true);
    expect(tables.animations["animation-play-state"].some((row) => row.class === "animation-play:$playState")).toEqual(true);
    expect(tables.animations.animation.some((row) => row.class === "animation:inherit")).toEqual(true);
    expect(tables.animations.animation.some((row) => row.class === "animation:unset")).toEqual(true);
  });

  it("includes current view-transition names and dynamic forms", () => {
    expect(tables.transitions["view-transition-name"].some((row) => row.class === "view-transition-name:auto")).toEqual(true);
    expect(tables.transitions["view-transition-name"].some((row) => row.class === "view-transition-name:match-element")).toEqual(true);
    expect(tables.transitions["view-transition-name"].some((row) => row.class === "view-transition-name:header")).toEqual(true);
    expect(tables.transitions["view-transition-name"].some((row) => row.class === "view-transition-name:[hero-card]")).toEqual(true);
    expect(tables.transitions["view-transition-name"].some((row) => row.class === "view-transition-name:$viewTransitionName")).toEqual(true);
    expect(tables.transitions["view-transition-name"].some((row) => row.class === "view-transition-name:inherit")).toEqual(true);
    expect(tables.transitions["transition-behavior"].some((row) => row.class === "transition-behavior:[normal,_allow-discrete]")).toEqual(true);
    expect(tables.transitions["transition-behavior"].some((row) => row.class === "transition-behavior:$behavior")).toEqual(true);
  });

  it("includes representative dynamic transform and adjustment forms", () => {
    expect(tables.transforms["transform-box"].some((row) => row.class === "transform-box:[fill-box]")).toEqual(true);
    expect(tables.transforms["transform-box"].some((row) => row.class === "transform-box:$transformBox")).toEqual(true);
    expect(tables.transforms["transform-style"].some((row) => row.class === "transform-style:[preserve-3d]")).toEqual(true);
    expect(tables.transforms["transform-style"].some((row) => row.class === "transform-style:$transformStyle")).toEqual(true);
    expect(tables.transforms.skew.find((row) => row.class === "skew:6")?.css).toEqual("--T-skew:skew(6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);");
    expect(tables.transforms.skew.find((row) => row.class === "skew:[12deg_6deg]")?.css).toEqual("--T-skew:skew(12deg, 6deg);transform:var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,);");
    expect(tables.adjustments.cursor.some((row) => row.class === "cursor:[url(cursor.svg)_4_12,_pointer]")).toEqual(true);
    expect(tables.adjustments.cursor.some((row) => row.class === "cursor:$cursor")).toEqual(true);
    expect(Object.hasOwn(tables.adjustments, "interest-delay")).toEqual(false);
    expect(tables.adjustments["interest-delay-start"].some((row) => row.class === "interest-delay-start:$interestDelayStart")).toEqual(true);
    expect(tables.adjustments["interest-delay-end"].some((row) => row.class === "interest-delay-end:inherit")).toEqual(true);
  });

  it("distinguishes empty CSS from declarations that exceed the size limit", () => {
    const root = fileURLToPath(new URL("..", import.meta.url));
    const tempDir = mkdtempSync(join(root, "scripts/.tmp-gen-vocab-"));
    const tempScript = join(tempDir, "gen-vocab-invalid.mjs");
    const source = isolatedGeneratorSource(root)
      .replace("const MAX_UTILITY_DECLARATIONS_LENGTH = 2000;", "const MAX_UTILITY_DECLARATIONS_LENGTH = 1;")
      .replace(
        'const TABLES_DIR = "stories/standard/_vocab/tables.generated";',
        'for (const category of Object.keys(categories)) delete categories[category];\ncategories.invalid = [\n  { property: "empty", prefixes: ["invalid-vocab-token"], values: ["value"] },\n  { property: "overlong", prefixes: ["d"], values: ["block"] },\n];\n\nconst TABLES_DIR = "stories/standard/_vocab/tables.generated";',
      );
    writeFileSync(tempScript, source);

    try {
      const result = spawnSync("bun", [tempScript, "--check"], { cwd: root, encoding: "utf8" });

      expect(result.status).toEqual(1);
      expect(`${result.stdout}${result.stderr}`.includes("1 authored token generated empty CSS")).toEqual(true);
      expect(`${result.stdout}${result.stderr}`.includes("1 authored token exceeded the 1-character declaration limit")).toEqual(true);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("rejects duplicate non-escape canonical spellings", () => {
    const root = fileURLToPath(new URL("..", import.meta.url));
    const tempDir = mkdtempSync(join(root, "scripts/.tmp-gen-vocab-"));
    const tempScript = join(tempDir, "gen-vocab-duplicate.mjs");
    const source = isolatedGeneratorSource(root).replace(
      'const TABLES_DIR = "stories/standard/_vocab/tables.generated";',
      'for (const category of Object.keys(categories)) delete categories[category];\ncategories.invalid = [{ property: "duplicate", prefixes: ["w"], values: ["1/2", "50%"] }];\n\nconst TABLES_DIR = "stories/standard/_vocab/tables.generated";',
    );
    writeFileSync(tempScript, source);

    try {
      const result = spawnSync("bun", [tempScript, "--check"], { cwd: root, encoding: "utf8" });

      expect(result.status).toEqual(1);
      expect(`${result.stdout}${result.stderr}`.includes("publishes duplicate canonical tokens w:1/2 and w:50% with identical CSS")).toEqual(true);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("rejects conflicting token-level support metadata", () => {
    const root = fileURLToPath(new URL("..", import.meta.url));
    const tempDir = mkdtempSync(join(root, "scripts/.tmp-gen-vocab-"));
    const tempScript = join(tempDir, "gen-vocab-token-metadata.mjs");
    const source = isolatedGeneratorSource(root).replace(
      'const TABLES_DIR = "stories/standard/_vocab/tables.generated";',
      'for (const category of Object.keys(categories)) delete categories[category];\ncategories.invalid = [\n  { property: "width", prefixes: ["w"], values: ["1/2"], tokenTiers: { "w:1/2": "advanced" } },\n  { property: "width", prefixes: ["w"], values: ["1/2"], tokenTiers: { "w:1/2": "experimental" } },\n];\n\nconst TABLES_DIR = "stories/standard/_vocab/tables.generated";',
    );
    writeFileSync(tempScript, source);

    try {
      const result = spawnSync("bun", [tempScript, "--check"], { cwd: root, encoding: "utf8" });

      expect(result.status).toEqual(1);
      expect(`${result.stdout}${result.stderr}`.includes("invalid/width declares conflicting tiers for w:1/2: advanced, experimental")).toEqual(true);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
