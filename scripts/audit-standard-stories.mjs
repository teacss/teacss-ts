import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { categories } from "../stories/_vocab/categories.ts";
import tables from "../stories/_vocab/tables.generated.ts";

const STANDARD_STORY_RE = /standardStory\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*(?:,\s*([A-Za-z_$][\w$]*))?\s*\)/g;
const STANDARD_STORY_EXPORT_RE = /export\s+const\s+([A-Za-z_$][\w$]*)[^=]*=\s*(?:\{\s*\.\.\.\s*)?standardStory\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*(?:,\s*([A-Za-z_$][\w$]*))?\s*\)/g;
const colorCssRe = /(?:^|-)color:|var\(--color-|color-mix\(|currentColor|#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl|lab|lch|oklab|oklch)\(/;
const lengthCssRe =
  /var\(--(?:spacing|container|font-size|line-height|letter-spacing|word-spacing|radius|blur)-|-?\d+(?:\.\d+)?(?:px|pt|pc|in|cm|mm|rpx|%|em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)\b|calc\(var\(--spacing\)|\b(?:min-content|max-content|fit-content|stretch)\b/;

export function uniqueProperties(groups) {
  const seen = new Set();
  const properties = [];
  for (const group of groups) {
    if (seen.has(group.property)) continue;
    seen.add(group.property);
    properties.push(group.property);
  }
  return properties;
}

export function parseStandardStories(source) {
  const stories = [];
  for (const match of source.matchAll(STANDARD_STORY_RE)) {
    stories.push({
      category: match[1],
      property: match[2],
      demo: match[3] ?? null,
    });
  }
  return stories;
}

export function parseStandardStoryExports(source) {
  const stories = [];
  for (const match of source.matchAll(STANDARD_STORY_EXPORT_RE)) {
    stories.push({
      exportName: match[1],
      category: match[2],
      property: match[3],
      demo: match[4] ?? null,
    });
  }
  return stories;
}

function referenceProfileFor(property, rows) {
  if (property.includes("color") || rows.some((row) => colorCssRe.test(row.css))) return "color";
  if (rows.some((row) => lengthCssRe.test(row.css))) return "length";
  return "semantic";
}

function storyPathFor(root, category) {
  return join(root, "stories", category, `${category}.stories.tsx`);
}

export function createStandardStoryAudit({ root = process.cwd(), categoriesInput = categories, tablesInput = tables, readFile = readFileSync, fileExists = existsSync } = {}) {
  const categorySummaries = [];
  const pages = [];
  const missingStories = [];
  const extraStories = [];
  const missingGeneratedRows = [];

  for (const [category, groups] of Object.entries(categoriesInput)) {
    const properties = uniqueProperties(groups);
    const table = tablesInput[category] ?? {};
    const storyPath = storyPathFor(root, category);
    const storySource = fileExists(storyPath) ? readFile(storyPath, "utf8") : "";
    const stories = parseStandardStories(storySource).filter((story) => story.category === category);
    const storyByProperty = new Map(stories.map((story) => [story.property, story]));
    const propertiesSet = new Set(properties);

    for (const story of stories) {
      if (!propertiesSet.has(story.property)) extraStories.push({ category, property: story.property, storyFile: relative(root, storyPath) });
    }

    let categoryTokens = 0;
    let categoryWithDemo = 0;
    let categoryWithoutDemo = 0;

    for (const property of properties) {
      const rows = table[property] ?? [];
      const story = storyByProperty.get(property) ?? null;
      const tokenCount = rows.length;
      const hasDemo = Boolean(story?.demo);
      categoryTokens += tokenCount;
      if (hasDemo) categoryWithDemo += 1;
      else categoryWithoutDemo += 1;
      if (!story) missingStories.push({ category, property, storyFile: relative(root, storyPath) });
      if (!tokenCount) missingGeneratedRows.push({ category, property });

      pages.push({
        category,
        property,
        tokens: tokenCount,
        hasStory: Boolean(story),
        hasDemo,
        demo: story?.demo ?? null,
        referenceProfile: referenceProfileFor(property, rows),
      });
    }

    categorySummaries.push({
      category,
      pages: properties.length,
      tokens: categoryTokens,
      withDemo: categoryWithDemo,
      withoutDemo: categoryWithoutDemo,
      storyFile: relative(root, storyPath),
    });
  }

  return {
    summary: {
      categories: categorySummaries.length,
      pages: pages.length,
      tokens: pages.reduce((total, page) => total + page.tokens, 0),
      withDemo: pages.filter((page) => page.hasDemo).length,
      withoutDemo: pages.filter((page) => !page.hasDemo).length,
      missingStories: missingStories.length,
      extraStories: extraStories.length,
      missingGeneratedRows: missingGeneratedRows.length,
    },
    categorySummaries,
    pages,
    missingStories,
    extraStories,
    missingGeneratedRows,
  };
}

function markdownTable(rows, columns) {
  const header = `| ${columns.map((column) => column.title).join(" | ")} |`;
  const divider = `| ${columns.map(() => "---").join(" | ")} |`;
  const body = rows.map((row) => `| ${columns.map((column) => String(column.value(row))).join(" | ")} |`);
  return [header, divider, ...body].join("\n");
}

export function auditToMarkdown(audit) {
  const topMissingDemos = audit.pages
    .filter((page) => !page.hasDemo)
    .sort((a, b) => b.tokens - a.tokens || a.category.localeCompare(b.category) || a.property.localeCompare(b.property))
    .slice(0, 30);

  const lines = [
    "# Standard Story Audit",
    "",
    `- Categories: ${audit.summary.categories}`,
    `- Standard property pages: ${audit.summary.pages}`,
    `- Generated token rows: ${audit.summary.tokens}`,
    `- Pages with authored Core examples: ${audit.summary.withDemo}`,
    `- Pages without authored Core examples: ${audit.summary.withoutDemo}`,
    `- Missing story exports: ${audit.summary.missingStories}`,
    `- Extra story exports: ${audit.summary.extraStories}`,
    `- Empty generated references: ${audit.summary.missingGeneratedRows}`,
    "",
    "## Category Coverage",
    "",
    markdownTable(audit.categorySummaries, [
      { title: "Category", value: (row) => row.category },
      { title: "Pages", value: (row) => row.pages },
      { title: "Tokens", value: (row) => row.tokens },
      { title: "With demo", value: (row) => row.withDemo },
      { title: "Without demo", value: (row) => row.withoutDemo },
    ]),
    "",
    "## Largest Pages Without Authored Core Examples",
    "",
    markdownTable(topMissingDemos, [
      { title: "Category", value: (row) => row.category },
      { title: "Property", value: (row) => row.property },
      { title: "Tokens", value: (row) => row.tokens },
      { title: "Reference", value: (row) => row.referenceProfile },
    ]),
  ];

  if (audit.missingStories.length) {
    lines.push(
      "",
      "## Missing Story Exports",
      "",
      markdownTable(audit.missingStories, [
        { title: "Category", value: (row) => row.category },
        { title: "Property", value: (row) => row.property },
        { title: "Expected file", value: (row) => row.storyFile },
      ]),
    );
  }

  if (audit.extraStories.length) {
    lines.push(
      "",
      "## Extra Story Exports",
      "",
      markdownTable(audit.extraStories, [
        { title: "Category", value: (row) => row.category },
        { title: "Property", value: (row) => row.property },
        { title: "Story file", value: (row) => row.storyFile },
      ]),
    );
  }

  return `${lines.join("\n")}\n`;
}

export function hasStandardStoryAuditFailures(audit) {
  const { withoutDemo, missingStories, extraStories, missingGeneratedRows } = audit.summary;
  return withoutDemo > 0 || missingStories > 0 || extraStories > 0 || missingGeneratedRows > 0;
}

if (import.meta.main) {
  const audit = createStandardStoryAudit();
  if (process.argv.includes("--json")) console.log(JSON.stringify(audit, null, 2));
  else console.log(auditToMarkdown(audit));
  if (hasStandardStoryAuditFailures(audit)) process.exitCode = 1;
}
