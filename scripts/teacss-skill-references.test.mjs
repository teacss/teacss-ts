import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { DEFAULT_BREAKPOINTS, DEFAULT_CONTAINERS, DIRECTIONS, MEDIA_FEATURES, PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "../packages-presets/preset-standard/src/conditions/vocabulary.ts";
import { colors } from "../packages-presets/preset-standard/src/themes/colors.ts";
import { theme } from "../packages-presets/preset-standard/src/themes/index.ts";
import { createPropertyIndex } from "./gen-teacss-skill-references.mjs";

const skillDir = join(import.meta.dir, "../skills/teacss");
const referencesDir = join(skillDir, "references");
const propertiesDir = join(referencesDir, "properties");

function read(path) {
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

function propertyExamples(source) {
  const examples = [];
  for (const line of source.split("\n")) {
    const cell = line.match(/^\| .*? \| .*? \| (.*) \|$/)?.[1];
    if (!cell || cell === "Examples") continue;
    for (const match of cell.matchAll(/`([^`]+)`/g)) examples.push(match[1].replaceAll("\\|", "|"));
  }
  return examples;
}

describe("TeaCSS skill", () => {
  it("keeps discovery metadata valid and development-focused", () => {
    const skill = read(join(skillDir, "SKILL.md"));
    const openai = read(join(skillDir, "agents/openai.yaml"));
    const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/)?.[1].split("\n") ?? [];
    const shortDescription = openai.match(/short_description: "([^"]+)"/)?.[1] ?? "";

    expect(frontmatter.length).toEqual(2);
    expect(frontmatter[0]).toEqual("name: teacss");
    expect(/^description: "[^"]+"$/.test(frontmatter[1] ?? "")).toEqual(true);
    expect(shortDescription.length >= 25 && shortDescription.length <= 64).toEqual(true);
    expect(openai.includes("$teacss")).toEqual(true);
    expect(skill.includes("## Write utilities")).toEqual(true);
    expect(skill.includes("## Configure an application")).toEqual(true);
    expect(skill.includes("## Compose component classes")).toEqual(true);
  });

  it("contains user development guidance rather than repository process", () => {
    const published = markdownFiles(skillDir)
      .map((path) => read(path))
      .join("\n");
    const forbidden = [/## Working Method/i, /Storybook/i, /coverage snapshot/i, /W3C properties:/i, /bun run gen:skill/i, /bun run verify/i, /rg --files/i, /stories\//i];

    expect(forbidden.filter((pattern) => pattern.test(published))).toEqual([]);
    expect(published.includes("teacss.config.*")).toEqual(true);
    expect(published.includes("no `@theme` directive")).toEqual(true);
    expect(published.includes("`dr` is short for `defineRecipe`")).toEqual(true);
  });

  it("documents complete setup wiring and source-relative entry paths", () => {
    const setup = read(join(referencesDir, "setup.md"));
    const integrations = read(join(referencesDir, "integrations.md"));
    const tooling = read(join(referencesDir, "tooling.md"));

    expect(setup.includes("Create `index.css` at the project root")).toEqual(true);
    expect(setup.includes("`@source` globs are relative to the CSS entry")).toEqual(true);
    expect(setup.includes('use `@source "./**/*.{ts,tsx,html}"`')).toEqual(true);
    expect(setup.includes("top-level empty `@teacss;`")).toEqual(true);
    expect(integrations.includes('import "./index.css";')).toEqual(true);
    expect(integrations.includes("include the generated `tea.css`")).toEqual(true);
    expect(tooling.includes("bun add -d @teacss/inspector")).toEqual(true);
  });

  it("documents the runtime class API without widening its schemas", () => {
    const classes = read(join(referencesDir, "classes.md"));
    const required = ["`root` is not required or special", "`__proto__`", "`toJSON`", "non-empty array to match any listed choice", 'canonical numeric choice key such as `"2"`', "Pass no top-level `className` to a multi-element recipe call", "exact definer function"];

    expect(required.filter((phrase) => !classes.includes(phrase))).toEqual([]);
    expect(classes.includes("Every `styles` key is ordinary")).toEqual(false);
    expect(classes.includes("separate `defineRecipe` export")).toEqual(true);
  });

  it("distinguishes numeric spacing from named theme tokens", () => {
    const standard = read(join(referencesDir, "standard.md"));

    expect(standard.includes("`p:4`")).toEqual(true);
    expect(standard.includes("`p:4x`")).toEqual(true);
    expect(standard.includes("calc(var(--spacing) * 4)")).toEqual(true);
    expect(standard.includes("`5x` is `1.5rem`")).toEqual(true);
    expect(standard.includes("not a linear numeric sequence")).toEqual(true);
  });

  it("keeps a flat property reference independent from presentation categories", () => {
    const entries = readdirSync(propertiesDir, { withFileTypes: true });
    const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".md"));
    const directories = entries.filter((entry) => entry.isDirectory());
    const propertyFiles = files.filter((entry) => entry.name !== "index.md");
    const invalidPages = propertyFiles.map((entry) => read(join(propertiesDir, entry.name))).filter((source) => !/^# `[^`]+`$/m.test(source) || !source.includes("## Accepted forms"));
    const index = read(join(propertiesDir, "index.md"));
    const missingRoutes = propertyFiles.filter((entry) => !index.includes(`](${entry.name})`));

    expect(directories.map((entry) => entry.name)).toEqual([]);
    expect(propertyFiles.length > 0).toEqual(true);
    expect(invalidPages.length).toEqual(0);
    expect(missingRoutes.map((entry) => entry.name)).toEqual([]);
    expect(index).toEqual(createPropertyIndex());
  });

  it("documents core spacing families that cannot be inferred from theme names", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const cases = {
      "inset.md": {
        forms: ["1x…9x", "-1x…-9x", "numeric spacing", "lengths and percentages", "fractions", "auto"],
        tokens: ["i:4", "i:-4", "i:4x", "i:-4x", "i:10px", "i:-10%", "i:1/2", "i:auto"],
      },
      "margin.md": {
        forms: ["1x…9x", "-1x…-9x", "numeric spacing", "lengths and percentages", "fractions", "auto", "full"],
        tokens: ["m:4", "m:-4", "m:4x", "m:-4x", "m:10px", "m:-10%", "m:1/2", "m:auto", "m:full"],
      },
      "space.md": {
        forms: ["1x…9x", "-1x…-9x", "numeric spacing", "lengths and percentages", "fractions", "full"],
        tokens: ["space-x:4", "space-x:-4", "space-x:4x", "space-x:-4x", "space-x:10px", "space-x:-10%", "space-x:1/2", "space-x:full"],
      },
    };
    const missingDocumentation = [];
    const tokens = [];

    for (const [file, { forms, tokens: fileTokens }] of Object.entries(cases)) {
      const source = read(join(propertiesDir, file));
      tokens.push(...fileTokens);
      for (const form of forms) if (!source.includes(form)) missingDocumentation.push(`${file}: ${form}`);
    }

    const { matched } = await generator.generate(tokens, { minify: true, preflights: false });
    expect(missingDocumentation).toEqual([]);
    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("lists closed named vocabularies instead of unusable remainder counts", async () => {
    const propertySources = markdownFiles(propertiesDir)
      .map((path) => read(path))
      .join("\n");
    const animation = read(join(propertiesDir, "animation.md"));
    const animationNames = Object.keys(theme.animation.keyframes);
    const generator = await createGenerator({ presets: [presetStandard()] });
    const tokens = animationNames.map((name) => `animation:${name}`);
    const { matched } = await generator.generate(tokens, { minify: true, preflights: false });

    expect(propertySources.includes("documented names")).toEqual(false);
    expect(propertySources.includes("additional documented names")).toEqual(false);
    expect(animationNames.filter((name) => !animation.includes(name))).toEqual([]);
    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("keeps closed condition names and the semantic color grammar available", () => {
    const conditions = read(join(referencesDir, "conditions.md"));
    const standard = read(join(referencesDir, "standard.md"));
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
    const missingColors = [...families, ...steps].filter((value) => !standard.includes(value));

    expect(missingConditions).toEqual([]);
    expect(missingColors).toEqual([]);
    expect(standard.includes("oklch(")).toEqual(false);
  });

  it("keeps representative Skill examples executable by Standard", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const tokens = ["p:4", "p:4x", "m-t:-2", "bg-color:red-500", "text-color:white", "bg-color:red-600@hover", "p:4@md", "content:empty@::before", "hstack", "truncate", "container-type:inline-size", "grid-columns:2@container-sm"];
    const { matched } = await generator.generate(tokens, {
      minify: true,
      preflights: false,
    });

    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("keeps every property example executable by Standard", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const tokens = [
      ...new Set(
        markdownFiles(propertiesDir)
          .filter((path) => !path.endsWith("/index.md"))
          .flatMap((path) => propertyExamples(read(path))),
      ),
    ];
    const { matched } = await generator.generate(tokens, {
      minify: true,
      preflights: false,
    });

    expect(tokens.length > 1_000).toEqual(true);
    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("keeps every relative Markdown link resolvable", () => {
    const broken = [];

    for (const file of markdownFiles(skillDir)) {
      const source = read(file);
      for (const match of source.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
        const target = match[1];
        if (/^(?:https?:|mailto:|#)/.test(target)) continue;
        const targetPath = target.split("#")[0];
        if (!targetPath.endsWith(".md")) continue;
        const path = resolve(dirname(file), targetPath);
        if (!existsSync(path)) broken.push(`${file}: ${target}`);
      }
    }

    expect(broken).toEqual([]);
  });

  it("stays compact when references are loaded by development task", () => {
    const allFiles = markdownFiles(skillDir);
    const propertyFiles = markdownFiles(propertiesDir);
    const primaryFiles = allFiles.filter((path) => !path.startsWith(`${propertiesDir}/`));
    const propertySizes = propertyFiles.map((path) => statSync(path).size);
    const primaryBytes = primaryFiles.reduce((total, path) => total + statSync(path).size, 0);
    const propertyBytes = propertySizes.reduce((total, size) => total + size, 0);

    expect(primaryBytes < 70_000).toEqual(true);
    expect(propertyBytes < 350_000).toEqual(true);
    expect(Math.max(...propertySizes) < 45_000).toEqual(true);
    expect(statSync(join(skillDir, "SKILL.md")).size < 6_000).toEqual(true);
  });

  it("keeps the Skill generator and contract tests independent from stories", () => {
    const generator = read(join(import.meta.dir, "gen-teacss-skill-references.mjs"));
    const test = read(import.meta.path);

    expect(/from\s+["']\.\.\/stories\//.test(generator)).toEqual(false);
    expect(/from\s+["']\.\.\/stories\//.test(test)).toEqual(false);
  });
});
