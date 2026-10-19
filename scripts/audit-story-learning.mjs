import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { icons as logoIcons } from "@iconify-json/bxl";
import { icons as carbonIcons } from "@iconify-json/carbon";
import { icons as cryptocurrencyIcons } from "@iconify-json/cryptocurrency-color";
import { icons as flagpackIcons } from "@iconify-json/flagpack";
import { icons as lucideIcons } from "@iconify-json/lucide";
import { DemoAuditModeProvider } from "@teacss/storybooks/standard/DemoCanvas";
import { w3cCssPropertyAliases } from "@teacss/storybooks/standard/w3cCssPropertyAliases";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "../stories/standard/_vocab/categories.ts";
import { parseStandardStoryExports } from "../stories/standard/_vocab/standardStorySource.ts";
import tables from "../stories/standard/_vocab/tables.generated.ts";
import { directReferenceRows } from "../stories/standard/_vocab/vocabRender.tsx";
import { decodeRenderedHtml } from "./rendered-html.mjs";
import { loadedStoryContext } from "./story-loaders.mjs";

const minimumDescriptionLength = 40;
const colorReferenceHeadings = ["Theme tokens", "CSS color keywords", "Supported forms", "Global keywords"];

const companionStories = [
  {
    storyPath: "stories/icons/logo.stories.tsx",
    exportName: "Logo",
    displayName: "logo",
    profile: "icons",
    iconCollection: logoIcons,
    requiredText: ["icon:logo-github", "Search icons"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 200 }],
  },
  {
    storyPath: "stories/official/components/prose.stories.tsx",
    exportName: "Prose",
    displayName: "prose",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["article", "article-hans", "article-hant", "article-hans writing-mode:vertical-rl", "article-hant writing-mode:vertical-rl", "论语·学而篇第一", "論語·學而篇第一", "text-autospace", "data-teacss-article-exclude", "<table", "<video"],
    minimumMarkers: [
      { marker: 'data-article-template=""', count: 5 },
      { marker: 'data-article-chinese="hans"', count: 2 },
      { marker: 'data-article-chinese="hant"', count: 2 },
    ],
  },
  {
    storyPath: "stories/icons/lucide.stories.tsx",
    exportName: "Lucide",
    displayName: "lucide",
    profile: "icons",
    iconCollection: lucideIcons,
    requiredText: ["icon:lucide-house", "Search icons"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 1_000 }],
  },
  {
    storyPath: "stories/icons/flagpack.stories.tsx",
    exportName: "Flagpack",
    displayName: "flagpack",
    profile: "icons",
    iconCollection: flagpackIcons,
    requiredText: ["icon:flagpack-nl", "Search icons"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 200 }],
  },
  {
    storyPath: "stories/icons/cryptocurrency.stories.tsx",
    exportName: "Cryptocurrency",
    displayName: "crypto",
    profile: "icons",
    iconCollection: cryptocurrencyIcons,
    requiredText: ["icon:crypto-btc", "Search icons"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 400 }],
  },
  {
    storyPath: "stories/icons/carbon.stories.tsx",
    exportName: "Carbon",
    displayName: "carbon",
    profile: "icons",
    iconCollection: carbonIcons,
    requiredText: ["icon:carbon-sun", "Search icons"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 2_000 }],
  },
  {
    storyPath: "stories/standard/bases/bases.stories.tsx",
    exportName: "Condition",
    displayName: "condition",
    profile: "reference",
    requiredText: ["Pseudo-classes", "Pseudo-elements", "Selector conditions", "at-rule conditions", "Combining conditions"],
  },
  {
    storyPath: "stories/standard/bases/bases.stories.tsx",
    exportName: "Responsive",
    displayName: "responsive",
    profile: "reference",
    requiredText: ["Mobile-first overrides", "Responsive ranges", "Arbitrary breakpoints", "CSS entry configuration", "Container conditions"],
    minimumMarkers: [{ marker: "data-responsive-example-row", count: 8 }],
  },
  {
    storyPath: "stories/standard/bases/bases.stories.tsx",
    exportName: "Theme",
    displayName: "theme",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["@custom dark", "@primary", "@neutral", "data-css-primary", "data-css-appearance", "role palettes", "Write components with role colors", "Choose steps by palette purpose", "Apply alternate palette set", "Official"],
  },
  {
    storyPath: "stories/standard/gradients/gradients.stories.tsx",
    exportName: "CommonGradient",
    displayName: "common-gradient",
    profile: "reference",
    requiredText: ["g-* shared components", "g-1 ... g-9 shared stops", "background, border, and mask gradients"],
    minimumMarkers: [{ marker: "data-common-gradient-example-row", count: 2 }],
  },
  {
    storyPath: "stories/concepts/syntax/syntax.stories.tsx",
    exportName: "Syntax",
    displayName: "syntax",
    profile: "reference",
    requiresCoreExamples: false,
    requiresTokenReference: false,
    minimumMarkers: [
      { marker: 'data-syntax-section=""', count: 19 },
      { marker: 'data-syntax-description=""', count: 19 },
    ],
  },
  {
    storyPath: "stories/concepts/colors/colors.stories.tsx",
    exportName: "Palette",
    displayName: "palette",
    profile: "reference",
    requiresCoreExamples: false,
    requiresTokenReference: false,
    minimumMarkers: [
      { marker: 'aria-label="palette matrix"', count: 1 },
      { marker: "data-token=", count: 372 },
    ],
  },
  {
    storyPath: "stories/concepts/density/density.stories.tsx",
    exportName: "Density",
    displayName: "density",
    profile: "reference",
    requiresCoreExamples: false,
    requiresTokenReference: false,
    minimumMarkers: [
      { marker: 'data-density-layer="panel"', count: 5 },
      { marker: "data-density-row=", count: 4 },
      { marker: "data-chart=", count: 1 },
    ],
  },
  {
    storyPath: "stories/concepts/report/report.stories.tsx",
    exportName: "Report",
    displayName: "report",
    profile: "reference",
    requiresCoreExamples: false,
    requiresTokenReference: false,
    minimumMarkers: [
      { marker: "data-report-summary=", count: 1 },
      { marker: "data-report-kpi=", count: 3 },
      { marker: "data-report-table=", count: 1 },
      { marker: "data-report-chart=", count: 1 },
      { marker: "data-report-scale=", count: 1 },
    ],
  },
  { storyPath: "stories/concepts/introduce.stories.tsx", exportName: "IntroduceStory", displayName: "introduce", profile: "guide", minimumSections: 5, minimumCodeSamples: 4 },
  {
    storyPath: "stories/concepts/classes.stories.tsx",
    exportName: "ClassesStory",
    displayName: "classes",
    profile: "guide",
    minimumSections: 9,
    minimumCodeSamples: 10,
  },
  { storyPath: "stories/concepts/w3c-properties.stories.tsx", exportName: "Coverage", displayName: "coverage", profile: "coverage" },
  { storyPath: "stories/concepts/using/using.stories.tsx", exportName: "Installation", displayName: "installation", profile: "guide", minimumSections: 4, minimumCodeSamples: 4 },
  { storyPath: "stories/concepts/using/editors.stories.tsx", exportName: "Editors", displayName: "editors", profile: "guide", minimumSections: 4, minimumCodeSamples: 3 },
];

function textContent(value) {
  return decodeRenderedHtml(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function pageTitle(html) {
  return textContent(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "");
}

function firstLearningTitle(html) {
  return textContent(html.match(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/)?.[1] ?? "");
}

function pageDescription(html) {
  const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? "";
  const paragraph = header.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
  return textContent(paragraph.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, ""));
}

function learningDescription(html) {
  const guideLead = html.match(/<p\b[^>]*data-learning-lead=""[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? html.match(/<p\b[^>]*class="[^"]*guide-lead[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1];
  if (guideLead) return textContent(guideLead.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, ""));
  return pageDescription(html);
}

function coreExamplesHtml(html) {
  const start = html.indexOf('data-examples-reference="open"');
  if (start === -1) return "";
  const end = html.indexOf('data-token-reference="collapsed"', start);
  return html.slice(start, end === -1 ? html.length : end);
}

function hasW3cLink(html) {
  return /href="https:\/\/(?:www\.w3\.org|drafts\.csswg\.org)\//.test(html);
}

function requiresW3cPropertyLink(property, kind) {
  const explicitlyHasNoW3cProperty = Object.hasOwn(w3cCssPropertyAliases, property) && w3cCssPropertyAliases[property] === null;
  return kind !== "composite" || !explicitlyHasNoW3cProperty;
}

function hasExplainedCoreGroups(html) {
  const core = coreExamplesHtml(html);
  return /<h3\b/.test(core) && /<p\b/.test(core);
}

function hasCompleteColorReference(html, requiresGlobalGroup) {
  // Slot color prefixes reject CSS-wide keywords, so their pages legitimately
  // carry no "Global keywords" group; require it only when the vocabulary
  // publishes global rows for the property.
  const headings = requiresGlobalGroup ? colorReferenceHeadings : colorReferenceHeadings.filter((heading) => heading !== "Global keywords");
  return headings.every((heading) => html.includes(heading));
}

function countOccurrences(value, marker) {
  return value.split(marker).length - 1;
}

function referencedValues(html) {
  const referenceStart = html.indexOf('data-token-reference="collapsed"');
  if (referenceStart === -1) return new Set();
  return new Set([...html.slice(referenceStart).matchAll(/\bdata-token="([^"]*)"/g)].map((match) => decodeRenderedHtml(match[1])));
}

export function inspectRenderedStory({ property, kind = "direct", displayName, html, hasDemo, referenceValues, colorReference, colorReferenceGlobals = true }) {
  const issues = [];
  const hasCoreExamples = html.includes('data-examples-reference="open"');
  const hasTokenReference = html.includes('data-token-reference="collapsed"');
  const title = pageTitle(html);

  if (displayName !== title) issues.push("page title does not match the Storybook sidebar name");
  if (pageDescription(html).length < minimumDescriptionLength) issues.push("description is missing or too short");
  if (requiresW3cPropertyLink(property, kind) && !hasW3cLink(html)) issues.push("W3C property link is missing");
  if (!hasCoreExamples) issues.push("Core examples section is missing");
  else if (!hasExplainedCoreGroups(html)) issues.push("Core examples lack titled explanations");
  if (!hasTokenReference) issues.push("Token reference section is missing");
  if (!hasDemo) issues.push("authored demo is missing");

  if (hasTokenReference && referenceValues.length) {
    const tokenValues = referencedValues(html);
    if (referenceValues.some((value) => !tokenValues.has(value))) issues.push("Token reference is missing directly named values");
  }

  if (colorReference && !hasCompleteColorReference(html, colorReferenceGlobals)) issues.push("color Token reference is not grouped like background-color");
  return issues;
}

function renderedAttribute(tag, name) {
  return decodeRenderedHtml(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? "").trim();
}

function inspectIconCatalog({ displayName, html, iconCollection }) {
  const issues = [];
  const prefix = `icon:${displayName}`;
  const root = [...html.matchAll(/<[^>]+\sdata-icon-catalog="[^"]*"[^>]*>/g)].some(([tag]) => renderedAttribute(tag, "data-icon-catalog") === prefix);
  const search = [...html.matchAll(/<input\b[^>]*>/g)].some(([tag]) => renderedAttribute(tag, "type") === "search" && renderedAttribute(tag, "aria-label"));
  const list = [...html.matchAll(/<ul\b[^>]*>[\s\S]*?<\/ul>/g)].find(([markup]) => renderedAttribute(markup.match(/^<ul\b[^>]*>/)?.[0] ?? "", "aria-label") === `${displayName} icons`)?.[0] ?? "";
  const cells = [...list.matchAll(/<button\b[^>]*\sdata-icon-cell="[^"]+"[^>]*>/g)].map(([tag]) => ({ name: renderedAttribute(tag, "data-icon-cell"), label: renderedAttribute(tag, "aria-label") }));
  const hasCount = [...html.matchAll(/<([a-z][\w:-]*)\b(?=[^>]*\saria-live="polite")[^>]*>[\s\S]*?<\/\1>/g)].some(([markup]) => renderedAttribute(markup.match(/^<[^>]+>/)?.[0] ?? "", "aria-atomic") === "true" && textContent(markup) === `${cells.length} icons`);

  if (!root) issues.push("Icon catalog root is missing");
  if (!search) issues.push("Accessible icon search is missing");
  if (!list) issues.push("Accessible icon list is missing");
  if (!hasCount) issues.push("Live icon count is missing or inaccurate");

  if (!iconCollection) {
    issues.push("Icon source collection is missing");
    return issues;
  }

  // Compare against the source dataset, independently of the catalog renderer.
  // Deprecated hidden icons and aliases of those icons are deliberately absent.
  const visibleNames = new Set(
    Object.entries(iconCollection.icons)
      .filter(([, icon]) => !icon.hidden)
      .map(([name]) => name),
  );
  const expectedLabels = new Map([...visibleNames].map((name) => [name, `${prefix}-${name}`]));
  for (const [name, alias] of Object.entries(iconCollection.aliases ?? {})) {
    if (visibleNames.has(alias.parent)) expectedLabels.set(name, `${prefix}-${name} — alias of ${alias.parent}`);
  }
  const renderedNames = new Set(cells.map(({ name }) => name));
  if (cells.length !== expectedLabels.size || renderedNames.size !== expectedLabels.size || [...expectedLabels.keys()].some((name) => !renderedNames.has(name))) issues.push("Icon collection or alias coverage is incomplete");
  if (cells.some(({ name, label }) => label !== expectedLabels.get(name))) issues.push("Icon class labels are incomplete");

  return issues;
}

export function inspectRenderedCompanionStory({ displayName, html, profile, iconCollection, requiresCoreExamples = true, requiresExplainedCoreGroups = true, requiresTokenReference = true, minimumSections = 0, minimumCodeSamples = 0, minimumMarkers = [], requiredText = [] }) {
  const issues = [];

  if (firstLearningTitle(html) !== displayName) issues.push("title does not match the Storybook sidebar name");
  if (learningDescription(html).length < minimumDescriptionLength) issues.push("description is missing or too short");
  if (!hasW3cLink(html)) issues.push("W3C learning link is missing");

  if (profile === "icons") issues.push(...inspectIconCatalog({ displayName, html, iconCollection }));

  if (profile === "reference") {
    if (requiresCoreExamples && !html.includes('data-examples-reference="open"')) issues.push("Core examples section is missing");
    else if (requiresCoreExamples && requiresExplainedCoreGroups && !hasExplainedCoreGroups(html)) issues.push("Core examples lack titled explanations");
    if (requiresTokenReference && !html.includes('data-token-reference="collapsed"')) issues.push("Token reference section is missing");
  }

  if (profile === "guide") {
    const sectionCount = (html.match(/data-learning-step=""/g) ?? []).length;
    const codeSampleCount = (html.match(/data-learning-code=""/g) ?? []).length;
    if (sectionCount < minimumSections) issues.push("beginner guide steps are incomplete");
    if (codeSampleCount < minimumCodeSamples) issues.push("beginner code examples are incomplete");
  }

  if (profile === "coverage") {
    if (!html.includes('data-coverage-index=""') || !html.includes('data-coverage-matrix=""')) issues.push("coverage navigation or matrix is missing");
    if (!["Provided", "Planned", "Not provided", "Pending"].every((label) => html.includes(label))) issues.push("coverage status legend is incomplete");
    const propertyLinks = [...html.matchAll(/<a\b[^>]*data-coverage-property-link=""[^>]*>/g)].map((match) => match[0].match(/href="([^"]+)"/)?.[1] ?? "");
    const isOfficialCssSpec = (href) => href.startsWith("https://www.w3.org/") || href.startsWith("https://drafts.csswg.org/");
    if (!propertyLinks.length || propertyLinks.some((href) => !isOfficialCssSpec(href))) issues.push("coverage property links are incomplete");
  }

  if (requiredText.some((text) => !html.includes(text)) || minimumMarkers.some(({ marker, count }) => countOccurrences(html, marker) < count)) issues.push("learning categories are incomplete");
  return issues;
}

export function parseStoryExportNames(source) {
  return [...source.matchAll(/^[ \t]*export\s+const\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=/gm)].map((match) => match[1]);
}

export function storyExportNames(source, module) {
  const renderableExports = Object.entries(module)
    .filter(([exportName, story]) => exportName !== "default" && typeof story?.render === "function")
    .map(([exportName]) => exportName);
  return [...new Set([...parseStoryExportNames(source), ...renderableExports])];
}

async function discoverStoryExports(root) {
  const storyPaths = [];

  function visit(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.name.endsWith(".stories.tsx")) storyPaths.push(path);
    }
  }

  for (const group of ["concepts", "icons", "standard"]) visit(resolve(root, "stories", group));
  storyPaths.push(resolve(root, "stories/official/components/prose.stories.tsx"));
  const storyExports = [];
  for (const storyPath of storyPaths) {
    const relativePath = storyPath.slice(root.length + 1);
    const source = readFileSync(storyPath, "utf8");
    const module = await import(pathToFileURL(storyPath).href);
    storyExports.push(...storyExportNames(source, module).map((exportName) => `${relativePath}#${exportName}`));
  }
  return storyExports;
}

function isPaletteReference(property, rows) {
  const isColorProperty = property.includes("color") || property === "scrollbar-thumb" || property === "scrollbar-track";
  return isColorProperty && rows.filter((row) => /var\(--color-[a-z0-9-]+-\d+\)/.test(row.css)).length >= 10;
}

async function renderStory(story) {
  if (story.Component) return renderToStaticMarkup(createElement(DemoAuditModeProvider, { mode: "force-token-reference" }, createElement(story.Component)));
  const args = story.args ?? {};
  const context = await loadedStoryContext(story, args);
  return renderToStaticMarkup(createElement(DemoAuditModeProvider, { mode: "force-token-reference" }, story.render(args, context)));
}

export function auditableStandardCategories(categoriesInput) {
  return Object.entries(categoriesInput)
    .filter(([, pages]) => pages.length > 0)
    .map(([category]) => category);
}

export async function createStoryLearningAudit({ root = process.cwd(), categoriesInput = categories, tablesInput = tables, onRenderedStory } = {}) {
  const pages = [];

  for (const category of auditableStandardCategories(categoriesInput)) {
    const storyPath = resolve(root, "stories", "standard", category, `${category}.stories.tsx`);
    const source = readFileSync(storyPath, "utf8");
    const storyExports = parseStandardStoryExports(source);
    const module = await import(pathToFileURL(storyPath).href);

    for (const storyExport of storyExports) {
      const story = module[storyExport.exportName];
      const rows = tablesInput[category]?.[storyExport.property] ?? [];
      // Groups sharing a property merge into one page; the page kind is the
      // first *declared* kind, mirroring gen-vocab.mjs's pageDefaultKinds.
      const kind = categoriesInput[category].find((page) => page.property === storyExport.property && page.kind != null)?.kind ?? "direct";
      const displayName = story?.name ?? storyExport.property;
      const html = story?.render ? await renderStory(story) : "";
      if (story?.render) onRenderedStory?.({ storyPath: `stories/standard/${category}/${category}.stories.tsx`, exportName: storyExport.exportName, html });
      const referenceValues = directReferenceRows(rows).map((row) => row.class);
      const issues = inspectRenderedStory({
        category,
        property: storyExport.property,
        kind,
        displayName,
        html,
        hasDemo: Boolean(storyExport.demo),
        referenceValues,
        colorReference: isPaletteReference(storyExport.property, rows),
        colorReferenceGlobals: rows.some((row) => /:(?:inherit|initial|unset|revert|revert-layer)$/.test(row.class)),
      });

      pages.push({
        kind: "property",
        storyPath: `stories/standard/${category}/${category}.stories.tsx`,
        category,
        property: storyExport.property,
        displayName,
        exportName: storyExport.exportName,
        issues,
      });
    }
  }

  for (const companion of companionStories) {
    const module = await import(pathToFileURL(resolve(root, companion.storyPath)).href);
    const story = module[companion.exportName];
    const html = story?.render || story?.Component ? await renderStory(story) : "";
    if (story?.render || story?.Component) onRenderedStory?.({ storyPath: companion.storyPath, exportName: companion.exportName, html });
    const issues = inspectRenderedCompanionStory({ ...companion, html });

    pages.push({
      kind: "companion",
      storyPath: companion.storyPath,
      category: companion.storyPath.split("/")[1],
      property: companion.displayName,
      displayName: companion.displayName,
      exportName: companion.exportName,
      issues,
    });
  }

  const discoveredStoryExports = await discoverStoryExports(root);
  const auditedStoryExports = new Set(pages.map((page) => `${page.storyPath}#${page.exportName}`));
  for (const storyId of discoveredStoryExports) {
    if (auditedStoryExports.has(storyId)) continue;
    const [storyPath, exportName] = storyId.split("#");
    pages.push({ kind: "inventory", storyPath, category: "inventory", property: exportName, displayName: exportName, exportName, issues: ["Story export is missing from the learning audit"] });
  }

  const failures = pages.filter((page) => page.issues.length);
  const issueCounts = {};
  for (const failure of failures) {
    for (const issue of failure.issues) issueCounts[issue] = (issueCounts[issue] ?? 0) + 1;
  }

  return {
    summary: {
      pages: pages.length,
      discoveredPages: discoveredStoryExports.length,
      propertyPages: pages.filter((page) => page.kind === "property").length,
      companionPages: pages.filter((page) => page.kind === "companion").length,
      passing: pages.length - failures.length,
      failing: failures.length,
      issueCounts,
    },
    pages,
    failures,
  };
}

export function storyLearningAuditToMarkdown(audit) {
  const lines = [
    "# Story Learning Audit",
    "",
    `- All Storybook pages: ${audit.summary.pages}`,
    `- Discovered Story exports: ${audit.summary.discoveredPages}`,
    `- Standard property pages: ${audit.summary.propertyPages}`,
    `- Concept and guide pages: ${audit.summary.companionPages}`,
    `- Passing: ${audit.summary.passing}`,
    `- Failing: ${audit.summary.failing}`,
    "",
    "## Issues",
    "",
    ...Object.entries(audit.summary.issueCounts).map(([issue, count]) => `- ${issue}: ${count}`),
  ];

  if (audit.failures.length) {
    lines.push("", "## Failing pages", "", ...audit.failures.map((page) => `- ${page.category}/${page.displayName}: ${page.issues.join("; ")}`));
  }

  return `${lines.join("\n")}\n`;
}

if (import.meta.main) {
  const audit = await createStoryLearningAudit();
  if (process.argv.includes("--json")) console.log(JSON.stringify(audit, null, 2));
  else console.log(storyLearningAuditToMarkdown(audit));
  if (audit.failures.length) process.exitCode = 1;
}
