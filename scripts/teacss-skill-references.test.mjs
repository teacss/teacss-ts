import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { createGenerator, parseClassToken } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { DEFAULT_BREAKPOINTS, DEFAULT_CONTAINERS, DIRECTIONS, MEDIA_FEATURES, PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "../packages-presets/preset-standard/src/conditions/vocabulary.ts";
import { colors } from "../packages-presets/preset-standard/src/themes/colors.ts";
import { theme } from "../packages-presets/preset-standard/src/themes/index.ts";
import { createPropertyIndex } from "./gen-teacss-skill-references.mjs";

const skillsDir = join(import.meta.dir, "../skills");
const skillDir = join(skillsDir, "teacss");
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
    else if (entry.name.endsWith(".md") || entry.name.endsWith(".mdx")) files.push(path);
  }
  return files;
}

function includesExactCondition(source, token) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`${escaped}(?![\\w\\-/\\[])`).test(source);
}

// Retired names stay detectable so copied legacy examples fail generation.
const RETIRED_BARE_TOKENS = new Set(["mask-g-linear", "mask-g-radial", "mask-g-conic", "divide-x", "divide-y", "space-x-reverse", "space-y-reverse", "space-a-reverse", "space-c-reverse"]);
// `<name>`, `…`, and a capitalized stand-in such as `line-clamp:N` mark a
// placeholder the reader fills in; `$` and `&` are not generatable alone.
const PLACEHOLDER = /[<>…&$A-Z]/;
const TOKEN = /^[a-z][a-z\d-]*:[^\s]+$/;

/**
 * Every class a reader could copy out of a guidance page: inline code spans,
 * `class` attributes in HTML examples, and quoted class strings in TypeScript
 * examples. Each span splits on whitespace so multi-token examples are checked
 * token by token.
 */
function guidanceTokens(source) {
  const spans = [];
  for (const match of source.matchAll(/`([^`\n]+)`/g)) spans.push(match[1]);
  for (const match of source.matchAll(/class(?:Name)?="([^"]*)"/g)) spans.push(match[1]);
  for (const match of source.matchAll(/^\s*"([^"]+)",?$/gm)) spans.push(match[1]);
  const tokens = new Set();
  for (const span of spans) {
    for (const raw of span.split(/\s+/)) {
      const token = raw.replaceAll("\\|", "|").replace(/[.,;]+$/, "");
      if (!token || PLACEHOLDER.test(token)) continue;
      if (TOKEN.test(token) || RETIRED_BARE_TOKENS.has(token)) tokens.add(token);
    }
  }
  return tokens;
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
    const compactSkill = skill.replace(/\s+/g, " ");

    expect(frontmatter.length).toEqual(2);
    expect(frontmatter[0]).toEqual("name: teacss");
    expect(/^description: "[^"]+"$/.test(frontmatter[1] ?? "")).toEqual(true);
    expect(shortDescription.length >= 25 && shortDescription.length <= 64).toEqual(true);
    expect(openai.includes("$teacss")).toEqual(true);
    expect(skill.includes("(property:value | keyword)[!](@condition)*")).toEqual(true);
    expect(compactSkill.includes("Install `teacss`, the scoped `@teacss/*` adapter, and its host tool separately")).toEqual(true);
    expect(compactSkill.includes("`cn` merges conflicts without validating values")).toEqual(true);
    expect(skill.includes("Build adapters are optional")).toEqual(false);
  });

  it("routes interface judgment to the skill that owns each decision", () => {
    const skill = read(join(skillDir, "SKILL.md"));
    const description = skill.match(/^description: "([^"]+)"$/m)?.[1] ?? "";
    const compactSkill = skill.replace(/\s+/g, " ");

    expect(description.includes("interface design decisions")).toEqual(true);
    expect(skill.includes("| Whole screen, flow, or cross-domain review | `better-interface` |")).toEqual(true);
    expect(skill.includes("| Semantics, keyboard, focus, ARIA, reduced motion | `better-accessibility` |")).toEqual(true);
    expect(skill.includes("| Grouping, hierarchy, responsive layout, disclosure | `better-layout` |")).toEqual(true);
    expect(skill.includes("| Labels, instructions, errors, empty states | `better-writing` |")).toEqual(true);
    expect(skill.includes("| Typefaces, measure, wrapping, typographic rhythm | `better-typography` |")).toEqual(true);
    expect(skill.includes("| Palette, contrast, color semantics | `better-colors` |")).toEqual(true);
    expect(skill.includes("| Visual polish, component feel, motion | `better-ui` |")).toEqual(true);
    expect(compactSkill.includes("If an owning skill is unavailable, say that its domain was not reviewed")).toEqual(true);
  });

  it("loads only the references needed for the current development task", () => {
    const skill = read(join(skillDir, "SKILL.md"));
    const openai = read(join(skillDir, "agents/openai.yaml"));
    const referenceTargets = [...skill.matchAll(/\]\((references\/[^)#]+)(?:#[^)]+)?\)/g)].map((match) => match[1]);
    const expectedTargets = [
      "references/classes.md",
      "references/composition.md",
      "references/conditions.md",
      "references/design.md",
      "references/integration-authors.md",
      "references/integrations.md",
      "references/patterns.md",
      "references/presets.md",
      "references/properties/index.md",
      "references/setup.md",
      "references/standard.md",
      "references/syntax.md",
      "references/tooling.md",
    ];
    const defaultPrompt = openai.match(/default_prompt: "([^"]+)"/)?.[1] ?? "";

    expect(referenceTargets.toSorted()).toEqual(expectedTargets.toSorted());
    expect(new Set(referenceTargets).size).toEqual(referenceTargets.length);
    expect(defaultPrompt.includes("only the references needed")).toEqual(true);
  });

  it("contains user development guidance rather than repository process", () => {
    const published = markdownFiles(skillDir)
      .map((path) => read(path))
      .join("\n");
    const forbidden = [/## Working Method/i, /Storybook/i, /coverage snapshot/i, /W3C properties:/i, /bun run gen:skill/i, /bun run verify/i, /rg --files/i, /stories\//i];

    expect(forbidden.filter((pattern) => pattern.test(published))).toEqual([]);
    expect(published.includes("teacss.config.*")).toEqual(true);
    expect(published.includes("no `@theme` directive")).toEqual(true);
    expect(published.includes("`recipe` creates runtime class recipes")).toEqual(true);
    expect(published.includes("defineRecipe")).toEqual(false);
    expect(/\bdr\b/.test(published)).toEqual(false);
  });

  it("keeps every published entry point useful without repository documentation", () => {
    const index = read(join(skillsDir, "index.mdx"));
    const contract = read(join(skillsDir, "llms.md"));
    const entries = `${index}\n${contract}`;
    const forbidden = [/AGENTS\.md/, /README\.md/, /docs\//, /stories\//, /Storybook/i, /packages-(?:engine|integrations|presets)\//, /bun run (?:verify|test|build|typecheck|gen:)/];
    const requiredIndexContent = ['pluginTeacss } from "@teacss/vite"', '@preset "standard"', '@source "./src/**/*.{ts,tsx,html}"', "@teacss;", "(property:value | keyword)[!](@condition)*", 'import { cn } from "teacss"', "Accepted values are prefix-specific"];

    expect(forbidden.filter((pattern) => pattern.test(entries))).toEqual([]);
    expect(requiredIndexContent.filter((phrase) => !index.includes(phrase))).toEqual([]);
    expect(entries.includes("defineRecipe")).toEqual(false);
    expect(contract.includes("## Bundled Reference Map")).toEqual(true);
    expect(index.includes("Design decisions:")).toEqual(false);
    expect(contract.includes("Make design decisions")).toEqual(false);
  });

  it("documents complete setup wiring and source-relative entry paths", () => {
    const setup = read(join(referencesDir, "setup.md"));
    const conditions = read(join(referencesDir, "conditions.md"));
    const integrations = read(join(referencesDir, "integrations.md"));
    const tooling = read(join(referencesDir, "tooling.md"));
    const adapterGuidance = `${setup}\n${integrations}\n${tooling}`;

    expect(setup.includes("Create `index.css` at the project root")).toEqual(true);
    expect(setup.includes('pluginTeacss } from "@teacss/vite"')).toEqual(true);
    expect(setup.includes("`@source` globs are relative to the CSS entry")).toEqual(true);
    expect(setup.includes('use `@source "./**/*.{ts,tsx,html}"`')).toEqual(true);
    expect(setup.includes("top-level empty `@teacss;`")).toEqual(true);
    expect(setup.includes("`@custom` is not a general CSS-variable container")).toEqual(true);
    expect(setup.includes("--font-family-<name>")).toEqual(true);
    expect(setup.includes("Mode blocks are color-only")).toEqual(true);
    expect(setup.includes("`@os-dark` follows the operating-system preference")).toEqual(true);
    expect(conditions.includes("There are no default `.dark` / `.light` aliases")).toEqual(true);
    expect(setup.includes("omitted values come directly from `<html>`")).toEqual(true);
    expect(integrations.includes('import "./index.css";')).toEqual(true);
    expect(integrations.includes("npm, pnpm, Yarn, or Bun")).toEqual(true);
    expect(integrations.includes("| Vite | `@teacss/vite vite`")).toEqual(true);
    expect(integrations.includes("include the generated `tea.css`")).toEqual(true);
    expect(integrations.includes('teacss } from "@teacss/astro"')).toEqual(true);
    expect(integrations.includes('pluginTeacss } from "@teacss/rsbuild"')).toEqual(true);
    expect(integrations.includes('pluginTeacss } from "@teacss/bun"')).toEqual(true);
    expect(integrations.includes('watchTeacssBuild } from "@teacss/bun"')).toEqual(true);
    expect(integrations.includes('pluginTeacss } from "@teacss/postcss"')).toEqual(true);
    expect(tooling.includes('pluginTeacss } from "@teacss/vite"')).toEqual(true);
    expect(integrations.includes("await session.dispose()")).toEqual(true);
    expect(tooling.includes("Install `@teacss/inspector` as a development dependency")).toEqual(true);
    expect(adapterGuidance.includes('from "teacss/vite"')).toEqual(false);
    expect(adapterGuidance.includes('from "teacss/astro"')).toEqual(false);
    expect(adapterGuidance.includes('from "teacss/rsbuild"')).toEqual(false);
    expect(adapterGuidance.includes('from "teacss/bun"')).toEqual(false);
    expect(adapterGuidance.includes('from "teacss/postcss"')).toEqual(false);
    expect(/\boptional peers?\b/i.test(adapterGuidance)).toEqual(false);
    expect(/\bfacade import\b/i.test(adapterGuidance)).toEqual(false);
  });

  it("documents source-transform and low-level integration boundaries", () => {
    const syntax = read(join(referencesDir, "syntax.md"));
    const integrationAuthors = read(join(referencesDir, "integration-authors.md"));
    const requiredSyntax = ["Vite | transforms loaded source modules", "Astro | supported through its Vite integration", "CLI | transforms scanned input", "Rsbuild | unsupported", "Bun Build | unsupported", "PostCSS | unsupported", "`theme()` reads a dot-separated path", "`@screen lt-md`", "`--rewrite`"];
    const requiredLowLevel = [
      "await resolveApplyTokens",
      "missingApplyTokens(resolved)",
      "formatMissingApplyTokens(missing)",
      'utility.kind === "inline"',
      "renderStandaloneApplyUtility(host, utility, filename)",
      "resolveCssFunction(",
      "(start, end) => source.slice(start, end)",
      "resolveScreenQuery",
      "DEFAULT_SOURCE_IGNORE",
      "generateSources",
      "readSourceFile",
      "keep `files[index]` aligned",
    ];

    expect(requiredSyntax.filter((phrase) => !syntax.includes(phrase))).toEqual([]);
    expect(requiredLowLevel.filter((phrase) => !integrationAuthors.includes(phrase))).toEqual([]);
  });

  it("documents the runtime class API without widening its schemas", () => {
    const classes = read(join(referencesDir, "classes.md"));
    const required = ["`root` is not required or special", "`__proto__`", "`toJSON`", "non-empty array to match any listed choice", 'canonical numeric choice key such as `"2"`', "Pass no top-level `className` to a multi-element recipe call", "same loaded `@teacss/classes` module"];

    expect(required.filter((phrase) => !classes.includes(phrase))).toEqual([]);
    expect(classes.includes("Every `styles` key is ordinary")).toEqual(false);
    expect(classes.includes("`teacss` directly re-exports them")).toEqual(true);
  });

  it("distinguishes numeric spacing from named theme tokens", () => {
    const standard = read(join(referencesDir, "standard.md"));

    expect(standard.includes("`p:4`")).toEqual(true);
    expect(standard.includes("`p:4x`")).toEqual(true);
    expect(standard.includes("calc(var(--spacing) * 4)")).toEqual(true);
    expect(standard.includes("`5x` is `1.5rem`")).toEqual(true);
    expect(standard.includes("not a linear numeric sequence")).toEqual(true);
    expect(standard.includes("| container `1c…9c` (rem) | 16 | 20 | 28 | 42 | 48 | 56 | 64 | 72 | 80 |")).toEqual(true);
    expect(standard.includes("| radius (px) | 3 | 4 | 6 | 8 | 12 | 16 | 20 | 24 | 32 |")).toEqual(true);
    expect(standard.includes("| font weight | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |")).toEqual(true);
    expect(standard.includes("`transition-duration:75` → `75ms`")).toEqual(true);
    expect(standard.includes("`brightness:50` → `50%`")).toEqual(true);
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
    expect(index.includes("authoritative for built-in names")).toEqual(true);
    expect(index.includes("editor completion")).toEqual(false);
    expect(index.includes("`Tier: experimental` marks")).toEqual(true);
    expect(propertyFiles.filter((entry) => /(?:Rule kind|Token kinds):/.test(read(join(propertiesDir, entry.name)))).map((entry) => entry.name)).toEqual([]);
    expect(propertyFiles.filter((entry) => /## Notes\s*$/.test(read(join(propertiesDir, entry.name)))).map((entry) => entry.name)).toEqual([]);
  });

  it("keeps the documented radius scale complete", async () => {
    const radius = read(join(propertiesDir, "border-radius.md"));
    const corner = read(join(propertiesDir, "corner.md"));
    const keys = Object.keys(theme.radius);
    const range = `${keys[0]}…${keys.at(-1)}`;
    const tokens = keys.flatMap((value) => [`rd:${value}`, `corner:${value}`]);
    const generator = await createGenerator({ presets: [presetStandard()] });
    const { matched } = await generator.generate(tokens, { minify: true, preflights: false });

    expect(radius.includes(`theme scale \`${range}\``)).toEqual(true);
    expect(corner.includes(`theme scale \`${range}\``)).toEqual(true);
    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("documents core spacing families that cannot be inferred from theme names", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const cases = {
      "inset.md": {
        forms: ["1x…9x", "-1x…-9x", "numeric spacing", "lengths and percentages", "fractions", "auto"],
        tokens: ["i:4", "i:-4", "i:4x", "i:-4x", "i:10px", "i:-10%", "i:1/2", "i:auto"],
      },
      "margin.md": {
        forms: ["1x…9x", "-1x…-9x", "numeric spacing", "lengths and percentages", "fractions", "auto"],
        tokens: ["m:4", "m:-4", "m:4x", "m:-4x", "m:10px", "m:-10%", "m:1/2", "m:auto"],
      },
      "space.md": {
        forms: ["1x…9x", "-1x…-9x", "numeric spacing", "lengths and percentages", "fractions"],
        tokens: ["space-x:4", "space-x:-4", "space-x:4x", "space-x:-4x", "space-x:10px", "space-x:-10%", "space-x:1/2"],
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
    const tokens = [
      "p:4",
      "p:4x",
      "m-t:-2",
      "bg-color:red-500",
      "text-color:white",
      "bg-color:red-600@hover",
      "p:4@md",
      "p:10@lang-zh-HK",
      "p:10@!lang-en",
      "p:4@lang-zh-Hant-HK",
      "p:4@lang-es-419",
      "content:empty@::before",
      "divide-x-width:1",
      "mask-g-linear:on",
      "container-type:inline-size",
      "grid-columns:2@container-sm",
    ];
    const { matched } = await generator.generate(tokens, {
      minify: true,
      preflights: false,
    });

    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("classifies the nine migrated forms as declarations and rejects retired bare rules", async () => {
    const tokens = ["divide-x-width:1", "divide-y-width:1", "mask-g-linear:on", "mask-g-radial:on", "mask-g-conic:on", "space-x-reverse:on", "space-y-reverse:on", "space-a-reverse:on", "space-c-reverse:on"];
    const source = tokens.map((token) => `\`${token}\``).join(" ");
    expect([...guidanceTokens(source)]).toEqual(tokens);
    expect(tokens.every((token) => parseClassToken(token)?.keyword === false)).toEqual(true);
    const generator = await createGenerator({ presets: [presetStandard()] });
    const { matched } = await generator.generate([...tokens, ...RETIRED_BARE_TOKENS], { preflights: false, safelist: false });
    expect([...matched]).toEqual(tokens);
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

  it("keeps design guidance decision-shaped and executable", async () => {
    const design = read(join(referencesDir, "design.md"));
    const patterns = read(join(referencesDir, "patterns.md"));
    const required = ["outer = inner + padding", "@focus-visible", "@motion-reduce", "@user-invalid", "@transparency-reduce", "@container-md", "shadow-outline-width:2"];
    // Retired spellings and other-framework habits that would emit nothing.
    const forbidden = [/\bposition:(?:static|relative|absolute|fixed|sticky)\b/, /\bshadow-(?:sm|md|lg)\b/, /\brounded-/, /\bhover:[a-z-]+:/, /\bmd:[a-z-]+:/];
    const tokens = [...new Set([...guidanceTokens(design), ...guidanceTokens(patterns)])];
    const generator = await createGenerator({ presets: [presetStandard()] });
    const { matched } = await generator.generate(tokens, { minify: true, preflights: false });

    expect(design.includes("[skill routing](../SKILL.md#route-interface-decisions)")).toEqual(true);
    expect(patterns.includes("TeaCSS implementation blueprints")).toEqual(true);
    expect(design.includes("## Reviewing")).toEqual(false);
    expect(design.includes("](patterns.md)")).toEqual(true);
    expect(required.filter((phrase) => !`${design}\n${patterns}`.includes(phrase))).toEqual([]);
    expect(forbidden.filter((pattern) => pattern.test(`${design}\n${patterns}`))).toEqual([]);
    expect(tokens.length > 150).toEqual(true);
    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("keeps published Markdown and MDX self-contained", () => {
    const broken = [];
    const escaped = [];
    const external = [];
    const externalReferences = [];
    const mdxDependencies = [];
    const repositoryDependencies = [];

    for (const file of markdownFiles(skillsDir)) {
      const source = read(file);
      const prose = source.replace(/```[\s\S]*?```/g, "");
      if (/(?:https?:\/\/|www\.)/i.test(prose)) {
        externalReferences.push(relative(skillsDir, file));
      }
      if (/(?:^|[\s("'`])(?:\.\.\/)*(?:AGENTS\.md|README\.md|docs\/|stories\/|packages-(?:engine|integrations|presets)\/)/m.test(prose)) {
        repositoryDependencies.push(relative(skillsDir, file));
      }
      for (const match of prose.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
        const target = match[1].trim();
        if (target.startsWith("#")) continue;
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) {
          external.push(`${relative(skillsDir, file)}: ${target}`);
          continue;
        }
        const targetPath = target.split(/[?#]/)[0].replace(/^<|>$/g, "");
        if (!targetPath) continue;
        const path = resolve(dirname(file), targetPath);
        const fromSkills = relative(skillsDir, path);
        if (fromSkills === ".." || fromSkills.startsWith("../") || isAbsolute(fromSkills)) {
          escaped.push(`${relative(skillsDir, file)}: ${target}`);
        } else if (!existsSync(path)) {
          broken.push(`${relative(skillsDir, file)}: ${target}`);
        }
      }

      if (/^(?:import|export)\s+.+\sfrom\s+["'][^"']+["'];?\s*$/m.test(prose)) {
        mdxDependencies.push(relative(skillsDir, file));
      }
    }

    expect(broken).toEqual([]);
    expect(escaped).toEqual([]);
    expect(external).toEqual([]);
    expect(externalReferences).toEqual([]);
    expect(mdxDependencies).toEqual([]);
    expect(repositoryDependencies).toEqual([]);
  });

  it("stays compact when references are loaded by development task", () => {
    const allFiles = markdownFiles(skillDir);
    const propertyFiles = markdownFiles(propertiesDir);
    const primaryFiles = allFiles.filter((path) => !path.startsWith(`${propertiesDir}/`));
    const propertySizes = propertyFiles.map((path) => statSync(path).size);
    const primarySizes = primaryFiles.map((path) => statSync(path).size);
    const primaryBytes = primarySizes.reduce((total, size) => total + size, 0);
    const propertyBytes = propertySizes.reduce((total, size) => total + size, 0);

    expect(primaryBytes < 100_000).toEqual(true);
    expect(Math.max(...primarySizes) < 18_000).toEqual(true);
    expect(propertyBytes < 350_000).toEqual(true);
    expect(Math.max(...propertySizes) < 45_000).toEqual(true);
    expect(statSync(join(skillDir, "SKILL.md")).size < 5_000).toEqual(true);
  });

  it("keeps the Skill generator and contract tests independent from stories", () => {
    const generator = read(join(import.meta.dir, "gen-teacss-skill-references.mjs"));
    const test = read(import.meta.path);

    expect(/from\s+["']\.\.\/stories\//.test(generator)).toEqual(false);
    expect(/from\s+["']\.\.\/stories\//.test(test)).toEqual(false);
  });
});
