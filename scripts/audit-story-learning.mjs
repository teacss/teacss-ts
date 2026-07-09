import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "../stories/_vocab/categories.ts";
import tables from "../stories/_vocab/tables.generated.json" with { type: "json" };
import { exhaustiveSemanticRows } from "../stories/_vocab/vocabRender.tsx";
import { parseStandardStoryExports } from "./audit-standard-stories.mjs";

const minimumDescriptionLength = 40;
const colorReferenceHeadings = ["Theme tokens", "CSS color keywords", "Supported forms", "Global keywords"];

function decodeHtml(value) {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, decimal) => String.fromCodePoint(Number.parseInt(decimal, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function textContent(value) {
  return decodeHtml(value.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function pageTitle(html) {
  return textContent(html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? "");
}

function pageDescription(html) {
  const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? "";
  const paragraph = header.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
  return textContent(paragraph.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, ""));
}

function coreExamplesHtml(html) {
  const start = html.indexOf('data-examples-reference="open"');
  if (start === -1) return "";
  const end = html.indexOf('data-token-reference="collapsed"', start);
  return html.slice(start, end === -1 ? html.length : end);
}

function hasW3cLink(html) {
  return /href="https:\/\/www\.w3\.org\//.test(html);
}

function hasExplainedCoreGroups(html) {
  const core = coreExamplesHtml(html);
  return /<h4\b/.test(core) && /<p\b/.test(core);
}

function hasCompleteColorReference(html) {
  return colorReferenceHeadings.every((heading) => html.includes(heading));
}

export function inspectRenderedStory({ property, displayName, html, hasDemo, exhaustiveValues, colorReference }) {
  const issues = [];
  const hasCoreExamples = html.includes('data-examples-reference="open"');
  const hasTokenReference = html.includes('data-token-reference="collapsed"');

  if (pageTitle(html) !== displayName) issues.push("title does not match the Storybook sidebar name");
  if (pageDescription(html).length < minimumDescriptionLength) issues.push("description is missing or too short");
  if (!hasW3cLink(html)) issues.push("W3C property link is missing");
  if (!hasCoreExamples) issues.push("Core examples section is missing");
  else if (!hasExplainedCoreGroups(html)) issues.push("Core examples lack titled explanations");
  if (!hasTokenReference) issues.push("Token reference section is missing");
  if (!hasDemo) issues.push("authored demo is missing");

  if (exhaustiveValues.length) {
    const complete = html.includes(`data-exhaustive-values="${property}"`) && exhaustiveValues.every((value) => html.includes(`data-exhaustive-value="${value}"`));
    if (!complete) issues.push("complete value comparison is missing");
  }

  if (colorReference && !hasCompleteColorReference(html)) issues.push("color Token reference is not grouped like background-color");
  return issues;
}

function isPaletteReference(property, rows) {
  const isColorProperty = property.includes("color") || property === "scrollbar-thumb" || property === "scrollbar-track";
  return isColorProperty && rows.filter((row) => /var\(--color-[a-z0-9-]+-\d+\)/.test(row.css)).length >= 10;
}

function renderStory(story) {
  const args = story.args ?? {};
  return renderToStaticMarkup(story.render(args, { args, globals: {}, loaded: {}, parameters: {} }));
}

export async function createStoryLearningAudit({ root = process.cwd(), categoriesInput = categories, tablesInput = tables } = {}) {
  const pages = [];

  for (const category of Object.keys(categoriesInput)) {
    const storyPath = resolve(root, "stories", category, `${category}.stories.tsx`);
    const source = readFileSync(storyPath, "utf8");
    const storyExports = parseStandardStoryExports(source);
    const module = await import(pathToFileURL(storyPath).href);

    for (const storyExport of storyExports) {
      const story = module[storyExport.exportName];
      const rows = tablesInput[category]?.[storyExport.property] ?? [];
      const displayName = story?.name ?? storyExport.property;
      const html = story?.render ? renderStory(story) : "";
      const exhaustiveValues = exhaustiveSemanticRows(rows).map((row) => row.class);
      const issues = inspectRenderedStory({
        category,
        property: storyExport.property,
        displayName,
        html,
        hasDemo: Boolean(storyExport.demo),
        exhaustiveValues,
        colorReference: isPaletteReference(storyExport.property, rows),
      });

      pages.push({
        category,
        property: storyExport.property,
        displayName,
        exportName: storyExport.exportName,
        issues,
      });
    }
  }

  const failures = pages.filter((page) => page.issues.length);
  const issueCounts = {};
  for (const failure of failures) {
    for (const issue of failure.issues) issueCounts[issue] = (issueCounts[issue] ?? 0) + 1;
  }

  return {
    summary: {
      pages: pages.length,
      passing: pages.length - failures.length,
      failing: failures.length,
      issueCounts,
    },
    pages,
    failures,
  };
}

export function storyLearningAuditToMarkdown(audit) {
  const lines = ["# Story Learning Audit", "", `- Standard property pages: ${audit.summary.pages}`, `- Passing: ${audit.summary.passing}`, `- Failing: ${audit.summary.failing}`, "", "## Issues", "", ...Object.entries(audit.summary.issueCounts).map(([issue, count]) => `- ${issue}: ${count}`)];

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
