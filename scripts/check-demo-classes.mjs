import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseEntry, resolvePresets } from "@teacss/config";
import { createGenerator } from "@teacss/core";
import { renderToStaticMarkup } from "react-dom/server";
import { glob } from "tinyglobby";
import { declsOf } from "../stories/_vocab/declsOf.ts";
import { formatCss } from "../stories/_vocab/formatCss.ts";

function demoFiles(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) demoFiles(p, out);
    else if (e.name.endsWith("Demo.tsx")) out.push(p);
  }
  return out;
}

function decodeHtmlAttr(value) {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function addToken(tokens, token, location) {
  if (token && !tokens.has(token)) tokens.set(token, location);
}

function renderedAttrValues(html, attr) {
  return [...html.matchAll(new RegExp(`${attr}="([^"]+)"`, "g"))].map((m) => decodeHtmlAttr(m[1]).trim());
}

function renderedTooltipRows(html) {
  const tooltipRE = /<button\b(?=[^>]*\bclass="[^"]*\brg-token\b[^"]*")(?=[^>]*\bdata-token="([^"]+)")[^>]*>[\s\S]*?<span\b(?=[^>]*\bclass="[^"]*\brg-card\b[^"]*")[^>]*>\s*<code>([\s\S]*?)<\/code>\s*<\/span>\s*<\/button>/g;
  return [...html.matchAll(tooltipRE)].map((m) => ({
    token: decodeHtmlAttr(m[1]).trim(),
    css: decodeHtmlAttr(m[2]).replace(/\r\n/g, "\n").trim(),
  }));
}

async function createStorybookGenerator() {
  const cwd = process.cwd();
  const entryPath = resolve(cwd, "index.css");
  const entryCss = readFileSync(entryPath, "utf8");
  const entry = parseEntry(entryCss);
  const base = dirname(entryPath);
  const presets = await resolvePresets(entry.presets, base);
  const generator = await createGenerator({ presets });
  const includes = entry.sources.filter((source) => !source.exclude).map((source) => source.glob);
  const excludes = entry.sources.filter((source) => source.exclude).map((source) => source.glob);
  const files = await glob(includes, { cwd: base, absolute: true, ignore: excludes });
  const source = files.map((file) => readFileSync(file, "utf8")).join("\n");
  const result = await generator.generate(source);
  return { generator, scanned: result.matched };
}

async function emitsCss(generator, cache, token) {
  if (!cache.has(token)) {
    const { css } = await generator.generate([token], { minify: true, preflights: false });
    cache.set(token, css.trim().length > 0);
  }
  return cache.get(token);
}

async function expectedTooltipCss(generator, cache, token) {
  if (!cache.has(token)) {
    const { css } = await generator.generate(token);
    cache.set(token, formatCss(token, declsOf(css)).trim());
  }
  return cache.get(token);
}

function printFailures(title, failures) {
  if (!failures.length) return;
  console.error(`✖ ${failures.length} ${title}:`);
  for (const failure of failures) console.error(`  - ${failure}`);
}

// 1. Verify explicitly authored demo className/sampleClassName tokens.
const sourceTokens = new Map(); // token -> first file
for (const f of demoFiles("stories")) {
  const src = readFileSync(f, "utf8");
  const matches = [...src.matchAll(/className="([^"]+)"/g), ...src.matchAll(/(?:className|sampleClassName):\s*"([^"]+)"/g)];
  for (const m of matches) {
    for (const t of m[1].trim().split(/\s+/)) {
      addToken(sourceTokens, t, f);
    }
  }
}

const { generator, scanned } = await createStorybookGenerator();
const cssCache = new Map();
const tooltipCssCache = new Map();
const invalidSourceTokens = [];
for (const [token, file] of sourceTokens) {
  if (!(await emitsCss(generator, cssCache, token))) invalidSourceTokens.push(`${token}   (${file})`);
}

// 2. Render every Storybook story so dynamic className values are checked too.
const renderedClassTokens = new Map(); // class token -> first story
const renderedReferenceTokens = new Map(); // data-token -> first story
const invalidRenderedReferenceTokens = [];
const invalidRenderedTooltips = [];
const storyFiles = await glob("stories/**/*.stories.tsx", { cwd: process.cwd(), absolute: true });
for (const file of storyFiles) {
  const mod = await import(pathToFileURL(file).href);
  for (const [exportName, story] of Object.entries(mod)) {
    if (exportName === "default" || typeof story?.render !== "function") continue;
    const location = `${relative(process.cwd(), file)}#${exportName}`;
    let html = "";
    try {
      html = renderToStaticMarkup(story.render(story.args ?? {}, { args: story.args ?? {}, globals: {}, loaded: {}, parameters: {} }));
    } catch (error) {
      console.error(`✖ failed to render ${location}: ${error?.message ?? error}`);
      process.exit(1);
    }
    for (const value of renderedAttrValues(html, "class")) {
      for (const token of value.split(/\s+/)) addToken(renderedClassTokens, token, location);
    }
    for (const token of renderedAttrValues(html, "data-token")) {
      if (!token) continue;
      if (/\s/.test(token)) invalidRenderedReferenceTokens.push(`${token}   (${location})`);
      else addToken(renderedReferenceTokens, token, location);
    }
    for (const row of renderedTooltipRows(html)) {
      if (!row.token) continue;
      const expected = await expectedTooltipCss(generator, tooltipCssCache, row.token);
      if (row.css !== expected) {
        invalidRenderedTooltips.push(`${row.token}   (${location})\n    shown:    ${row.css.replace(/\n/g, "\\n")}\n    expected: ${expected.replace(/\n/g, "\\n")}`);
      }
    }
  }
}

for (const [token, location] of renderedReferenceTokens) {
  if (!(await emitsCss(generator, cssCache, token))) invalidRenderedReferenceTokens.push(`${token}   (${location})`);
}

const invalidRenderedClassTokens = [];
const missingScannedClassTokens = [];
for (const [token, location] of renderedClassTokens) {
  const valid = await emitsCss(generator, cssCache, token);
  if (!valid) {
    if (token.includes(":") || token.startsWith("$")) invalidRenderedClassTokens.push(`${token}   (${location})`);
    continue;
  }
  if (!scanned.has(token)) missingScannedClassTokens.push(`${token}   (${location})`);
}

printFailures("demo source className token(s) emit no CSS", invalidSourceTokens);
printFailures("rendered demo reference token(s) are invalid", invalidRenderedReferenceTokens);
printFailures("rendered demo className token(s) emit no CSS", invalidRenderedClassTokens);
printFailures("rendered demo className token(s) are absent from the Storybook @source scan", missingScannedClassTokens);
printFailures("rendered demo tooltip(s) drift from generated CSS", invalidRenderedTooltips);

if (invalidSourceTokens.length || invalidRenderedReferenceTokens.length || invalidRenderedClassTokens.length || missingScannedClassTokens.length || invalidRenderedTooltips.length) {
  process.exit(1);
}
console.log(`✓ all ${sourceTokens.size} authored demo className tokens emit CSS`);
console.log(`✓ all ${renderedReferenceTokens.size} rendered demo reference tokens emit CSS`);
console.log(`✓ all ${renderedClassTokens.size} rendered demo className tokens are valid and source-scanned when needed`);
console.log(`✓ all ${tooltipCssCache.size} rendered demo tooltips match generated CSS`);
