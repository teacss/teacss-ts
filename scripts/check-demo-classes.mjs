import { readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseEntry, resolvePresets } from "@teacss/config";
import { createGenerator } from "@teacss/core";
import { generateEntryCss, optimize } from "@teacss/rsbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoAuditModeProvider } from "../stories/_shared/DemoCanvas.tsx";
import { declsOf } from "../stories/_vocab/declsOf.ts";
import { formatCss } from "../stories/_vocab/formatCss.ts";
import tables from "../stories/_vocab/tables.generated.ts";
import { decodeRenderedHtml } from "./rendered-html.mjs";
import { loadedStoryContext } from "./story-loaders.mjs";

const SKIP_DIRS = new Set([".git", ".nx", "build", "dist", "node_modules", "storybook-static"]);

function slash(path) {
  return path.replaceAll("\\", "/").replace(/^\.\//, "");
}

function globFiles(patterns, { cwd = process.cwd(), absolute = false, ignore = [] } = {}) {
  const excludes = ignore.map((pattern) => new Bun.Glob(slash(pattern)));
  const files = new Set();

  for (const pattern of patterns) {
    for (const file of new Bun.Glob(slash(pattern)).scanSync({ cwd, dot: true, onlyFiles: true })) {
      const normalized = slash(file);
      if (normalized.split("/").some((part) => SKIP_DIRS.has(part))) continue;
      if (excludes.some((glob) => glob.match(normalized))) continue;
      files.add(normalized);
    }
  }

  const sorted = [...files].sort((a, b) => a.localeCompare(b));
  return absolute ? sorted.map((file) => resolve(cwd, file)) : sorted;
}

function addToken(tokens, token, location) {
  if (token && !tokens.has(token)) tokens.set(token, location);
}

const CLASS_ATTR_RE = /\bclass="([^"]+)"/g;
const DATA_TOKEN_ATTR_RE = /\bdata-token="([^"]+)"/g;

function renderedAttrValues(html, re) {
  re.lastIndex = 0;
  const values = [];
  for (const m of html.matchAll(re)) values.push(decodeRenderedHtml(m[1]).trim());
  return values;
}

function renderedCodeText(html) {
  return decodeRenderedHtml(html.replace(/<[^>]+>/g, ""))
    .replace(/\r\n/g, "\n")
    .trim();
}

function renderedTooltipRows(html) {
  const tooltipRE = /<button\b(?=[^>]*\bclass="[^"]*\brg-token\b[^"]*")(?=[^>]*\bdata-token="([^"]+)")[^>]*>[\s\S]*?<span\b(?=[^>]*\bclass="[^"]*\brg-card\b[^"]*")[^>]*>\s*<code>([\s\S]*?)<\/code>\s*<\/span>\s*<\/button>/g;
  return [...html.matchAll(tooltipRE)].map((m) => ({
    token: decodeRenderedHtml(m[1]).trim(),
    css: renderedCodeText(m[2]),
  }));
}

function renderedGeneratedPreviewClassTokens(html) {
  const tokens = [];
  for (const m of html.matchAll(/<[^>]+>/g)) {
    const tag = m[0];
    if (!tag.includes('data-example-mode="generated-preview"')) continue;
    const classMatch = tag.match(/\bclass="([^"]+)"/);
    const tokenMatch = tag.match(/\bdata-example-token="([^"]+)"/);
    if (!classMatch || !tokenMatch) continue;
    const token = decodeRenderedHtml(tokenMatch[1]).trim();
    const classTokens = decodeRenderedHtml(classMatch[1]).trim().split(/\s+/);
    if (classTokens.includes(token)) tokens.push(token);
  }
  return tokens;
}

function tokenSelector(token) {
  return `.${token.replace(/[^\w-]/g, (ch) => `\\${ch}`)}`;
}

function generatedCssByToken() {
  const out = new Map();
  for (const pages of Object.values(tables)) {
    for (const rows of Object.values(pages)) {
      for (const row of rows) {
        if (!out.has(row.class)) out.set(row.class, row.css);
      }
    }
  }
  return out;
}

function tokensMissingGeneratedCss(tokens, generatedCss) {
  return new Set([...tokens].filter((token) => !generatedCss.has(token)));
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
  const files = globFiles(includes, { cwd: base, absolute: true, ignore: excludes });
  const source = files.map((file) => readFileSync(file, "utf8")).join("\n");
  const result = await generator.generate(source, { preflights: false });
  return { generator, scanned: result.matched };
}

async function processedStorybookCss() {
  const cwd = process.cwd();
  const entryPath = resolve(cwd, "index.css");
  const entryCss = readFileSync(entryPath, "utf8");
  const base = dirname(entryPath);
  const { css: entryCssOutput } = await generateEntryCss(entryCss, {
    base,
    readSources: async (includes, excludes) => {
      const files = globFiles(includes, { cwd: base, absolute: true, ignore: excludes });
      return { files, sources: files.map((file) => readFileSync(file, "utf8")) };
    },
  });
  return optimize(entryCssOutput, { minify: false });
}

async function matchedTokenSet(generator, tokens) {
  const { matched } = await generator.generate([...tokens], { minify: true, preflights: false });
  return matched;
}

async function expectedTooltipCssMap(generator, tokens) {
  const { matched } = await generator.generate([...tokens], { extendedInfo: true, preflights: false });
  const out = new Map();
  for (const token of tokens) {
    const selector = tokenSelector(token);
    let body = matched.get(token)?.data.find((item) => item[1]?.includes(selector))?.[2] ?? "";
    if (!body && matched.has(token)) {
      const { css } = await generator.generate(token, { preflights: false });
      body = declsOf(css);
    }
    if (body) out.set(token, formatCss(token, body).trim());
  }
  return out;
}

function printFailures(title, failures) {
  if (!failures.length) return;
  console.error(`✖ ${failures.length} ${title}:`);
  for (const failure of failures) console.error(`  - ${failure}`);
}

// 1. Verify explicitly authored demo className/sampleClassName tokens.
const sourceTokens = new Map(); // token -> first file
for (const f of globFiles(["stories/**/*Demo.tsx"])) {
  const src = readFileSync(f, "utf8");
  const matches = [...src.matchAll(/className="([^"]+)"/g), ...src.matchAll(/(?:className|sampleClassName):\s*"([^"]+)"/g)];
  for (const m of matches) {
    for (const t of m[1].trim().split(/\s+/)) {
      addToken(sourceTokens, t, f);
    }
  }
}

const { generator, scanned } = await createStorybookGenerator();
const { css: downstreamCss } = await processedStorybookCss();

// 2. Render every Storybook story so dynamic className values are checked too.
const renderedClassTokens = new Map(); // class token -> first story
const renderedReferenceTokens = new Map(); // data-token -> first story
const generatedPreviewClassTokens = new Map(); // class token -> first story
const renderedTooltipRowList = [];
const invalidRenderedReferenceTokens = [];
const invalidRenderedTooltips = [];
const storyFiles = globFiles(["stories/**/*.stories.tsx"], { cwd: process.cwd(), absolute: true });
for (const file of storyFiles) {
  const mod = await import(pathToFileURL(file).href);
  for (const [exportName, story] of Object.entries(mod)) {
    if (exportName === "default" || typeof story?.render !== "function") continue;
    const location = `${relative(process.cwd(), file)}#${exportName}`;
    let html = "";
    try {
      const args = story.args ?? {};
      const context = await loadedStoryContext(story, args);
      html = renderToStaticMarkup(createElement(DemoAuditModeProvider, { mode: "suppress-token-reference" }, story.render(args, context)));
    } catch (error) {
      console.error(`✖ failed to render ${location}: ${error?.message ?? error}`);
      process.exit(1);
    }
    for (const value of renderedAttrValues(html, CLASS_ATTR_RE)) {
      for (const token of value.split(/\s+/)) addToken(renderedClassTokens, token, location);
    }
    if (html.includes('data-example-mode="generated-preview"')) {
      for (const token of renderedGeneratedPreviewClassTokens(html)) {
        addToken(generatedPreviewClassTokens, token, location);
      }
    }
    if (html.includes("data-token=")) {
      for (const token of renderedAttrValues(html, DATA_TOKEN_ATTR_RE)) {
        if (!token) continue;
        if (/\s/.test(token)) invalidRenderedReferenceTokens.push(`${token}   (${location})`);
        else addToken(renderedReferenceTokens, token, location);
      }
    }
    if (html.includes("rg-card")) {
      for (const row of renderedTooltipRows(html)) {
        if (!row.token) continue;
        renderedTooltipRowList.push({ ...row, location });
      }
    }
  }
}

const allTokens = new Set([...sourceTokens.keys(), ...renderedReferenceTokens.keys(), ...renderedClassTokens.keys()]);
const generatedCss = generatedCssByToken();
const cssTokens = await matchedTokenSet(generator, tokensMissingGeneratedCss(allTokens, generatedCss));
const hasCss = (token) => generatedCss.has(token) || cssTokens.has(token);

const tooltipTokens = new Set(renderedTooltipRowList.map((row) => row.token));
const tooltipCssCache = new Map();
if (tooltipTokens.size > 0) {
  for (const token of tooltipTokens) {
    const css = generatedCss.get(token);
    if (css) tooltipCssCache.set(token, formatCss(token, css).trim());
  }
  for (const [token, css] of await expectedTooltipCssMap(generator, tokensMissingGeneratedCss(tooltipTokens, generatedCss))) {
    tooltipCssCache.set(token, css);
  }
}

const invalidSourceTokens = [];
for (const [token, file] of sourceTokens) {
  if (!hasCss(token)) invalidSourceTokens.push(`${token}   (${file})`);
}

for (const row of renderedTooltipRowList) {
  const expected = tooltipCssCache.get(row.token) ?? "";
  if (row.css !== expected) {
    invalidRenderedTooltips.push(`${row.token}   (${row.location})\n    shown:    ${row.css.replace(/\n/g, "\\n")}\n    expected: ${expected.replace(/\n/g, "\\n")}`);
  }
}

for (const [token, location] of renderedReferenceTokens) {
  if (!hasCss(token)) invalidRenderedReferenceTokens.push(`${token}   (${location})`);
}

const invalidRenderedClassTokens = [];
const missingScannedClassTokens = [];
for (const [token, location] of renderedClassTokens) {
  const valid = hasCss(token);
  if (!valid) {
    if (token.includes(":") || token.startsWith("$")) invalidRenderedClassTokens.push(`${token}   (${location})`);
    continue;
  }
  if (!scanned.has(token) && !generatedPreviewClassTokens.has(token)) missingScannedClassTokens.push(`${token}   (${location})`);
}

const invalidDownstreamCss = [];
const foundationalResetRE = /:where\(\*\),\s*:where\(\*\):before,\s*:where\(\*\):after\s*\{\s*box-sizing:\s*border-box;\s*\}/;
if (!foundationalResetRE.test(downstreamCss)) {
  invalidDownstreamCss.push("universal pseudo-element box sizing   missing after downstream CSS processing");
}
const backdropResetRE = /::backdrop\s*\{\s*box-sizing:\s*border-box;\s*\}/;
if (!backdropResetRE.test(downstreamCss)) {
  invalidDownstreamCss.push("backdrop box sizing   missing after downstream CSS processing");
}
const universalSpacingResetRE = /:where\(\*\)\s*\{(?=[^}]*margin:\s*0;)(?=[^}]*padding:\s*0;)(?=[^}]*border:\s*0(?:px)?\s+solid;)[^}]*\}/;
if (!universalSpacingResetRE.test(downstreamCss)) {
  invalidDownstreamCss.push("universal margin, padding, and border reset   missing after downstream CSS processing");
}
const documentRootResetRE =
  /:where\(html,\s*:host\)\s*\{(?=[^}]*line-height:\s*1\.5;)(?=[^}]*-webkit-text-size-adjust:\s*100%;)(?=[^}]*tab-size:\s*4;)(?=[^}]*font-family:\s*var\(--font-family-sans)(?=[^}]*font-feature-settings:\s*normal;)(?=[^}]*font-variation-settings:\s*normal;)(?=[^}]*-webkit-tap-highlight-color:\s*transparent;)[^}]*\}/;
if (!documentRootResetRE.test(downstreamCss)) {
  invalidDownstreamCss.push("document-root typography baseline   missing after downstream CSS processing");
}

for (const [label, needle] of [
  ["font-family:sans", "font-family: var(--font-family-sans)"],
  ["font-size:[14px]", "font-size: 14px"],
  ["text-color:$color-foreground", "color: var(--color-foreground)"],
  ["line-height:[1.5]", "line-height: 1.5"],
  ["generated conic stop 1 registration", "@property --T-g-1-at-angle"],
  ["generated conic stop 5 registration", "@property --T-g-5-at-angle"],
  ["generated conic stop 9 registration", "@property --T-g-9-at-angle"],
]) {
  if (!downstreamCss.includes(needle)) invalidDownstreamCss.push(`${label}   missing after downstream CSS processing`);
}

printFailures("demo source className token(s) emit no CSS", invalidSourceTokens);
printFailures("rendered demo reference token(s) are invalid", invalidRenderedReferenceTokens);
printFailures("rendered demo className token(s) emit no CSS", invalidRenderedClassTokens);
printFailures("rendered demo className token(s) are absent from the Storybook @source scan", missingScannedClassTokens);
printFailures("rendered demo tooltip(s) drift from generated CSS", invalidRenderedTooltips);
printFailures("Storybook downstream CSS regression(s)", invalidDownstreamCss);

if (invalidSourceTokens.length || invalidRenderedReferenceTokens.length || invalidRenderedClassTokens.length || missingScannedClassTokens.length || invalidRenderedTooltips.length || invalidDownstreamCss.length) {
  process.exit(1);
}
console.log(`✓ all ${sourceTokens.size} authored demo className tokens emit CSS`);
console.log("✓ generated Token references are intentionally skipped here and validated by gen:vocab plus audit:learning");
console.log(`✓ all ${renderedClassTokens.size} rendered demo className tokens are valid and source-scanned when needed`);
console.log("✓ generated Token reference tooltips are intentionally skipped here and validated by their focused render tests");
console.log("✓ Storybook downstream CSS keeps the foundational and root-environment resets, shared text utilities, and mask stop registrations");
