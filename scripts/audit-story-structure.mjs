import { readdirSync, readFileSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export const storyGroups = ["concepts", "icons", "official", "standard"];

function filesUnder(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...filesUnder(path));
    else files.push(path);
  }
  return files;
}

function workspacePath(root, path) {
  return relative(root, path).split(sep).join("/");
}

function shortcutExportName(name) {
  return name
    .split("-")
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join("");
}

export function inspectOfficialStory(path, source) {
  const shortcut = basename(path, ".stories.tsx");
  const section = path.split("/").at(-2);
  const expectedTitle = `official/${section}`;
  const expectedExport = shortcutExportName(shortcut);
  const issues = [];
  const title = /title:\s*"([^"]+)"/u.exec(source)?.[1];
  const exports = [...source.matchAll(/^export const ([A-Za-z_$][\w$]*)\s*=/gmu)].map((match) => match[1]);
  const storyName = /meta\.story\(\{\s*name:\s*"([^"]+)"\s*\}\)/u.exec(source)?.[1];

  if (title !== expectedTitle) issues.push(`${path}: title must be ${expectedTitle}`);
  if (exports.length !== 1 || exports[0] !== expectedExport) issues.push(`${path}: export must be ${expectedExport}`);
  if (storyName !== shortcut) issues.push(`${path}: story name must be ${shortcut}`);
  const localGallery = /component:\s*VariantGrid/u.test(source) && /args:\s*\{\s*rows(?:\s*,\s*title:\s*"[^"]+")?\s*\}/u.test(source);
  const learningGallery = new RegExp(`officialStory\\(\\s*"official-${section}--${shortcut}"\\s*,\\s*rows\\s*,\\s*\\[`, "u").test(source) && /const rows\s*=/u.test(source) && /from "\.\.\/officialLearning"/u.test(source) && !/args:\s*\{\s*rows/u.test(source);
  if (!localGallery && !learningGallery) issues.push(`${path}: meta must render local VariantGrid rows or an explicit Official learning manifest`);
  return issues;
}

export function auditStoryStructure({ root = process.cwd() } = {}) {
  const storiesRoot = resolve(root, "stories");
  const files = filesUnder(storiesRoot);
  const storyPaths = files.filter((path) => path.endsWith(".stories.tsx"));
  const testPaths = files.filter((path) => /\.test\.tsx?$/u.test(path));
  const relativeStoryPaths = storyPaths.map((path) => workspacePath(root, path));
  const issues = [];

  const groups = readdirSync(storiesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  if (groups.join("\0") !== [...storyGroups].sort().join("\0")) issues.push(`stories: expected groups ${storyGroups.join(", ")}; received ${groups.join(", ")}`);

  const titles = new Map();
  for (const [index, path] of storyPaths.entries()) {
    const relativePath = relativeStoryPaths[index];
    const source = readFileSync(path, "utf8");
    const group = relativePath.split("/")[1];
    const title = /title:\s*"([^"]+)"/u.exec(source)?.[1];
    if (title == null) issues.push(`${relativePath}: static title is missing`);
    else if (!title.startsWith(`${group}/`)) issues.push(`${relativePath}: title must start with ${group}/`);
    const sharedOfficialTitle = (title === "official/commons" && relativePath.startsWith("stories/official/commons/")) || (title === "official/components" && relativePath.startsWith("stories/official/components/"));
    if (title != null && titles.has(title) && !sharedOfficialTitle) issues.push(`${relativePath}: duplicate title ${title} also belongs to ${titles.get(title)}`);
    else if (title != null) titles.set(title, relativePath);

    if (relativePath.startsWith("stories/official/")) issues.push(...inspectOfficialStory(relativePath, source));
    if (relativePath.startsWith("stories/standard/")) {
      const category = relativePath.split("/")[2];
      if (!source.includes(`const story = standardStories("${category}");`) || source.includes("standardStory(")) issues.push(`${relativePath}: bind standardStories to ${category} exactly once`);
    }
  }

  for (const path of testPaths) {
    const source = readFileSync(path, "utf8");
    if (source.includes('from "react-dom/server"')) issues.push(`${workspacePath(root, path)}: import the shared Storybook test renderer`);
  }

  const officialPackageStories = filesUnder(resolve(root, "packages-presets/preset-official")).filter((path) => path.endsWith(".stories.tsx"));
  for (const path of officialPackageStories) issues.push(`${workspacePath(root, path)}: move official preset stories under stories/official`);

  return {
    summary: {
      groups: groups.length,
      stories: storyPaths.length,
      official: relativeStoryPaths.filter((path) => path.startsWith("stories/official/")).length,
      standard: relativeStoryPaths.filter((path) => path.startsWith("stories/standard/")).length,
      testFiles: testPaths.length,
    },
    issues,
  };
}

export function storyStructureAuditToMarkdown(audit) {
  const { groups, stories, official, standard, testFiles } = audit.summary;
  return [
    "# Story Structure Audit",
    "",
    `- Public groups: ${groups}`,
    `- Story files: ${stories}`,
    `- Official preset stories: ${official}`,
    `- Standard story files: ${standard}`,
    `- Story test files: ${testFiles}`,
    `- Issues: ${audit.issues.length}`,
    ...(audit.issues.length ? ["", "## Issues", "", ...audit.issues.map((issue) => `- ${issue}`)] : []),
    "",
  ].join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const audit = auditStoryStructure();
  console.log(storyStructureAuditToMarkdown(audit));
  if (audit.issues.length) process.exitCode = 1;
}
