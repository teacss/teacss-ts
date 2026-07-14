import { describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { categories } from "../stories/_vocab/categories.ts";
import tables from "../stories/_vocab/tables.generated.json" with { type: "json" };

const staleTypographyTokens = [...Array.from({ length: 9 }, (_, index) => `text-indent:${index + 1}x`), ...["tight", "dense", "basic", "loose", "spacy", "roomy"].map((value) => `line-height:${value}`), ...["packed", "snugly", "narrow", "spaced", "looser", "widest"].map((value) => `letter-spacing:${value}`)];
const globalKeywords = ["inherit", "initial", "revert", "revert-layer", "unset"];

function authoredTokens(category) {
  return categories[category].flatMap((group) => (group.bare ? group.values : group.prefixes.flatMap((prefix) => group.values.map((value) => `${prefix}:${value}`))));
}

describe("gen-vocab script", () => {
  it("keeps per-token generation on the no-preflight path", () => {
    const source = readFileSync("scripts/gen-vocab.mjs", "utf8");

    expect(/gen\.generate\(cls,\s*\{\s*preflights:\s*false\s*\}\)/s.test(source)).toEqual(true);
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
    expect(typographyTokens.has("ruby-overhang:spaces")).toEqual(true);
    expect(typographyTokens.has("hyphenate-limit-chars:0")).toEqual(true);
    expect(typographyTokens.has("hyphenate-limit-lines:0")).toEqual(true);
    expect(typographyTokens.has("text-orientation:use-glyph-orientation")).toEqual(false);
  });

  it("generates the typography scanner source from vocabulary data", () => {
    const generatedSource = readFileSync("stories/typography/typographyExampleSource.generated.ts", "utf8");
    const rendererSource = readFileSync("stories/typography/TypographyExamples.tsx", "utf8");

    expect(generatedSource.includes("text-combine-upright:digits")).toEqual(true);
    expect(generatedSource.includes("ruby-overhang:spaces")).toEqual(true);
    expect(generatedSource.includes("text-orientation:use-glyph-orientation")).toEqual(false);
    expect(rendererSource.includes('export { typographyExampleSourceHint } from "./typographyExampleSource.generated";')).toEqual(true);
    expect(rendererSource.includes('"text-align:left text-align:center')).toEqual(false);
  });

  it("keeps canonical representatives and omits stale entries for every cleaned non-typography family", () => {
    const tokens = new Set(Object.keys(categories).flatMap(authoredTokens));
    const staleRepresentatives = ["grid-auto-columns:1c", "grid-auto-rows:1c", "inherit", "blur:7x", "perspective:near", "perspective:-100", "perspective:50%", "transform:gpu", "i-shadow:3x", "text-shadow:6x", "property:transform"];
    const canonicalRepresentatives = ["grid-auto-columns:fr", "grid-auto-rows:fr", "relative", "blur:6x", "perspective:800", "transform:none", "inset-shadow:3x", "text-shadow:5x", "transition-property:transform"];

    expect(staleRepresentatives.filter((token) => tokens.has(token))).toEqual([]);
    expect(canonicalRepresentatives.filter((token) => !tokens.has(token))).toEqual([]);
  });

  it("keeps the block-step default, complete shorthand forms, and globals in the generated reference", () => {
    expect(tables.typography["block-step"]).toEqual([
      { class: "block-step", css: "block-step:1lh;" },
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

  it("keeps strikeline as a prefixed value mapping without bare decoration-line utilities", () => {
    const rows = tables.decorations["text-decoration-line"];
    const classes = rows.map((row) => row.class);

    expect(rows.find((row) => row.class === "decoration-line:strikeline")?.css).toEqual("text-decoration-line:line-through;");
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

  it("keeps the transition root limited to explicit named presets", () => {
    expect(tables.transitions.transition.map((row) => row.class)).toEqual(["transition:full", "transition:none", "transition:all", "transition:colors", "transition:opacity", "transition:shadow", "transition:transform"]);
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
    const categoriesUrl = pathToFileURL(join(root, "stories/_vocab/categories.ts")).href;
    const declsUrl = pathToFileURL(join(root, "stories/_vocab/declsOf.ts")).href;
    const source = readFileSync(join(root, "scripts/gen-vocab.mjs"), "utf8")
      .replace('from "../stories/_vocab/categories.ts"', `from "${categoriesUrl}"`)
      .replace('from "../stories/_vocab/declsOf.ts"', `from "${declsUrl}"`)
      .replace("const MAX_UTILITY_DECLARATIONS_LENGTH = 2000;", "const MAX_UTILITY_DECLARATIONS_LENGTH = 1;")
      .replace(
        'const OUT = "stories/_vocab/tables.generated.json";',
        'for (const category of Object.keys(categories)) delete categories[category];\ncategories.invalid = [\n  { property: "empty", prefixes: ["invalid-vocab-token"], values: ["value"] },\n  { property: "overlong", prefixes: ["d"], values: ["block"] },\n];\n\nconst OUT = "stories/_vocab/tables.generated.json";',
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
});
