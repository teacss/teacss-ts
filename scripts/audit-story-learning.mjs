import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoAuditModeProvider } from "../stories/_shared/DemoCanvas.tsx";
import { w3cCssPropertyAliases } from "../stories/_shared/w3cCssPropertyAliases.ts";
import { categories } from "../stories/_vocab/categories.ts";
import { parseStandardStoryExports } from "../stories/_vocab/standardStorySource.ts";
import tables from "../stories/_vocab/tables.generated.ts";
import { directReferenceRows } from "../stories/_vocab/vocabRender.tsx";
import { decodeRenderedHtml } from "./rendered-html.mjs";
import { loadedStoryContext } from "./story-loaders.mjs";

const minimumDescriptionLength = 40;
const colorReferenceHeadings = ["Theme tokens", "CSS color keywords", "Supported forms", "Global keywords"];

const companionStories = [
  {
    storyPath: "stories/articles/articles.stories.tsx",
    exportName: "Base",
    displayName: "base",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["article:base", 'data-article-template=""'],
    minimumMarkers: [{ marker: 'data-article-template=""', count: 1 }],
  },
  {
    storyPath: "stories/articles/hans.stories.tsx",
    exportName: "Hans",
    displayName: "hans",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["article:hans", "article:hans writing-mode:vertical-rl", "论语·学而篇第一", "text-autospace"],
    minimumMarkers: [{ marker: 'data-article-chinese="hans"', count: 2 }],
  },
  {
    storyPath: "stories/articles/hant.stories.tsx",
    exportName: "Hant",
    displayName: "hant",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["article:hant", "article:hant writing-mode:vertical-rl", "論語·學而篇第一", "text-autospace"],
    minimumMarkers: [{ marker: 'data-article-chinese="hant"', count: 2 }],
  },
  {
    storyPath: "stories/icons/lucide.stories.tsx",
    exportName: "Lucide",
    displayName: "lucide",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["icon:lucide-house", "Filter"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 1_000 }],
  },
  {
    storyPath: "stories/icons/flagpack.stories.tsx",
    exportName: "Flagpack",
    displayName: "flagpack",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["icon:flagpack-nl", "Filter"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 200 }],
  },
  {
    storyPath: "stories/icons/cryptocurrency.stories.tsx",
    exportName: "Cryptocurrency",
    displayName: "crypto",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["icon:crypto-btc", "Filter"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 400 }],
  },
  {
    storyPath: "stories/icons/carbon.stories.tsx",
    exportName: "Carbon",
    displayName: "carbon",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["icon:carbon-sun", "Filter"],
    minimumMarkers: [{ marker: "data-icon-cell=", count: 2_000 }],
  },
  {
    storyPath: "stories/shortcuts/layout.stories.tsx",
    exportName: "Layout",
    displayName: "layout",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["hstack", "vstack", "centered", "inline-centered"],
    minimumMarkers: [{ marker: "data-layout-shortcut", count: 4 }],
  },
  {
    storyPath: "stories/shortcuts/truncate.stories.tsx",
    exportName: "Truncate",
    displayName: "truncate",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["truncate", "Single-line truncation"],
    minimumMarkers: [{ marker: "data-truncate-shortcut", count: 1 }],
  },
  {
    storyPath: "stories/shortcuts/reset.stories.tsx",
    exportName: "Reset",
    displayName: "reset",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["reset-heading", "reset-list", "reset-button", "reset-select", "reset-textarea", "reset-input", "reset-checkbox", "reset-radio", "bare class names, not property:value utilities"],
    minimumMarkers: [{ marker: "data-reset-profile", count: 8 }],
  },
  {
    storyPath: "stories/shortcuts/arrow.stories.tsx",
    exportName: "Arrow",
    displayName: "arrow",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["chevron-up", "chevron-down", "chevron-left", "chevron-right", "triangle-up", "triangle-down", "triangle-left", "triangle-right"],
    minimumMarkers: [{ marker: "data-arrow-shortcut", count: 8 }],
  },
  {
    storyPath: "stories/shortcuts/skeleton.stories.tsx",
    exportName: "Skeleton",
    displayName: "skeleton",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["skeleton", "Finished loading-state composition", "Northstar team"],
    minimumMarkers: [
      { marker: 'data-skeleton-example=""', count: 1 },
      { marker: 'data-skeleton-empty=""', count: 2 },
      { marker: 'data-inline-skeleton=""', count: 1 },
      { marker: 'data-skeleton-children=""', count: 1 },
      { marker: 'data-skeleton-animation=""', count: 1 },
    ],
  },
  {
    storyPath: "stories/shortcuts/screen-reader.stories.tsx",
    exportName: "ScreenReader",
    displayName: "screen-reader",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["sr-only", "sr-visible", "Assistive-only context"],
    minimumMarkers: [{ marker: "data-screen-reader-shortcut", count: 3 }],
  },
  {
    storyPath: "stories/bases/bases.stories.tsx",
    exportName: "Condition",
    displayName: "condition",
    profile: "reference",
    requiredText: ["Pseudo-classes", "Pseudo-elements", "Selector conditions", "at-rule conditions", "Combining conditions"],
  },
  {
    storyPath: "stories/bases/bases.stories.tsx",
    exportName: "Responsive",
    displayName: "responsive",
    profile: "reference",
    requiredText: ["Mobile-first overrides", "Responsive ranges", "Arbitrary breakpoints", "CSS entry configuration", "Container conditions"],
    minimumMarkers: [{ marker: "data-responsive-example-row", count: 8 }],
  },
  {
    storyPath: "stories/themes/themes.stories.tsx",
    exportName: "ThemeVariants",
    displayName: "theme variants",
    profile: "reference",
    requiresExplainedCoreGroups: false,
    requiresTokenReference: false,
    requiredText: ["Declare variants in the CSS entry", "Activate with one class", "Emitted shape", "@custom theme ocean", "theme-ocean"],
  },
  {
    storyPath: "stories/gradients/gradients.stories.tsx",
    exportName: "CommonGradient",
    displayName: "common-gradient",
    profile: "reference",
    requiredText: ["g-* shared components", "g-1 ... g-9 shared stops", "background, border, and mask gradients"],
    minimumMarkers: [{ marker: "data-common-gradient-example-row", count: 2 }],
  },
  {
    storyPath: "stories/syntax/syntax.stories.tsx",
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
    storyPath: "stories/colors/colors.stories.tsx",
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
  { storyPath: "stories/concept/introduce.stories.tsx", exportName: "IntroduceStory", displayName: "introduce", profile: "guide", minimumSections: 5, minimumCodeSamples: 4 },
  {
    storyPath: "stories/concept/classes.stories.tsx",
    exportName: "ClassesStory",
    displayName: "classes",
    profile: "guide",
    minimumSections: 9,
    minimumCodeSamples: 10,
  },
  { storyPath: "stories/concept/w3c-properties.stories.tsx", exportName: "Coverage", displayName: "coverage", profile: "coverage" },
  { storyPath: "stories/using/using.stories.tsx", exportName: "Installation", displayName: "installation", profile: "guide", minimumSections: 4, minimumCodeSamples: 4 },
  { storyPath: "stories/using/editors.stories.tsx", exportName: "Editors", displayName: "editors", profile: "guide", minimumSections: 4, minimumCodeSamples: 3 },
];

function textContent(value) {
  return decodeRenderedHtml(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function pageTitle(html) {
  return textContent(html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? "");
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
  return /<h4\b/.test(core) && /<p\b/.test(core);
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

export function inspectRenderedCompanionStory({ displayName, html, profile, requiresCoreExamples = true, requiresExplainedCoreGroups = true, requiresTokenReference = true, minimumSections = 0, minimumCodeSamples = 0, minimumMarkers = [], requiredText = [] }) {
  const issues = [];

  if (firstLearningTitle(html) !== displayName) issues.push("title does not match the Storybook sidebar name");
  if (learningDescription(html).length < minimumDescriptionLength) issues.push("description is missing or too short");
  if (!hasW3cLink(html)) issues.push("W3C learning link is missing");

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

  visit(resolve(root, "stories"));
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
  const args = story.args ?? {};
  const context = await loadedStoryContext(story, args);
  return renderToStaticMarkup(createElement(DemoAuditModeProvider, { mode: "force-token-reference" }, story.render(args, context)));
}

export async function createStoryLearningAudit({ root = process.cwd(), categoriesInput = categories, tablesInput = tables, onRenderedStory } = {}) {
  const pages = [];

  for (const category of Object.keys(categoriesInput)) {
    const storyPath = resolve(root, "stories", category, `${category}.stories.tsx`);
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
      if (story?.render) onRenderedStory?.({ storyPath: `stories/${category}/${category}.stories.tsx`, exportName: storyExport.exportName, html });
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
        storyPath: `stories/${category}/${category}.stories.tsx`,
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
    const html = story?.render ? await renderStory(story) : "";
    if (story?.render) onRenderedStory?.({ storyPath: companion.storyPath, exportName: companion.exportName, html });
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
