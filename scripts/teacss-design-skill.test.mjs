import { describe, expect, it } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";

const skillsDir = join(import.meta.dir, "../skills");
const skillDir = join(skillsDir, "teacss-design");
const referencesDir = join(skillDir, "references");

// Bare Standard tokens carry no colon, so the token filter below cannot spot them.
// They are validated explicitly wherever a design document writes one.
const BARE_TOKENS = new Set(["hstack", "vstack", "centered", "inline-centered", "truncate", "skeleton", "divide-x", "divide-y", "reset-heading", "reset-list", "reset-button", "reset-select", "reset-textarea", "reset-input", "reset-checkbox", "reset-radio"]);
// `<name>`, `…`, and a capitalized stand-in such as `line-clamp:N` mark a
// placeholder the reader fills in; `$` and `&` are not generatable on their own.
const PLACEHOLDER = /[<>…&$A-Z]/;
const TOKEN = /^[a-z][a-z\d-]*:[^\s]+$/;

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

/**
 * Every candidate a reader could copy: inline code spans, `class` attributes in
 * HTML examples, and quoted class strings in TypeScript examples. Each span is
 * split on whitespace so a multi-token example is checked token by token.
 */
function candidateTokens(source) {
  const spans = [];
  for (const match of source.matchAll(/`([^`\n]+)`/g)) spans.push(match[1]);
  for (const match of source.matchAll(/class(?:Name)?="([^"]*)"/g)) spans.push(match[1]);
  for (const match of source.matchAll(/^\s*"([^"]+)",?$/gm)) spans.push(match[1]);
  const tokens = new Set();
  for (const span of spans) {
    for (const raw of span.split(/\s+/)) {
      const token = raw.replaceAll("\\|", "|").replace(/[.,;]+$/, "");
      if (!token || PLACEHOLDER.test(token)) continue;
      if (TOKEN.test(token) || BARE_TOKENS.has(token)) tokens.add(token);
    }
  }
  return tokens;
}

describe("TeaCSS design skill", () => {
  it("keeps discovery metadata valid and design-focused", () => {
    const skill = read(join(skillDir, "SKILL.md"));
    const openai = read(join(skillDir, "agents/openai.yaml"));
    const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/)?.[1].split("\n") ?? [];
    const shortDescription = openai.match(/short_description: "([^"]+)"/)?.[1] ?? "";

    expect(frontmatter.length).toEqual(2);
    expect(frontmatter[0]).toEqual("name: teacss-design");
    expect(/^description: "[^"]+"$/.test(frontmatter[1] ?? "")).toEqual(true);
    expect(shortDescription.length >= 25 && shortDescription.length <= 64).toEqual(true);
    expect(openai.includes("$teacss-design")).toEqual(true);
    expect(skill.includes("## Core principles")).toEqual(true);
    expect(skill.includes("## Common mistakes")).toEqual(true);
    expect(skill.includes("## Review output")).toEqual(true);
  });

  it("routes every reference from the entry point", () => {
    const skill = read(join(skillDir, "SKILL.md"));
    const references = readdirSync(referencesDir).filter((name) => name.endsWith(".md"));

    expect(references.length > 0).toEqual(true);
    expect(references.filter((name) => !skill.includes(`](references/${name})`))).toEqual([]);
  });

  it("keeps every documented class executable by Standard", async () => {
    const tokens = [...new Set(markdownFiles(skillDir).flatMap((path) => [...candidateTokens(read(path))]))];
    const generator = await createGenerator({ presets: [presetStandard()] });
    const { matched } = await generator.generate(tokens, { minify: true, preflights: false });

    expect(tokens.length > 200).toEqual(true);
    expect(tokens.filter((token) => !matched.has(token))).toEqual([]);
  });

  it("teaches design decisions instead of re-listing the vocabulary", () => {
    const published = markdownFiles(skillDir)
      .map((path) => read(path))
      .join("\n");
    // Retired spellings and framework habits that would silently emit nothing.
    const forbidden = [/\bposition:(?:static|relative|absolute|fixed|sticky)\b/, /\bshadow-(?:sm|md|lg)\b/, /\brounded-/, /\bhover:[a-z-]+:/, /\bmd:[a-z-]+:/, /`-m[a-z-]*:\d/];

    expect(forbidden.filter((pattern) => pattern.test(published))).toEqual([]);
    expect(published.includes("@focus-visible")).toEqual(true);
    expect(published.includes("@motion-reduce")).toEqual(true);
    expect(published.includes("outer = inner + padding")).toEqual(true);
  });

  it("stays self-contained and compact", () => {
    const broken = [];
    const escaped = [];
    const external = [];

    for (const file of markdownFiles(skillDir)) {
      const prose = read(file).replace(/```[\s\S]*?```/g, "");
      if (/(?:https?:\/\/|www\.)/i.test(prose)) external.push(relative(skillsDir, file));
      for (const match of prose.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
        const target = match[1].trim();
        if (target.startsWith("#")) continue;
        const path = resolve(dirname(file), target.split(/[?#]/)[0]);
        const fromSkills = relative(skillsDir, path);
        if (fromSkills.startsWith("..") || isAbsolute(fromSkills)) escaped.push(`${relative(skillsDir, file)}: ${target}`);
        else if (!existsSync(path)) broken.push(`${relative(skillsDir, file)}: ${target}`);
      }
    }

    const bytes = markdownFiles(skillDir).reduce((total, path) => total + statSync(path).size, 0);

    expect(broken).toEqual([]);
    expect(escaped).toEqual([]);
    expect(external).toEqual([]);
    expect(statSync(join(skillDir, "SKILL.md")).size < 9_000).toEqual(true);
    expect(bytes < 60_000).toEqual(true);
  });
});
