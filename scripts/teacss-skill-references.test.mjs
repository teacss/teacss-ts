import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_BREAKPOINTS, DEFAULT_CONTAINERS, DIRECTIONS, MEDIA_FEATURES, PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "../packages-presets/preset-standard/src/conditions/vocabulary.ts";
import { colors } from "../packages-presets/preset-standard/src/themes/colors.ts";
import { categories } from "../stories/_vocab/categories.ts";
import metadata from "../stories/_vocab/metadata.generated.json";
import { w3cPropertyCoverageGroups, w3cPropertyCoverageSnapshotAt, w3cPropertyCoverageSummary } from "../stories/concept/w3cPropertyCoverage.ts";
import { renderCoverageReference, summarizeValueFamilies } from "./gen-teacss-skill-references.mjs";

const referencesDir = join(import.meta.dir, "../skills/teacss/references");
const standardDir = join(referencesDir, "standard");

function readReference(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

function markdownFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...markdownFiles(path));
    else if (entry.name.endsWith(".md")) files.push(path);
  }
  return files;
}

function includesExactCondition(source, token) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`${escaped}(?![\\w\\-/\\[])`).test(source);
}

describe("TeaCSS skill references", () => {
  it("keeps skill discovery metadata valid and aligned", () => {
    const skill = readReference(join(referencesDir, "../SKILL.md"));
    const openai = readReference(join(referencesDir, "../agents/openai.yaml"));
    const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/)?.[1].split("\n") ?? [];
    const shortDescription = openai.match(/short_description: "([^"]+)"/)?.[1] ?? "";

    expect(frontmatter.length).toEqual(2);
    expect(frontmatter[0]).toEqual("name: teacss");
    expect(/^description: "[^"]+"$/.test(frontmatter[1] ?? "")).toEqual(true);
    expect(shortDescription.length >= 25 && shortDescription.length <= 64).toEqual(true);
    expect(openai.includes("$teacss")).toEqual(true);
  });

  it("mirrors every Standard Story property in one focused reference file", () => {
    const expectedEntries = ["index.md", ...Object.keys(categories)].sort();
    const actualEntries = existsSync(standardDir) ? readdirSync(standardDir).sort() : [];
    const mismatchedCategoryFiles = [];

    for (const [category, groups] of Object.entries(categories)) {
      const categoryDir = join(standardDir, category);
      const expectedFiles = ["index.md", ...new Set(groups.map((group) => `${group.property}.md`))].sort();
      const actualFiles = existsSync(categoryDir) && statSync(categoryDir).isDirectory() ? readdirSync(categoryDir).sort() : [];
      if (JSON.stringify(actualFiles) !== JSON.stringify(expectedFiles)) mismatchedCategoryFiles.push(category);
    }

    expect(actualEntries).toEqual(expectedEntries);
    expect(mismatchedCategoryFiles).toEqual([]);
  });

  it("lets category indexes locate every exact property form", () => {
    const missingRoutes = [];

    for (const [category, groups] of Object.entries(categories)) {
      const reference = readReference(join(standardDir, category, "index.md"));
      for (const group of groups) {
        if (!reference.includes(`](${group.property}.md)`)) missingRoutes.push(`${category}/${group.property}/link`);
        for (const form of group.bare ? group.values : group.prefixes.map((prefix) => `${prefix}:`)) {
          if (!reference.includes(`\`${form}\``)) missingRoutes.push(`${category}/${group.property}/${form}`);
        }
      }
    }

    expect(missingRoutes).toEqual([]);
  });

  it("documents every Standard property and public prefix as a compact value model", () => {
    const missingProperties = [];
    const missingPrefixes = [];
    const missingBareTokens = [];
    const expandedTokenTables = [];

    for (const [category, groups] of Object.entries(categories)) {
      const properties = [...new Set(groups.map((group) => group.property))];

      for (const property of properties) {
        const reference = readReference(join(standardDir, category, `${property}.md`));
        if (!reference.includes(`# \`${property}\``)) missingProperties.push(`${category}/${property}`);
        if (!reference.includes("## Accepted forms")) missingProperties.push(`${category}/${property}/accepted-forms`);
        if (reference.includes("## Token reference")) expandedTokenTables.push(`${category}/${property}`);
        if (reference.includes("| Generic forms |")) expandedTokenTables.push(`${category}/${property}/duplicated-generic-forms`);
        if (reference.includes("TeaCSS exposes it through")) expandedTokenTables.push(`${category}/${property}/duplicated-prefix-summary`);

        for (const group of groups.filter((group) => group.property === property)) {
          for (const prefix of group.prefixes) {
            if (!reference.includes(`\`${prefix}:\``)) missingPrefixes.push(`${category}/${property}/${prefix}`);
          }
          if (group.bare && !(category === "bases" && property === "variable")) {
            for (const token of group.values) {
              if (!reference.includes(`\`${token}\``)) missingBareTokens.push(`${category}/${property}/${token}`);
            }
          }
        }
      }
    }

    expect(missingProperties).toEqual([]);
    expect(missingPrefixes).toEqual([]);
    expect(missingBareTokens).toEqual([]);
    expect(expandedTokenTables).toEqual([]);
  });

  it("summarizes repeated value families without widening their demonstrated range", () => {
    const summary = summarizeValueFamilies(["1x", "2x", "3x", "4x", "5x", "6x", "-1x", "-2x", "25%", "2rem", "[calc(100%_-_1rem)]", "$size", "$size|2rem"]);
    const sparseNegative = summarizeValueFamilies(["-1x", "-3x"]);
    const namedGroup = summarizeValueFamilies(["inline", "inline-block", "inline-flex", "inline-grid", "block", "flex", "grid", "flow", "flow-root", "list-item", "contents", "none", "table", "ruby", "math", "run-in", "ruby-base"]);

    expect(summary).toContain("`1x…6x`");
    expect(summary).not.toContain("`1x…9x`");
    expect(summary).toContain("`-1x…-2x`");
    expect(summary).toContain("percentages");
    expect(summary).toContain("lengths");
    expect(summary).toContain("arbitrary CSS");
    expect(summary).toContain("variable");
    expect(summary).toContain("fallback");
    expect(sparseNegative).toContain("`-1x`, `-3x`");
    expect(sparseNegative).not.toContain("`-1x…-3x`");
    expect(namedGroup).toContain("`inline` name group");
    expect(namedGroup).not.toContain("`inline-*`");
  });

  it("documents finite name summaries without misleading remainder counts", () => {
    const blendMode = readReference(join(standardDir, "compositing/background-blend-mode.md"));

    expect(blendMode).toContain("(5 additional documented names)");
    expect(blendMode).not.toContain("(17 other documented names)");
  });

  it("documents dynamic variables and reset profiles as behavior, not token dumps", () => {
    const variable = readReference(join(standardDir, "bases/variable.md"));
    const reset = readReference(join(standardDir, "bases/reset.md"));

    expect(variable).toContain("dynamic grammar");
    expect(variable).toContain("`$<name>:<value>`");
    expect(variable).toContain("[syntax](../../syntax.md)");
    expect(variable).not.toContain("exact tokens");
    expect(variable).not.toContain("`p:$gap`");
    expect(reset).toContain("element-specific deltas");
    expect(reset).toContain("With preflight disabled");
  });

  it("keeps exact prefix capabilities and non-default status visible", () => {
    const missingCapabilities = [];
    const missingStatus = [];

    for (const [category, pages] of Object.entries(metadata)) {
      for (const [property, pageMetadata] of Object.entries(pages)) {
        const reference = readReference(join(standardDir, category, `${property}.md`));
        for (const [prefix, forms] of Object.entries(pageMetadata.prefixForms)) {
          const row = reference.split("\n").find((line) => line.startsWith("| ") && line.includes(`\`${prefix}:\``)) ?? "";
          if (forms.arbitrary !== row.includes("arbitrary `[value]`")) missingCapabilities.push(`${category}/${property}/${prefix}/arbitrary`);
          if (forms.variable !== row.includes("variable `$name`")) missingCapabilities.push(`${category}/${property}/${prefix}/variable`);
          if (forms.global !== row.includes("CSS-wide keywords")) missingCapabilities.push(`${category}/${property}/${prefix}/global`);
        }
        if (pageMetadata.tier !== "stable" && !reference.includes(`Tier: \`${pageMetadata.tier}\``)) missingStatus.push(`${category}/${property}/tier`);
        if (pageMetadata.kind !== "direct" && !reference.includes(`Rule kind: \`${pageMetadata.kind}\``)) missingStatus.push(`${category}/${property}/kind`);
        if (pageMetadata.browserGate && !reference.includes(pageMetadata.browserGate)) missingStatus.push(`${category}/${property}/browser-gate`);
        for (const alias of pageMetadata.aliases) {
          if (!reference.includes(`\`${alias}\``)) missingStatus.push(`${category}/${property}/${alias}`);
        }
      }
    }

    expect(missingCapabilities).toEqual([]);
    expect(missingStatus).toEqual([]);
  });

  it("keeps mixed generic-form support attached to the correct prefixes", () => {
    const borderSpacing = readReference(join(standardDir, "tables/border-spacing.md"));
    const allAxes = borderSpacing.split("\n").find((line) => line.startsWith("| `border-spacing:` "));
    const individualAxes = borderSpacing.split("\n").find((line) => line.startsWith("| `border-spacing-x:`, `border-spacing-y:` "));

    expect(allAxes).toContain("CSS-wide keywords");
    expect(individualAxes).not.toContain("CSS-wide keywords");
  });

  it("preserves cross-property composition guidance from Standard Stories", () => {
    const guidance = {
      animations: ["top-level `@keyframes`", "`animation-name:<name>`", "There is no public `keyframes:<name>` utility"],
      filters: ["blur → brightness → contrast", "`filter:none`", "The bare `filter` and `backdrop-filter` tokens are not provided"],
      gradients: ["`g-*` → `{bg|border|mask}-g-*`", "indexes `1` through `9`", "`mask-g-linear`, `mask-g-radial`, and `mask-g-conic`"],
      overflows: ["`text-overflow:truncate`", "The bare `truncate` shortcut", "`line-clamp:N`"],
      scrollbars: ["`scrollbar-thumb:*` and `scrollbar-track:*`", "`::-webkit-scrollbar*`", "`scrollbar-width:none`"],
      shadows: ["independent slots in one composed `box-shadow` stack", "`shadow:none` and `inset-shadow:none`", "`box-shadow:` is not a current Standard utility"],
      svgs: ["color-only utilities", "`url(#paint-server)`", "`marker-start:`, `marker-mid:`, and `marker-end:`"],
      transforms: ["translate → rotate → scale", "`transform:none` clears only that list", "`zoom:` is the exception"],
    };
    const missingGuidance = [];
    const missingGuideLinks = [];

    for (const [category, phrases] of Object.entries(guidance)) {
      const reference = readReference(join(standardDir, category, "index.md"));
      for (const phrase of phrases) {
        if (!reference.includes(phrase)) missingGuidance.push(`${category}/${phrase}`);
      }
      for (const property of new Set(categories[category].map((group) => group.property))) {
        const propertyReference = readReference(join(standardDir, category, `${property}.md`));
        if (!propertyReference.includes(`[${category} composition](index.md)`)) missingGuideLinks.push(`${category}/${property}`);
      }
    }

    expect(missingGuidance).toEqual([]);
    expect(missingGuideLinks).toEqual([]);
  });

  it("keeps closed condition names and a semantic palette grammar", () => {
    const conditions = readReference(join(referencesDir, "conditions.md"));
    const palette = readReference(join(referencesDir, "palette.md"));
    const missingConditions = [
      ...Object.keys(PSEUDO_CLASSES).map((name) => `@${name}`),
      ...Object.keys(PSEUDO_FUNCTIONS).map((name) => `@${name}-[…]`),
      ...Object.keys(STATE_ATTRS).map((name) => `@${name}`),
      ...Object.keys(DIRECTIONS).map((name) => `@${name}`),
      ...Object.keys(MEDIA_FEATURES).map((name) => `@${name}`),
      ...Object.keys(DEFAULT_BREAKPOINTS).map((name) => `@${name}`),
      ...Object.keys(DEFAULT_CONTAINERS).map((name) => `@container-${name}`),
    ].filter((token) => !includesExactCondition(conditions, token));
    const families = Object.keys(colors);
    const steps = Object.keys(colors[families[0]]);
    const missingPaletteGrammar = [...families, ...steps].filter((value) => !palette.includes(`\`${value}\``));

    expect(missingConditions).toEqual([]);
    expect(missingPaletteGrammar).toEqual([]);
    expect(palette).toContain("`<family>-<step>`");
    expect(palette).not.toContain("oklch(");
    expect(Buffer.byteLength(palette)).toBeLessThan(8_000);
  });

  it("keeps coverage decisions concise while naming every non-provided property", () => {
    const coverage = renderCoverageReference();
    const nonProvided = w3cPropertyCoverageGroups.flatMap((group) => group.rows.filter((row) => row.teacss !== "supported"));
    const specialMappings = w3cPropertyCoverageGroups.flatMap((group) => group.rows.filter((row) => row.teacss === "supported" && row.relation !== "direct"));
    const missingNonProvided = nonProvided.filter((row) => !coverage.includes(`\`${row.property}\``));
    const missingMappings = specialMappings.filter((row) => !coverage.includes(`\`${row.property}\``) || row.syntax.some((syntax) => !coverage.includes(`\`${syntax}\``)));

    expect(missingNonProvided).toEqual([]);
    expect(missingMappings).toEqual([]);
    expect(Buffer.byteLength(coverage)).toBeLessThan(30_000);
    expect(/storybook/i.test(coverage)).toEqual(false);
  });

  it("stays within an AI-oriented context budget", () => {
    const standardFiles = markdownFiles(standardDir);
    const skillFiles = markdownFiles(join(referencesDir, ".."));
    const standardSizes = standardFiles.map((path) => statSync(path).size);
    const standardBytes = standardSizes.reduce((sum, size) => sum + size, 0);
    const standardLines = standardFiles.reduce((sum, path) => sum + readFileSync(path, "utf8").split("\n").length, 0);
    const skillBytes = skillFiles.reduce((sum, path) => sum + statSync(path).size, 0);
    const skillLines = skillFiles.reduce((sum, path) => sum + readFileSync(path, "utf8").split("\n").length, 0);

    expect(standardBytes).toBeLessThan(350_000);
    expect(Math.max(...standardSizes)).toBeLessThan(20_000);
    expect(standardLines).toBeLessThan(12_000);
    expect(skillBytes).toBeLessThan(430_000);
    expect(skillLines).toBeLessThan(14_000);
  });

  it("keeps every root-to-property browsing path compact", () => {
    const rootSize = statSync(join(standardDir, "index.md")).size;
    const oversizedPaths = [];

    for (const [category, groups] of Object.entries(categories)) {
      const categorySize = statSync(join(standardDir, category, "index.md")).size;
      for (const property of new Set(groups.map((group) => group.property))) {
        const propertySize = statSync(join(standardDir, category, `${property}.md`)).size;
        if (rootSize + categorySize + propertySize >= 20_000) oversizedPaths.push(`${category}/${property}`);
      }
    }

    expect(oversizedPaths).toEqual([]);
  });

  it("keeps hand-authored guidance small enough to load by task", () => {
    const skillRoot = join(referencesDir, "..");
    const generated = new Set([...markdownFiles(standardDir), join(referencesDir, "palette.md"), join(referencesDir, "coverage.md")]);
    const handAuthored = markdownFiles(skillRoot).filter((path) => !generated.has(path));
    const sizes = handAuthored.map((path) => statSync(path).size);
    const lines = handAuthored.reduce((sum, path) => sum + readFileSync(path, "utf8").split("\n").length, 0);

    expect(sizes.reduce((sum, size) => sum + size, 0)).toBeLessThan(50_000);
    expect(Math.max(...sizes)).toBeLessThan(8_000);
    expect(lines).toBeLessThan(2_000);
  });

  it("keeps generated references free of trailing blank lines", () => {
    const generatedFiles = [...markdownFiles(standardDir), join(referencesDir, "palette.md"), join(referencesDir, "coverage.md")];
    const trailingBlankLines = generatedFiles.filter((path) => readFileSync(path, "utf8").endsWith("\n\n"));

    expect(trailingBlankLines).toEqual([]);
  });

  it("routes every Concept and companion Story through a focused reference", () => {
    const skill = readReference(join(referencesDir, "../SKILL.md"));
    const concepts = readReference(join(referencesDir, "concepts.md"));
    const classes = readReference(join(referencesDir, "classes.md"));
    const customDefiners = readReference(join(referencesDir, "custom-definers.md"));
    const editors = readReference(join(referencesDir, "editor-tooling.md"));
    const coverage = readReference(join(referencesDir, "coverage.md"));

    expect(skill).toContain("references/concepts.md");
    expect(skill).toContain("references/classes.md");
    expect(skill).toContain("references/custom-definers.md");
    expect(skill).toContain("references/editor-tooling.md");
    expect(skill).toContain("references/palette.md");
    expect(skill).toContain("references/coverage.md");
    expect(skill).toContain("references/conditions.md");
    expect(skill).toContain("references/responsive.md");
    expect(skill).toContain("references/standard-shortcuts.md");
    expect(skill).toContain("references/articles-preset.md");
    expect(skill).toContain("references/getting-started.md");
    expect(skill).toContain("references/syntax.md");
    expect(skill).toContain("references/standard/gradients/index.md");
    expect(concepts).toContain("Predictability over brevity");
    expect(concepts).toContain("Clarity over cleverness");
    expect(concepts).toContain("One model over exceptions");
    expect(classes).toContain('cn("p:2@hover", "p:4@hover")');
    expect(customDefiners).toContain("createDefiner({ merge })");
    expect(editors).toContain("remToPxPreview");
    expect(coverage).toContain(`Coverage snapshot: ${w3cPropertyCoverageSnapshotAt}`);
    expect(coverage).toContain(`W3C properties: ${w3cPropertyCoverageSummary.total}`);
    expect(coverage).toContain(`TeaCSS provided: ${w3cPropertyCoverageSummary.supported}`);
  });

  it("uses task-first routing and direct Standard lookup", () => {
    const skill = readReference(join(referencesDir, "../SKILL.md"));
    const standardIndex = readReference(join(standardDir, "index.md"));
    const integrations = readReference(join(referencesDir, "integrations.md"));
    const classes = readReference(join(referencesDir, "classes.md"));
    const customDefiners = readReference(join(referencesDir, "custom-definers.md"));

    expect(skill).toContain("## Working Method");
    expect(skill).toContain("## Reference Map");
    expect(skill).toContain("rg --files references/standard");
    expect(skill).toContain("--glob '!**/index.md'");
    expect(skill).not.toContain("## Progressive Disclosure");
    expect(standardIndex).toContain("Search directly");
    expect(integrations).toContain("[getting started](getting-started.md)");
    expect(integrations).not.toContain("## Vite");
    expect(integrations).not.toContain("## Local Preset Transform Cache");
    expect(classes).not.toContain("## Create An Integration-Owned Definer");
    expect(customDefiners).toContain("createDefiner({ merge })");
  });

  it("keeps every relative Markdown link inside the published skill resolvable", () => {
    const brokenLinks = [];
    const pendingDirectories = [join(referencesDir, "..")];

    while (pendingDirectories.length) {
      const directory = pendingDirectories.pop();
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) {
          pendingDirectories.push(path);
          continue;
        }
        if (!entry.name.endsWith(".md")) continue;
        const source = readFileSync(path, "utf8");
        for (const match of source.matchAll(/\[[^\]]+\]\(([^)]+\.md(?:#[^)]+)?)\)/g)) {
          const target = match[1].split("#")[0];
          if (!existsSync(join(directory, target))) brokenLinks.push(`${path}:${target}`);
        }
      }
    }

    expect(brokenLinks).toEqual([]);
  });
});
