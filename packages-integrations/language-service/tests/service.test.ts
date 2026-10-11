import { afterAll, afterEach, beforeEach, expect, it, spyOn } from "bun:test";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { consola } from "consola";
import { TextDocument } from "vscode-languageserver-textdocument";
import { CodeActionKind, CompletionItemKind, DiagnosticSeverity } from "vscode-languageserver-types";
import { type ContextLogger, defaultSettings, type ServerSettings, semanticTokensLegend, TeacssLanguageService } from "../src/index";

const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });

function noop() {}
const logger = { log: noop, warn: noop };

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

// Build the temp workspace *inside* the repo tree so the generated config can
// resolve `@teacss/preset-standard` via the hoisted node_modules (paths under
// node_modules are excluded from extraction, so the workspace can't live there).
async function createWorkspace(settings = defaultSettings, workspaceLogger: ContextLogger = logger, track = true) {
  const base = path.join(import.meta.dir, ".tmp");
  await mkdir(base, { recursive: true });
  const root = await mkdtemp(path.join(base, "svc-"));
  if (track) tempDirs.push(root);

  await writeFile(path.join(root, "index.css"), '@presets "@teacss/preset-standard";\n@teacss;\n');

  const service = new TeacssLanguageService({ rootPath: root, logger: workspaceLogger, getSettings: () => settings });
  await service.ready;
  return { root, service };
}

// Shared workspace: most tests only read from the service, so they reuse one
// instance instead of paying a full service + preset construction each. The
// settings object is read live by the service and reset before every test;
// warnings captured by the shared logger are cleared alongside it. Documents
// get unique paths so per-document state never crosses tests.
const sharedSettings: ServerSettings = { ...defaultSettings };
const sharedWarnings: string[] = [];
const sharedLogger: ContextLogger = {
  log: noop,
  warn(message) {
    sharedWarnings.push(String(message));
  },
};
let sharedPromise: Promise<{ root: string; service: TeacssLanguageService }> | undefined;
let docCounter = 0;

function sharedWorkspace() {
  sharedPromise ??= createWorkspace(sharedSettings, sharedLogger, false);
  return sharedPromise;
}

beforeEach(() => {
  Object.assign(sharedSettings, defaultSettings);
  sharedWarnings.length = 0;
});

afterAll(async () => {
  if (!sharedPromise) return;
  const { root } = await sharedPromise;
  await rm(root, { recursive: true, force: true });
});

function makeDoc(root: string, code: string) {
  const uri = `file://${path.join(root, "src", `App-${++docCounter}.tsx`)}`;
  return TextDocument.create(uri, "typescriptreact", 1, code);
}

function makeCssDoc(root: string, code: string) {
  const uri = `file://${path.join(root, `entry-${++docCounter}.css`)}`;
  return TextDocument.create(uri, "css", 1, code);
}

function makeStyleDoc(root: string, code: string, languageId = "postcss") {
  const uri = `file://${path.join(root, "src", `app-${++docCounter}.css`)}`;
  return TextDocument.create(uri, languageId, 1, code);
}

async function semanticSegments(service: TeacssLanguageService, doc: TextDocument) {
  const tokens = await service.getSemanticTokens(doc);
  const code = doc.getText();
  let line = 0;
  let character = 0;

  return Array.from({ length: tokens.data.length / 5 }, (_, index) => {
    const i = index * 5;
    const deltaLine = tokens.data[i];
    const deltaCharacter = tokens.data[i + 1];
    const length = tokens.data[i + 2];
    const typeIndex = tokens.data[i + 3];
    const modifierMask = tokens.data[i + 4];

    line += deltaLine;
    character = deltaLine === 0 ? character + deltaCharacter : deltaCharacter;
    const start = doc.offsetAt({ line, character });

    return {
      text: code.slice(start, start + length),
      type: semanticTokensLegend.tokenTypes[typeIndex],
      modifiers: semanticTokensLegend.tokenModifiers.filter((_, modifierIndex) => modifierMask & (1 << modifierIndex)),
    };
  });
}

it("matches TeaCSS tokens in a document", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeDoc(root, '<div class="bg-color:red-500 p:4" />\n');

  const positions = await service.getMatchedPositions(doc);
  const texts = positions.map((p) => p.text);
  expect(texts).toContain("bg-color:red-500");
  expect(texts).toContain("p:4");
});

it("treats context attributes as DOM values across editor features", async () => {
  const { root, service } = await createWorkspace();
  await writeFile(path.join(root, "index.css"), '@presets "@teacss/preset-standard";\n@shortcut card "p:4";\n@source "./src/**/*.{tsx,html}";\n@teacss;\n');
  await service.contextManager.contexts[0].reloadConfig();
  const code = '<div data-css-primary="card" data-css-appearance="card" data-css-group={active ? "card" : "panel"} data-css-peer="card" className="card" />';
  const doc = makeDoc(root, code);
  const classStart = code.lastIndexOf("card");
  expect((await service.getMatchedPositions(doc)).map((position) => position.text)).toEqual(["card"]);
  expect((await semanticSegments(service, doc)).map((segment) => segment.text)).toEqual(["card"]);
  for (let start = code.indexOf("card"); start < classStart; start = code.indexOf("card", start + 4)) {
    expect(await service.getHover(doc, doc.positionAt(start + 2))).toEqual(null);
    expect(await service.getReferences(doc, doc.positionAt(start + 2))).toEqual(null);
    expect(await service.getCompletions(doc, doc.positionAt(start + 2))).toEqual(null);
  }
  expect(await service.getHover(doc, doc.positionAt(classStart + 2))).not.toEqual(null);
  expect(await service.getCompletions(doc, doc.positionAt(classStart + 2))).not.toEqual(null);
  expect(await service.getDiagnostics(doc)).toEqual([]);
});

it("keeps generic data attribute values available while excluding namespaced context values", async () => {
  const { root, service } = await sharedWorkspace();
  for (const name of ["primary", "neutral", "success", "warning", "failure", "general", "focused", "appearance", "group", "peer"]) {
    const code = `<div data-${name}="p:4" data-css-${name}="p:4" className="p:4" />`;
    const doc = makeDoc(root, code);
    const ordinaryStart = code.indexOf("p:4");
    const contextStart = code.indexOf("p:4", ordinaryStart + 3);
    const classStart = code.lastIndexOf("p:4");
    const positions = await service.getMatchedPositions(doc);
    expect(positions.map((position) => position.text)).toEqual(["p:4", "p:4"]);
    expect((await semanticSegments(service, doc)).map((segment) => segment.text).join("")).toEqual("p:4p:4");
    expect(await service.getHover(doc, doc.positionAt(ordinaryStart + 2))).not.toEqual(null);
    expect(await service.getHover(doc, doc.positionAt(contextStart + 2))).toEqual(null);
    expect(await service.getCompletions(doc, doc.positionAt(contextStart + 2))).toEqual(null);
    expect(await service.getHover(doc, doc.positionAt(classStart + 2))).not.toEqual(null);
  }
});

it("emits semantic tokens for confirmed tokens", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeDoc(root, '<div class="bg-color:red-500" />\n');

  const tokens = await service.getSemanticTokens(doc);
  expect(tokens.data.length).toBeGreaterThan(0);
  expect(tokens.data.length % 5).toBe(0);
});

it("treats language attributes as DOM values while preserving language-conditioned class intelligence", async () => {
  const { root, service } = await sharedWorkspace();
  const utility = "p:4@lang-zh-Hans-CN";
  const samples = [
    ["html", `<html lang="${utility}"><p class="${utility}"></p></html>`],
    ["typescriptreact", `<Panel lang={active ? "${utility}" : "en"} className="${utility}" />`],
    ["vue", `<template><p :lang="active ? '${utility}' : 'en'" v-bind:lang="'${utility}'" class="${utility}" /></template>`],
  ];
  for (const [language, code] of samples) {
    const extension = language === "typescriptreact" ? "tsx" : language;
    const doc = TextDocument.create(`file://${path.join(root, "src", `Lang-${++docCounter}.${extension}`)}`, language, 1, code);
    const classStart = code.lastIndexOf(utility);
    const positions = await service.getMatchedPositions(doc);
    expect(positions.map((position) => position.text)).toEqual([utility]);
    expect((await semanticSegments(service, doc)).map((segment) => segment.text).join("")).toEqual(utility);
    for (let start = code.indexOf(utility); start < classStart; start = code.indexOf(utility, start + utility.length)) {
      expect(await service.getHover(doc, doc.positionAt(start + 2))).toEqual(null);
      expect(await service.getReferences(doc, doc.positionAt(start + 2))).toEqual(null);
      expect(await service.getCompletions(doc, doc.positionAt(start + 2))).toEqual(null);
    }
    const hover = await service.getHover(doc, doc.positionAt(classStart + 2));
    expect(hover).not.toEqual(null);
    expect(JSON.stringify(hover)).toContain("lang");
    const completions = await service.getCompletions(doc, doc.positionAt(classStart + 2));
    expect(completions?.items.some((item) => item.label === utility)).toEqual(true);
    expect(await service.getDiagnostics(doc)).toEqual([]);
  }
});

it("confirms complete language tags in any ASCII case without treating related tags as aliases", async () => {
  const { root, service } = await sharedWorkspace();
  const utilities = ["p:4@lang-ZH", "p:4@lang-zh-CN", "p:4@lang-zh-Hans", "p:4@lang-en-U-ca-gregory", "p:4@lang-i-Klingon", "p:4@lang-x-Private", "p:4@!lang-ZH-Hans-CN"];
  const code = `<p class="${utilities.join(" ")}" />`;
  const doc = makeDoc(root, code);

  expect((await service.getMatchedPositions(doc)).map((position) => position.text)).toEqual(utilities);
  expect((await semanticSegments(service, doc)).map((segment) => segment.text).join("")).toEqual(utilities.join(""));
  for (const utility of utilities) {
    const hover = await service.getHover(doc, doc.positionAt(code.indexOf(utility) + 2));
    expect(hover).not.toEqual(null);
    expect(JSON.stringify(hover)).toContain(utility.slice(utility.indexOf("lang-") + 5).toLowerCase());
    const completions = await service.getCompletions(doc, doc.positionAt(code.indexOf(utility) + 2));
    expect(completions?.items.some((item) => item.label === utility)).toEqual(true);
  }
  expect(await service.getDiagnostics(doc)).toEqual([]);
});

it("does not confirm malformed language tags or case changes to the lang prefix", async () => {
  const { root, service } = await sharedWorkspace();
  const invalid = ["p:4@Lang-zh", "p:4@LANG-zh-CN", "p:4@lang-zh_cn", "p:4@lang-zh-", "p:4@lang-zh--cn", "p:4@lang-x", "p:4@lang-sl-ROZAJ-rozaj", "p:4@lang-en-U-ca-u-nu"];
  const code = `<p class="p:4@lang-zh ${invalid.join(" ")}" />`;
  const doc = makeDoc(root, code);

  expect((await service.getMatchedPositions(doc)).map((position) => position.text)).toEqual(["p:4@lang-zh"]);
  expect((await semanticSegments(service, doc)).map((segment) => segment.text).join("")).toEqual("p:4@lang-zh");
  for (const utility of invalid) {
    expect(await service.getHover(doc, doc.positionAt(code.indexOf(utility) + 2))).toEqual(null);
  }
});

// Own workspace: this test rewrites the CSS entry and reloads the context.
it("rebuilds semantic token classification after a theme reload", async () => {
  const { root, service } = await createWorkspace();
  const entry = path.join(root, "index.css");

  await writeFile(entry, '@presets "@teacss/preset-standard";\n@custom { --color-brand-500: #0f766e; }\n@teacss;\n');
  await service.contextManager.reload();
  const brand = await semanticSegments(service, makeDoc(root, '<div class="bg-color:brand-500" />\n'));
  expect(brand).toContainEqual({ text: "brand-500", type: "enumMember", modifiers: ["teacss"] });

  await writeFile(entry, '@presets "@teacss/preset-standard";\n@custom { --color-accent-500: #2563eb; }\n@teacss;\n');
  await service.contextManager.contexts[0].reloadConfig();
  const accent = await semanticSegments(service, makeDoc(root, '<div class="bg-color:accent-500" />\n'));
  expect(accent).toContainEqual({ text: "accent-500", type: "enumMember", modifiers: ["teacss"] });
});

it("colors @custom declarations with TeaCSS semantic token roles", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeCssDoc(root, "@custom {\n  --color-brand-500: #0f766e;\n  --spacing: 0.25rem;\n}\n@teacss;\n");

  const segments = await semanticSegments(service, doc);
  expect(segments).toContainEqual({ text: "--", type: "operator", modifiers: ["variable", "teacss"] });
  expect(segments).toContainEqual({ text: "color-brand-500", type: "property", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: ":", type: "operator", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "#0f766e", type: "enumMember", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "spacing", type: "property", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "0.25rem", type: "number", modifiers: ["teacss"] });
  expect(segments.some((segment) => segment.text.includes("\n  --color-brand-500"))).toBe(false);
});

it("highlights alias names and targets and offers registered alias color steps", async () => {
  const { root, service } = await createWorkspace();
  await writeFile(path.join(root, "index.css"), '@presets "standard"; @custom office "indigo"; @teacss;');
  await service.contextManager.contexts[0].reloadConfig();
  const segments = await semanticSegments(service, makeCssDoc(root, '@custom /* dictionary */ office "indigo";'));
  expect(segments).toContainEqual({ text: "office", type: "property", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "indigo", type: "enumMember", modifiers: ["teacss"] });
  const doc = makeDoc(root, '<div class="bg-color:office-" />');
  const completion = await service.getCompletions(doc, doc.positionAt(doc.getText().indexOf('" />')));
  expect(completion?.items.some((item) => item.label.includes("office-900"))).toBe(true);
  const html = makeDoc(root, '<html data-css-focused="" />');
  expect(await service.getCompletions(html, html.positionAt(html.getText().indexOf('""') + 1))).toBeNull();
});

it("locates semantic alias errors in the second statement and unsaved imported source", async () => {
  const { root, service } = await createWorkspace();
  const importedPath = path.join(root, "dictionary.css");
  await writeFile(importedPath, '@source "./deep/**/*.tsx"; @custom office "indigo";');
  await writeFile(path.join(root, "index.css"), '@presets "standard"; @import "./dictionary.css"; @teacss;');
  const context = service.contextManager.contexts[0];
  await context.reloadConfig();
  const active = context.generator.config;
  for (const [code, expected] of [
    ['/* unsaved */ @custom office "missing";', "missing"],
    ['@custom office "indigo"; @custom office "teal";', "office"],
    ['@custom primary "blue"; @custom focused "primary";', undefined],
  ] as const) {
    const doc = TextDocument.create(pathToFileURL(importedPath).href, "css", 2, code);
    const diagnostics = await service.getDiagnostics(doc);
    expect(diagnostics).toHaveLength(expected ? 1 : 0);
    if (expected) {
      const diagnostic = diagnostics[0];
      expect(code.slice(doc.offsetAt(diagnostic.range.start), doc.offsetAt(diagnostic.range.end))).toBe(expected);
      if (expected === "office") expect(doc.offsetAt(diagnostic.range.start)).toBe(code.lastIndexOf("office"));
    }
  }
  expect(context.generator.config).toBe(active);
  const standalone = makeCssDoc(root, '@custom retail "office";');
  expect((await service.getDiagnostics(standalone))[0]?.message).toContain("alias");
});

it("splits multiline @custom values into single-line UTF-16 semantic tokens", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '@custom {\r\n  --font-family-display: "Tea\\\r\n🔥 Serif";\r\n}\r\n@teacss;\r\n';
  const doc = makeCssDoc(root, code);
  const encoded = await service.getSemanticTokens(doc);
  const decoded: Array<{ line: number; character: number; length: number; type: string }> = [];
  let line = 0;
  let character = 0;

  for (let index = 0; index < encoded.data.length; index += 5) {
    const deltaLine = encoded.data[index];
    line += deltaLine;
    character = deltaLine === 0 ? character + encoded.data[index + 1] : encoded.data[index + 1];
    decoded.push({
      line,
      character,
      length: encoded.data[index + 2],
      type: semanticTokensLegend.tokenTypes[encoded.data[index + 3]],
    });
  }

  const firstStart = code.indexOf('"Tea');
  const secondStart = code.indexOf("🔥");
  const firstEnd = code.indexOf("\r\n", firstStart);
  const secondEnd = code.indexOf(";", secondStart);
  const firstPosition = doc.positionAt(firstStart);
  const secondPosition = doc.positionAt(secondStart);
  const valueTokens = decoded.filter(({ type }) => type === "string");

  expect(valueTokens).toEqual([
    { line: firstPosition.line, character: firstPosition.character, length: firstEnd - firstStart, type: "string" },
    { line: secondPosition.line, character: secondPosition.character, length: secondEnd - secondStart, type: "string" },
  ]);
  expect(
    decoded.every(({ line: tokenLine, character: tokenCharacter, length }) => {
      const start = doc.offsetAt({ line: tokenLine, character: tokenCharacter });
      return doc.positionAt(start + length).line === tokenLine;
    }),
  ).toEqual(true);
});

it("colors structural @custom blocks without matching comments, strings, or nested CSS", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeCssDoc(
    root,
    `/* @custom { --commented-out: 1; } */
.example { content: "@custom { --inside-string: 1; }"; }
@media (width > 40rem) { @custom { --inside-media: 1; } }
@custom {
  --font-family-display: "Tea; Serif";
  --spacing: var(--fallback, { compact: 1; });
}`,
  );

  const segments = await semanticSegments(service, doc);
  expect(segments.some((segment) => segment.text.includes("commented-out"))).toEqual(false);
  expect(segments.some((segment) => segment.text.includes("inside-string"))).toEqual(false);
  expect(segments.some((segment) => segment.text.includes("inside-media"))).toEqual(false);
  expect(segments).toContainEqual({ text: "font-family-display", type: "property", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: `"Tea; Serif"`, type: "string", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "spacing", type: "property", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "var(--fallback, { compact: 1; })", type: "string", modifiers: ["teacss"] });
});

it("colors only TeaCSS utilities inside TSX class helper expressions", async () => {
  const { root, service } = await sharedWorkspace();
  const code = 'const node = <p className={cn("m-t:1 text-color:slate-850", expanded && "text-color:white")} />;\n';
  const doc = makeDoc(root, code);

  const segments = await semanticSegments(service, doc);
  expect(segments.some((segment) => segment.text.includes("cn("))).toBe(false);
  expect(segments.some((segment) => segment.text.includes("expanded"))).toBe(false);
  expect(segments.some((segment) => segment.text.includes("&&"))).toBe(false);
  expect(segments).toContainEqual({ text: "m-t", type: "property", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "1", type: "number", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "text-color", type: "property", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "slate-850", type: "enumMember", modifiers: ["teacss"] });
  expect(segments).toContainEqual({ text: "white", type: "keyword", modifiers: ["teacss"] });
});

it("does not color TeaCSS-looking tokens inside JSX comments", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div>{/* p:4 {p:4;d:flex}@hover */}<span className="p:4" /></div>\n';
  const doc = makeDoc(root, code);

  const positions = await service.getMatchedPositions(doc);
  expect(positions.map((position) => position.text)).toEqual(["p:4"]);
  expect(positions[0].start).toBe(code.indexOf('className="p:4"') + 'className="'.length);

  const segments = await semanticSegments(service, doc);
  expect(segments.some((segment) => segment.modifiers.includes("group"))).toBe(false);
});

it("colors adjacent variant groups by each inner token role", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<section data-case="variant group delimiters" className="{p:4;text-color:white;bg-color:red-500}@hover {d:flex;gap:4}@md" />\n';
  const doc = makeDoc(root, code);

  const segments = await semanticSegments(service, doc);
  expect(segments).toEqual([
    { text: "{", type: "operator", modifiers: ["group", "teacss"] },
    { text: "p", type: "property", modifiers: ["teacss"] },
    { text: ":", type: "operator", modifiers: ["teacss"] },
    { text: "4", type: "number", modifiers: ["teacss"] },
    { text: ";", type: "operator", modifiers: ["group", "teacss"] },
    { text: "text-color", type: "property", modifiers: ["teacss"] },
    { text: ":", type: "operator", modifiers: ["teacss"] },
    { text: "white", type: "keyword", modifiers: ["teacss"] },
    { text: ";", type: "operator", modifiers: ["group", "teacss"] },
    { text: "bg-color", type: "property", modifiers: ["teacss"] },
    { text: ":", type: "operator", modifiers: ["teacss"] },
    { text: "red-500", type: "enumMember", modifiers: ["teacss"] },
    { text: "}", type: "operator", modifiers: ["group", "teacss"] },
    { text: "@", type: "operator", modifiers: ["condition", "teacss"] },
    { text: "hover", type: "keyword", modifiers: ["pseudoClass", "teacss"] },
    { text: "{", type: "operator", modifiers: ["group", "teacss"] },
    { text: "d", type: "property", modifiers: ["teacss"] },
    { text: ":", type: "operator", modifiers: ["teacss"] },
    { text: "flex", type: "keyword", modifiers: ["teacss"] },
    { text: ";", type: "operator", modifiers: ["group", "teacss"] },
    { text: "gap", type: "property", modifiers: ["teacss"] },
    { text: ":", type: "operator", modifiers: ["teacss"] },
    { text: "4", type: "number", modifiers: ["teacss"] },
    { text: "}", type: "operator", modifiers: ["group", "teacss"] },
    { text: "@", type: "operator", modifiers: ["condition", "teacss"] },
    { text: "md", type: "keyword", modifiers: ["query", "teacss"] },
  ]);
});

it("colors quoted empty arbitrary content with pseudo-element conditions", async () => {
  const { root, service } = await sharedWorkspace();
  const code = `<section className="content:['']@::before" />\n`;
  const doc = makeDoc(root, code);

  const segments = await semanticSegments(service, doc);
  expect(segments).toEqual([
    { text: "content", type: "property", modifiers: ["teacss"] },
    { text: ":", type: "operator", modifiers: ["teacss"] },
    { text: "[", type: "operator", modifiers: ["bracket", "teacss"] },
    { text: "''", type: "string", modifiers: ["teacss"] },
    { text: "]", type: "operator", modifiers: ["bracket", "teacss"] },
    { text: "@", type: "operator", modifiers: ["condition", "teacss"] },
    { text: "::before", type: "type", modifiers: ["pseudoElement", "teacss"] },
  ]);
});

it("colors descendant universal selector conditions without losing the @ marker role", async () => {
  const { root, service } = await sharedWorkspace();
  const code = `<section className="bg-color:red-500@_*" />\n`;
  const doc = makeDoc(root, code);

  const segments = await semanticSegments(service, doc);
  expect(segments).toEqual([
    { text: "bg-color", type: "property", modifiers: ["teacss"] },
    { text: ":", type: "operator", modifiers: ["teacss"] },
    { text: "red-500", type: "enumMember", modifiers: ["teacss"] },
    { text: "@", type: "operator", modifiers: ["condition", "teacss"] },
    { text: "_", type: "operator", modifiers: ["combinator", "teacss"] },
    { text: "*", type: "type", modifiers: ["selector", "teacss"] },
  ]);
});

it("does not reuse semantic tokens when a document changes without an explicit cache clear", async () => {
  const { root, service } = await sharedWorkspace();
  const uri = `file://${path.join(root, "src", `Changing-${++docCounter}.tsx`)}`;
  const first = TextDocument.create(uri, "typescriptreact", 1, 'const before = true;\n<div class="p:4" />\n');
  const second = TextDocument.create(uri, "typescriptreact", 2, '<div class="m:2" />\n');

  expect((await semanticSegments(service, first)).map((segment) => segment.text)).toContain("p");
  const secondTexts = (await semanticSegments(service, second)).map((segment) => segment.text);
  expect(secondTexts).toContain("m");
  expect(secondTexts).not.toContain("p");
});

it("returns no semantic tokens when syntax highlighting is disabled", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.syntaxHighlight = false;
  const doc = makeDoc(root, '<div class="bg-color:red-500" />\n');

  const tokens = await service.getSemanticTokens(doc);
  expect(tokens.data).toEqual([]);
});

it("warns once on repeated semantic-token failures and reports them again after recovery", async () => {
  const { root, service } = await sharedWorkspace();
  const document = makeDoc(root, '<div class="p:4" />\n');
  const positionAt = document.positionAt.bind(document);
  let shouldFail = true;
  document.positionAt = (offset) => {
    if (shouldFail) throw new Error("position failed");
    return positionAt(offset);
  };

  expect(await service.getSemanticTokens(document)).toEqual({ data: [] });
  expect(await service.getSemanticTokens(document)).toEqual({ data: [] });
  shouldFail = false;
  expect((await service.getSemanticTokens(document)).data.length > 0).toEqual(true);
  const changedDocument = TextDocument.create(document.uri, document.languageId, 2, '<div class="m:2" />\n');
  changedDocument.positionAt = () => {
    throw new Error("position failed");
  };
  expect(await service.getSemanticTokens(changedDocument)).toEqual({ data: [] });

  expect(sharedWarnings).toEqual([`⚠️ Failed to provide semantic tokens for ${document.uri}: position failed`, `⚠️ Failed to provide semantic tokens for ${document.uri}: position failed`]);
});

it("renders hover CSS for the token under the cursor", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="bg-color:red-500" />\n';
  const doc = makeDoc(root, code);

  const offset = code.indexOf("bg-color:red-500") + 2;
  const hover = await service.getHover(doc, doc.positionAt(offset));
  expect(hover).not.toBeNull();
  if (hover === null) throw new Error("Expected a hover result");
  expect(String((hover.contents as any).value)).toContain("background");
});

it("does not render hover or references at a token's exclusive end", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="p:4 m:2" />\n';
  const doc = makeDoc(root, code);
  const tokenEnd = code.indexOf("p:4") + "p:4".length;

  expect(await service.getHover(doc, doc.positionAt(tokenEnd))).toEqual(null);
  expect(await service.getReferences(doc, doc.positionAt(tokenEnd))).toEqual(null);
});

it("applies strict annotation matching to references", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.strictAnnotationMatch = true;
  const code = 'const accidental = p:4;\n<div className="p:4" />;\n';
  const doc = makeDoc(root, code);
  const annotatedStart = code.lastIndexOf("p:4");

  const references = await service.getReferences(doc, doc.positionAt(annotatedStart + 1));

  expect(references?.map((reference) => doc.offsetAt(reference.range.start))).toEqual([annotatedStart]);
});

it("keeps strict annotation matches after escaped string delimiters", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.strictAnnotationMatch = true;
  const code = ['const doubleQuoted = "escaped \\" p:4";', "const singleQuoted = 'escaped \\' m:2';", "const templateQuoted = `escaped \\` gap:4`;"].join("\n");
  const doc = makeDoc(root, code);

  const positions = await service.getMatchedPositions(doc);

  expect(positions.map((position) => position.text)).toEqual(["p:4", "m:2", "gap:4"]);
});

it("does not treat conditioned tokens as equivalent references", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div className="text-color:red text-color:red@hover text-color:red" />;\n';
  const doc = makeDoc(root, code);
  const first = code.indexOf("text-color:red");
  const last = code.lastIndexOf("text-color:red");

  const references = await service.getReferences(doc, doc.positionAt(first + 1));

  expect(references?.map((reference) => doc.offsetAt(reference.range.start))).toEqual([first, last]);
});

it("does not include references whose descendant class names merely share a token prefix", async () => {
  const { root, service } = await createWorkspace();
  await writeFile(path.join(root, "preset.ts"), 'export default { name: "reference-regression", rules: [[/^(one|two):value$/, () => ({ color: "red" })]], variants: [(matcher) => ({ matcher, selector: (selector) => selector + " " + selector + "-child" })] };');
  await writeFile(path.join(root, "index.css"), '@presets "./preset.ts";\n@teacss;\n');
  await service.contextManager.reload();
  const code = '<div className="one:value two:value one:value" />;\n';
  const doc = makeDoc(root, code);
  const first = code.indexOf("one");
  const last = code.lastIndexOf("one");

  const references = await service.getReferences(doc, doc.positionAt(first + 1));

  expect(references?.map((reference) => doc.offsetAt(reference.range.start))).toEqual([first, last]);
});

it("finds equivalent references across files in the active @source graph", async () => {
  const { root, service } = await createWorkspace();
  await writeFile(path.join(root, "index.css"), '@presets "@teacss/preset-standard";\n@source "./src/**/*.tsx";\n@source "!./src/**/*.test.tsx";\n@teacss;\n');
  await service.contextManager.reload();
  const first = path.join(root, "src", "First.tsx");
  const second = path.join(root, "src", "Second.tsx");
  const excluded = path.join(root, "src", "Excluded.test.tsx");
  await mkdir(path.dirname(first), { recursive: true });
  await writeFile(first, '<div className="p:4" />\n');
  await writeFile(second, '<span className="p:4" />\n');
  await writeFile(excluded, '<aside className="p:4" />\n');
  const doc = TextDocument.create(pathToFileURL(first).href, "typescriptreact", 1, '<div className="p:4" />\n');

  const references = await service.getReferences(doc, doc.positionAt(doc.getText().indexOf("p:4") + 1));
  expect(references?.map((reference) => reference.uri).sort()).toEqual([pathToFileURL(first).href, pathToFileURL(second).href].sort());
});

it("normalizes confirmed TeaCSS tokens without moving unrelated classes", async () => {
  const { root, service } = await sharedWorkspace();
  const code = 'const example = \'class="text-color:red-500 p:4 d:flex"\';\n<div class="text-color:red-500 p:4 external d:flex" />\n';
  const doc = makeDoc(root, code);

  const edits = await service.getClassNameEdits(doc);
  expect(edits).toEqual([
    {
      range: {
        start: doc.positionAt(code.lastIndexOf('"text-color:red-500') + 1),
        end: doc.positionAt(code.lastIndexOf('" />')),
      },
      newText: "p:4 d:flex external text-color:red-500",
    },
  ]);
});

it("refreshes autocomplete when the live match type changes", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.autocompleteMatchType = "prefix";
  const code = '<div className="p4" />;\n';
  const doc = makeDoc(root, code);
  const position = doc.positionAt(code.indexOf("p4") + 2);

  expect(await service.getCompletions(doc, position)).toEqual(null);

  sharedSettings.autocompleteMatchType = "fuzzy";
  const completions = await service.getCompletions(doc, position);

  expect(completions?.items.some((item) => item.label === "p:4")).toEqual(true);
});

it("degrades hover and completion failures to logged empty results", async () => {
  const { root, service } = await sharedWorkspace();
  const document = makeDoc(root, '<div class="p:4" />\n');
  document.offsetAt = () => {
    throw new Error("offset failed");
  };
  const position = { line: 0, character: 14 };

  expect(await service.getHover(document, position)).toEqual(null);
  expect(await service.getCompletions(document, position)).toEqual(null);
  expect(sharedWarnings).toEqual([`⚠️ Failed to provide hover for ${document.uri}: offset failed`, `⚠️ Failed to provide completions for ${document.uri}: offset failed`]);
});

it("does not render hover cards in CSS-family files", async () => {
  const { root, service } = await sharedWorkspace();
  const code = ".btn { @apply bg-color:red-500; }\n";
  const doc = makeStyleDoc(root, code);

  const positions = await service.getMatchedPositions(doc);
  expect(positions.map((p) => p.text)).toContain("bg-color:red-500");

  const offset = code.indexOf("bg-color:red-500") + 2;
  const hover = await service.getHover(doc, doc.positionAt(offset));
  expect(hover).toBeNull();
});

it("provides document colors only when color preview is enabled", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="bg-color:#3b82f6" />\n';

  const offColors = await service.getDocumentColors(makeDoc(root, code));
  expect(offColors).toEqual([]);

  sharedSettings.colorPreview = true;
  const onColors = await service.getDocumentColors(makeDoc(root, code));
  expect(onColors.length).toBeGreaterThan(0);
  expect(onColors[0].color).toHaveProperty("red");
});

it("returns independent document color values when cached utilities repeat", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.colorPreview = true;
  const document = makeDoc(root, '<div class="bg-color:#3b82f6 bg-color:#3b82f6" />\n');
  const first = await service.getDocumentColors(document);
  const originalRed = first[0].color.red;

  Object.assign(first[0].color, { red: 0 });
  const second = await service.getDocumentColors(document);

  expect({ sameOccurrence: first[0].color === first[1].color, sameRequest: first[0].color === second[0].color, red: second[0].color.red }).toEqual({
    sameOccurrence: false,
    sameRequest: false,
    red: originalRed,
  });
});

it("preserves alpha in color picker presentations", async () => {
  const { service } = await sharedWorkspace();

  expect(service.getColorPresentations({ red: 0.25, green: 0.5, blue: 0.75, alpha: 0.5 })).toEqual([{ label: "#4080bf80" }]);
  expect(service.getColorPresentations({ red: 0.25, green: 0.5, blue: 0.75, alpha: 1 })).toEqual([{ label: "#4080bf" }]);
});

it("keeps the utility token when the color picker commits a new color", async () => {
  const { service } = await sharedWorkspace();
  const range = { start: { line: 0, character: 12 }, end: { line: 0, character: 30 } };

  // The edit swaps only the value, preserving prefix, important, and conditions.
  expect(service.getColorPresentations({ red: 0.25, green: 0.5, blue: 0.75, alpha: 1 }, range, "bg-color:red-500")).toEqual([{ label: "bg-color:[#4080bf]", textEdit: { range, newText: "bg-color:[#4080bf]" } }]);
  expect(service.getColorPresentations({ red: 0.25, green: 0.5, blue: 0.75, alpha: 1 }, range, "bg-color:red-500@hover@md")).toEqual([{ label: "bg-color:[#4080bf]@hover@md", textEdit: { range, newText: "bg-color:[#4080bf]@hover@md" } }]);
  expect(service.getColorPresentations({ red: 0.25, green: 0.5, blue: 0.75, alpha: 1 }, range, "bg-color:red-500!")).toEqual([{ label: "bg-color:[#4080bf]!", textEdit: { range, newText: "bg-color:[#4080bf]!" } }]);
  expect(service.getColorPresentations({ red: 0.25, green: 0.5, blue: 0.75, alpha: 0.5 }, range, "text-color:[#123456]")).toEqual([{ label: "text-color:[#4080bf80]", textEdit: { range, newText: "text-color:[#4080bf80]" } }]);

  // A token without a value slot is left unchanged rather than replaced with raw CSS.
  expect(service.getColorPresentations({ red: 0.25, green: 0.5, blue: 0.75, alpha: 1 }, range, "skeleton")).toEqual([{ label: "skeleton", textEdit: { range, newText: "skeleton" } }]);
});

it("leaves a compound arbitrary value alone when the color picker commits", async () => {
  const { service } = await sharedWorkspace();
  const range = { start: { line: 0, character: 12 }, end: { line: 0, character: 30 } };
  const picked = { red: 0.25, green: 0.5, blue: 0.75, alpha: 1 };

  // A swatch is offered for any token whose CSS holds a color anywhere, so these
  // get one too — but the color is one component, and swapping the whole value
  // would delete the width, style, and offsets the user never touched.
  for (const token of ["border:[1px_solid_#3b82f6]", "box-shadow:[0_0_2px_#3b82f6]", "outline:[2px_dashed_red]"]) {
    expect(service.getColorPresentations(picked, range, token)).toEqual([{ label: token, textEdit: { range, newText: token } }]);
  }

  // An arbitrary value that is entirely a color still swaps.
  expect(service.getColorPresentations(picked, range, "bg-color:[rgb(0_0_0)]")).toEqual([{ label: "bg-color:[#4080bf]", textEdit: { range, newText: "bg-color:[#4080bf]" } }]);
  expect(service.getColorPresentations(picked, range, "bg-color:[#3b82f6]!@hover")).toEqual([{ label: "bg-color:[#4080bf]!@hover", textEdit: { range, newText: "bg-color:[#4080bf]!@hover" } }]);
});

it("logs repeated document-color failures once", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.colorPreview = true;
  const document = makeDoc(root, '<div class="bg-color:#3b82f6" />\n');
  document.positionAt = () => {
    throw new Error("position failed");
  };

  expect(await service.getDocumentColors(document)).toEqual([]);
  expect(await service.getDocumentColors(document)).toEqual([]);
  expect(sharedWarnings).toEqual([`⚠️ Failed to provide document colors for ${document.uri}: position failed`]);
});

it("suggests completions for a partial token", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="bg-color:red-5" />\n';
  const doc = makeDoc(root, code);

  const offset = code.indexOf("bg-color:red-5") + "bg-color:red-5".length;
  const result = await service.getCompletions(doc, doc.positionAt(offset));
  expect(result).not.toBeNull();
  expect(Array.isArray(result?.items)).toBe(true);
  expect(result?.items.length).toBeGreaterThan(0);
});

it("skips completion color parsing when color preview is disabled", async () => {
  const { root, service } = await sharedWorkspace();
  const generator = service.contextManager.contexts[0].generator;
  const originalParseToken = generator.parseToken;
  const boundParseToken = originalParseToken.bind(generator);
  const colorParseInputs: string[] = [];
  generator.parseToken = async (raw, alias) => {
    if (alias === undefined) colorParseInputs.push(raw);
    return boundParseToken(raw, alias);
  };
  const code = '<div class="bg-color:r" />\n';
  const doc = makeDoc(root, code);
  const offset = code.indexOf("bg-color:r") + "bg-color:r".length;

  try {
    const result = await service.getCompletions(doc, doc.positionAt(offset));
    const item = result?.items.find(({ label }) => label === "bg-color:red");

    expect(colorParseInputs).toEqual([]);
    expect({ kind: item?.kind, sortText: item?.sortText, documentation: item?.documentation }).toEqual({
      kind: CompletionItemKind.EnumMember,
      sortText: undefined,
      documentation: undefined,
    });
  } finally {
    generator.parseToken = originalParseToken;
  }
});

it("preserves completion color metadata when color preview is enabled", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.colorPreview = true;
  const code = '<div class="bg-color:r" />\n';
  const doc = makeDoc(root, code);
  const offset = code.indexOf("bg-color:r") + "bg-color:r".length;

  const result = await service.getCompletions(doc, doc.positionAt(offset));
  const item = result?.items.find(({ label }) => label === "bg-color:red");

  expect({ kind: item?.kind, sortText: item?.sortText, documentationType: typeof item?.documentation }).toEqual({
    kind: CompletionItemKind.Color,
    sortText: "2",
    documentationType: "string",
  });
});

// Own workspace: the injected parse failure must not be short-circuited by a
// utility color already cached on the shared generator by earlier tests.
it("keeps completion items when one color preview fails to parse", async () => {
  const { root, service } = await createWorkspace({ ...defaultSettings, colorPreview: true });
  const generator = service.contextManager.contexts[0].generator;
  const originalParseToken = generator.parseToken.bind(generator);
  generator.parseToken = async (raw, alias) => {
    if (raw === "bg-color:blue" && alias === undefined) throw new Error("candidate parse failed");
    return originalParseToken(raw, alias);
  };
  // Keep the failed candidate inside the completion limit as palettes grow.
  const code = '<div class="bg-color:b" />\n';
  const doc = makeDoc(root, code);
  const offset = code.indexOf("bg-color:b") + "bg-color:b".length;

  const result = await service.getCompletions(doc, doc.positionAt(offset));
  const failedItem = result?.items.find(({ label }) => label === "bg-color:blue");
  const colorItem = result?.items.find(({ kind }) => kind === CompletionItemKind.Color);

  expect(result === null).toEqual(false);
  expect({ kind: failedItem?.kind, documentation: failedItem?.documentation }).toEqual({
    kind: CompletionItemKind.EnumMember,
    documentation: undefined,
  });
  expect({ kind: colorItem?.kind, documentationType: typeof colorItem?.documentation }).toEqual({
    kind: CompletionItemKind.Color,
    documentationType: "string",
  });
});

it("suggests current anchor-name and position-anchor values", async () => {
  const { root, service } = await sharedWorkspace();
  const anchorNameCode = '<div class="anchor-name:" />\n';
  const anchorNameDoc = makeDoc(root, anchorNameCode);
  const anchorNameOffset = anchorNameCode.indexOf("anchor-name:") + "anchor-name:".length;
  const anchorNameResult = await service.getCompletions(anchorNameDoc, anchorNameDoc.positionAt(anchorNameOffset));

  expect(anchorNameResult?.items.some((item) => item.label === "anchor-name:none")).toEqual(true);
  expect(anchorNameResult?.items.some((item) => item.label === "anchor-name:--anchor")).toEqual(true);

  const positionAnchorCode = '<div class="position-anchor:" />\n';
  const positionAnchorDoc = makeDoc(root, positionAnchorCode);
  const positionAnchorOffset = positionAnchorCode.indexOf("position-anchor:") + "position-anchor:".length;
  const positionAnchorResult = await service.getCompletions(positionAnchorDoc, positionAnchorDoc.positionAt(positionAnchorOffset));

  expect(positionAnchorResult?.items.some((item) => item.label === "position-anchor:auto")).toEqual(true);
  expect(positionAnchorResult?.items.some((item) => item.label === "position-anchor:match-parent")).toEqual(true);
});

it("flags an unregistered @custom var in a CSS entry", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeCssDoc(root, "@custom {\n  --color-brand-500: #0f766e;\n  --totally-random: 1;\n}\n@teacss;\n");

  const diags = await service.getDiagnostics(doc);
  expect(diags).toHaveLength(1);
  expect(diags[0].severity).toBe(DiagnosticSeverity.Warning);
  expect(diags[0].message).toContain("--totally-random");
  // range points at the property name
  const { start, end } = diags[0].range;
  expect(doc.getText().slice(doc.offsetAt(start), doc.offsetAt(end))).toBe("--totally-random");
});

it("reports unmatched tokens only inside confirmed class attributes", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="p-4 flexx:1 hover:p:4 p:4"></div>\nconst url = "https://example.com";\n';
  const doc = makeDoc(root, code);

  const diagnostics = await service.getDiagnostics(doc);
  expect(diagnostics.map((diagnostic) => code.slice(doc.offsetAt(diagnostic.range.start), doc.offsetAt(diagnostic.range.end)))).toEqual(["p-4", "flexx:1", "hover:p:4"]);
  expect(diagnostics.map((diagnostic) => ({ firstSuggestion: (diagnostic.data as { suggestions: string[] }).suggestions[0], token: (diagnostic.data as { token: string }).token }))).toEqual([
    { firstSuggestion: "p:4", token: "p-4" },
    { firstSuggestion: "flex:1", token: "flexx:1" },
    { firstSuggestion: "p:4@hover", token: "hover:p:4" },
  ]);
});

it("skips expression-binding class values instead of reporting them unmatched", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<section class={productHeroVisualClass}><div class="p:2 typo:x"></div></section>\n';
  const doc = makeDoc(root, code);

  const diagnostics = await service.getDiagnostics(doc);
  expect(diagnostics.map((diagnostic) => (diagnostic.data as { token: string }).token)).toEqual(["typo:x"]);
});

it("ignores user-defined class names alongside TeaCSS utilities", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeDoc(root, '<div class="site-mono m-b:8"></div>\n');

  expect(await service.getDiagnostics(doc)).toEqual([]);
});

it("keeps the migration catch while leaving custom names alone", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="btn sidebar-widget p-4"></div>\n';
  const doc = makeDoc(root, code);

  const diagnostics = await service.getDiagnostics(doc);
  expect(diagnostics.map((diagnostic) => (diagnostic.data as { token: string }).token)).toEqual(["p-4"]);
  expect((diagnostics[0].data as { suggestions: string[] }).suggestions[0]).toBe("p:4");
});

it("still reports an unknown base behind a condition chain", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="card@hover"></div>\n';
  const doc = makeDoc(root, code);

  const diagnostics = await service.getDiagnostics(doc);
  expect(diagnostics.map((diagnostic) => (diagnostic.data as { token: string }).token)).toEqual(["card@hover"]);
});

it("does not report a class group whose expansion generates CSS", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeDoc(root, '<div class="{p:2;m:2}@hover"></div>\n');

  expect(await service.getDiagnostics(doc)).toEqual([]);
});

it("still reports a class group with a mistyped member", async () => {
  const { root, service } = await sharedWorkspace();
  const code = '<div class="{typo:2;m:2}@hover"></div>\n';
  const doc = makeDoc(root, code);

  const diagnostics = await service.getDiagnostics(doc);
  expect(diagnostics.map((diagnostic) => code.slice(doc.offsetAt(diagnostic.range.start), doc.offsetAt(diagnostic.range.end)))).toEqual(["{typo:2;m:2}@hover"]);
});

it("returns quick fixes for unmatched-token suggestions", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeDoc(root, '<div class="flexx:1" />\n');
  const diagnostics = await service.getDiagnostics(doc);

  const actions = await service.getCodeActions(doc, diagnostics);
  expect(actions.map((action) => ({ title: action.title, kind: action.kind, isPreferred: action.isPreferred }))).toEqual([
    { title: "Replace with flex:1", kind: CodeActionKind.QuickFix, isPreferred: true },
    { title: "Replace with flex-grow:1", kind: CodeActionKind.QuickFix, isPreferred: false },
    { title: "Replace with flex-basis:1", kind: CodeActionKind.QuickFix, isPreferred: false },
  ]);
  expect(actions[0].edit).toEqual({ changes: { [doc.uri]: [{ range: diagnostics[0].range, newText: "flex:1" }] } });
});

it("preserves importance and conditions when fixing a misspelled utility value", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeDoc(root, '<div class="ali:centerr!@hover@md" />');
  const diagnostics = await service.getDiagnostics(doc);
  const actions = await service.getCodeActions(doc, diagnostics);
  expect((diagnostics[0].data as { suggestions: string[] }).suggestions[0]).toEqual("ali:center!@hover@md");
  expect(actions[0].edit).toEqual({ changes: { [doc.uri]: [{ range: diagnostics[0].range, newText: "ali:center!@hover@md" }] } });
});

it("offers a valid prefixed dynamic utility as an unmatched-token quick fix", async () => {
  const { root, service } = await createWorkspace();
  await writeFile(path.join(root, "preset.ts"), 'export default { name: "prefixed", prefix: "x-", rules: [[/^spacing:(.+)$/, ([, value]) => ({ padding: value + "px" })]] };');
  await writeFile(path.join(root, "index.css"), '@presets "./preset.ts";\n@teacss;\n');
  await service.contextManager.reload();
  const doc = makeDoc(root, '<div class="x-spcing:4" />');
  const diagnostics = await service.getDiagnostics(doc);
  const actions = await service.getCodeActions(doc, diagnostics);
  expect((diagnostics[0].data as { suggestions: string[] }).suggestions).toEqual(["x-spacing:4"]);
  expect(actions[0].edit).toEqual({ changes: { [doc.uri]: [{ range: diagnostics[0].range, newText: "x-spacing:4" }] } });
});

it("allows unmatched-token editor diagnostics to be disabled", async () => {
  const { root, service } = await sharedWorkspace();
  sharedSettings.unmatchedDiagnostics = false;

  expect(await service.getDiagnostics(makeDoc(root, '<div class="flexx:1" />\n'))).toEqual([]);
});

it("explains the active TeaCSS project and document coverage", async () => {
  const { root, service } = await sharedWorkspace();
  const doc = makeDoc(root, '<div class="p:4 flexx:1" />\n');

  const status = await service.getProjectStatus(doc);
  expect({
    root: status?.root,
    entry: status?.entry,
    presets: status?.presets,
    sources: status?.sources,
    activeFileCovered: status?.activeFileCovered,
    matchedCount: status?.matchedCount,
    unmatchedCount: status?.unmatchedCount,
  }).toEqual({
    root,
    entry: path.join(root, "index.css"),
    presets: ["@teacss/preset-standard"],
    sources: [],
    activeFileCovered: true,
    matchedCount: 1,
    unmatchedCount: 1,
  });
});

it("returns no diagnostics for valid @custom or valid source utilities", async () => {
  const { root, service } = await sharedWorkspace();
  expect(await service.getDiagnostics(makeCssDoc(root, "@custom { --color-brand-500: #fff; }\n"))).toEqual([]);
  expect(await service.getDiagnostics(makeDoc(root, '<div class="p:4" />\n'))).toEqual([]);
});

it("warns once on repeated diagnostic failures and reports them again after recovery", async () => {
  const { root, service } = await sharedWorkspace();
  const document = makeCssDoc(root, "@custom { --totally-random: 1; }\n");
  const positionAt = document.positionAt.bind(document);
  let shouldFail = true;
  document.positionAt = (offset) => {
    if (shouldFail) throw new Error("position failed");
    return positionAt(offset);
  };

  expect(await service.getDiagnostics(document)).toEqual([]);
  expect(await service.getDiagnostics(document)).toEqual([]);
  shouldFail = false;
  expect((await service.getDiagnostics(document)).length).toEqual(1);
  shouldFail = true;
  expect(await service.getDiagnostics(document)).toEqual([]);

  expect(sharedWarnings).toEqual([`⚠️ Failed to provide diagnostics for ${document.uri}: position failed`, `⚠️ Failed to provide diagnostics for ${document.uri}: position failed`]);
});

it("diagnoses retired and malformed entry syntax and validates unsaved role sources", async () => {
  const { root, service } = await sharedWorkspace();
  for (const code of ['@preset "standard";', '@primary "red,";', '@media all { @primary "red"; }', "@custom theme ocean { --color-primary-150: red; }", '@primary "missing";', '@focused "missing";', '@focused "Blue";']) {
    const diagnostics = await service.getDiagnostics(makeCssDoc(root, code));
    expect(diagnostics.some((diagnostic) => diagnostic.severity === DiagnosticSeverity.Error)).toBe(true);
  }
  const custom = [100, 150, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950].map((step) => `--color-brand-${step}: red;`).join(" ");
  expect((await service.getDiagnostics(makeCssDoc(root, `@primary "brand"; @custom { ${custom} }`))).some((diagnostic) => typeof diagnostic.message === "string" && diagnostic.message.includes("built-in physical palette"))).toBe(true);
  const doc = makeCssDoc(root, '@primary "r');
  const completion = await service.getCompletions(doc, doc.positionAt(doc.getText().length));
  expect(completion?.items.some((item) => item.label === "red")).toBe(true);
  expect(completion?.items.some((item) => item.label === "primary")).toBe(false);
  expect(await service.getDiagnostics(makeCssDoc(root, '@custom focused "gray";'))).toEqual([]);
  const focused = makeCssDoc(root, '@focused "g');
  const palettes = await service.getCompletions(focused, focused.positionAt(focused.getText().length));
  expect(palettes?.items.some((item) => item.label === "gray") ?? false).toBe(false);
  expect(palettes?.items.some((item) => item.label === "focused") ?? false).toBe(false);
});

it("keeps active CSS candidates isolated from unsaved diagnostics and replaces them on reload", async () => {
  const { root, service } = await createWorkspace();
  const entryPath = path.join(root, "index.css");
  const source = (list: string) => `@presets "standard"; ${list} @custom { --color-brand-900:red; } @teacss;`;
  const complete = async () => {
    const doc = makeDoc(root, '<html data-css-primary="" />');
    return (await service.getCompletions(doc, doc.positionAt(doc.getText().indexOf('""') + 1)))?.items.map((item) => item.label) ?? [];
  };
  await writeFile(entryPath, source('@primary "red";'));
  await service.contextManager.contexts[0].reloadConfig();
  expect(await complete()).toEqual(["red"]);
  const unsaved = (text: string) => TextDocument.create(pathToFileURL(entryPath).href, "css", 2, text);
  expect(await service.getDiagnostics(unsaved(source('@primary "blue";')))).toEqual([]);
  expect((await service.getDiagnostics(unsaved(source('@primary "brand";')))).some((item) => typeof item.message === "string" && item.message.includes("built-in physical palette"))).toBe(true);
  expect(await complete()).toEqual(["red"]);
  const listDoc = makeCssDoc(root, '@primary "b');
  const labels = (await service.getCompletions(listDoc, listDoc.positionAt(listDoc.getText().length)))?.items.map((item) => item.label);
  expect(labels).toContain("blue");
  expect(labels).not.toContain("brand");
  await writeFile(entryPath, source('@primary "blue";'));
  await service.contextManager.contexts[0].reloadConfig();
  expect(await complete()).toEqual(["blue"]);
  // An invalid saved entry is reported once and the last valid candidates stay active.
  const reportError = spyOn(consola, "error").mockImplementation(ignoreLog);
  try {
    await writeFile(entryPath, source('@primary "missing";'));
    await service.contextManager.contexts[0].reloadConfig();
    expect(await complete()).toEqual(["blue"]);
    expect(reportError.mock.calls.length).toEqual(1);
    expect(reportError.mock.calls[0]?.[0]).toEqual("[@teacss/config] Error resolving config from the CSS entry:");
    expect(String(reportError.mock.calls[0]?.[1])).toContain("@primary: missing must be a built-in physical palette");
  } finally {
    reportError.mockRestore();
  }
  await writeFile(entryPath, source(""));
  await service.contextManager.contexts[0].reloadConfig();
  expect(await complete()).toEqual([]);
});

it("unsaved entry resolution removes deleted color overrides before validating new candidates", async () => {
  const { root, service } = await createWorkspace();
  const entryPath = path.join(root, "index.css");
  await writeFile(entryPath, '@presets "standard"; @primary "red"; @custom { --color-blue-900:var(--color-primary-900); } @teacss;');
  await service.contextManager.contexts[0].reloadConfig();
  const doc = TextDocument.create(pathToFileURL(entryPath).href, "css", 2, '@presets "standard"; @primary "blue"; @teacss;');
  expect(await service.getDiagnostics(doc)).toEqual([]);
});

it("validates unsaved entry preset changes against the new entry rather than the active presets", async () => {
  const { root, service } = await createWorkspace();
  const entryPath = path.join(root, "index.css");
  await writeFile(entryPath, "@teacss;");
  const reportWarning = spyOn(consola, "warn").mockImplementation(ignoreLog);
  try {
    await service.contextManager.contexts[0].reloadConfig();
    expect(reportWarning.mock.calls.length).toEqual(1);
    expect(reportWarning.mock.calls[0]?.[0]).toContain(`"${entryPath}" declares no @presets`);
  } finally {
    reportWarning.mockRestore();
  }
  const doc = (code: string) => TextDocument.create(pathToFileURL(entryPath).href, "css", 2, code);
  expect(await service.getDiagnostics(doc('@presets "standard"; @primary "blue"; @teacss;'))).toEqual([]);
  expect((await service.getDiagnostics(doc('@primary "blue"; @teacss;'))).some((diagnostic) => typeof diagnostic.message === "string" && diagnostic.message.includes("Standard"))).toBe(true);
});

it("validates unsaved imported CSS replacements without retaining deleted values or changing active state", async () => {
  for (const nested of [false, true]) {
    const { root, service } = await createWorkspace();
    const entryPath = path.join(root, "index.css");
    const importedPath = path.join(root, "colors.css");
    const saved = "@custom { --color-blue-900:var(--color-primary-900); }";
    await writeFile(importedPath, saved);
    if (nested) await writeFile(path.join(root, "outer.css"), '@import "./colors.css";');
    await writeFile(entryPath, `@presets "standard"; @primary "red"; @import "./${nested ? "outer" : "colors"}.css"; @teacss;`);
    const context = service.contextManager.contexts[0];
    await context.reloadConfig();
    const active = context.generator.config;
    const css = (await context.generator.generate(["bg-color:primary-900"])).css;
    const document = (code: string) => TextDocument.create(pathToFileURL(importedPath).href, "css", 2, code);

    expect(await service.getDiagnostics(document('@primary "blue";'))).toEqual([]);
    expect((await service.getDiagnostics(document('@primary "missing";'))).some((diagnostic) => diagnostic.severity === DiagnosticSeverity.Error)).toBe(true);
    expect(await service.getDiagnostics(document(""))).toEqual([]);
    expect(await service.getDiagnostics(document('@primary "blue";'))).toEqual([]);
    expect(await readFile(importedPath, "utf8")).toBe(saved);
    expect(context.generator.config).toBe(active);
    expect((await context.generator.generate(["bg-color:primary-900"])).css).toBe(css);
    const dom = makeDoc(root, '<html data-css-primary="" />');
    expect((await service.getCompletions(dom, dom.positionAt(dom.getText().indexOf('""') + 1)))?.items.map((item) => item.label)).toEqual(["red"]);
  }
});

it("checks unsaved imported custom values against candidates declared by the entry", async () => {
  const { root, service } = await createWorkspace();
  const importedPath = path.join(root, "colors.css");
  await writeFile(importedPath, "");
  await writeFile(path.join(root, "index.css"), '@presets "standard"; @primary "red"; @import "./colors.css"; @teacss;');
  await service.contextManager.contexts[0].reloadConfig();
  const document = TextDocument.create(pathToFileURL(importedPath).href, "css", 2, "@custom { --color-red-900:var(--color-primary-900); }");
  expect((await service.getDiagnostics(document)).some((diagnostic) => typeof diagnostic.message === "string" && diagnostic.message.includes("references role variable"))).toBe(true);
});

it("validates the entry graph after an imported override is deleted", async () => {
  const { root, service } = await createWorkspace();
  const importedPath = path.join(root, "colors.css");
  await writeFile(importedPath, "@custom { --color-blue-900:blue; }");
  await writeFile(path.join(root, "index.css"), '@presets "standard"; @custom { --color-blue-900:var(--color-primary-900); } @import "./colors.css"; @primary "blue"; @teacss;');
  await service.contextManager.contexts[0].reloadConfig();
  for (const code of ["body { color: blue; }", ""]) {
    const document = TextDocument.create(pathToFileURL(importedPath).href, "css", 2, code);
    expect((await service.getDiagnostics(document)).some((diagnostic) => typeof diagnostic.message === "string" && diagnostic.message.includes("references role variable"))).toBe(true);
  }
});

it("diagnoses custom namespaces from unsaved preset removal rather than the active theme", async () => {
  const { root, service } = await createWorkspace();
  const entryPath = path.join(root, "index.css");
  const code = '@presets "official"; @custom { --spacing-probe: 1px; } @teacss;';
  const document = TextDocument.create(pathToFileURL(entryPath).href, "css", 2, code);
  const active = service.contextManager.contexts[0].generator.config;
  const diagnostics = await service.getDiagnostics(document);
  expect(diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["unknown-prefix"]);
  expect(diagnostics.map((diagnostic) => code.slice(document.offsetAt(diagnostic.range.start), document.offsetAt(diagnostic.range.end)))).toEqual(["--spacing-probe"]);
  expect(service.contextManager.contexts[0].generator.config).toBe(active);
  expect(await readFile(entryPath, "utf8")).toContain('@presets "@teacss/preset-standard"');
});

it("accepts custom namespaces introduced by an unsaved preset and its hooks", async () => {
  const { root, service } = await createWorkspace();
  const entryPath = path.join(root, "index.css");
  await writeFile(entryPath, '@presets "official"; @teacss;');
  await writeFile(path.join(root, "scales.mjs"), 'export default { name: "extra-scales", configResolved(config) { config.theme.density = { normal: "1px" }; } };');
  const context = service.contextManager.contexts[0];
  await context.reloadConfig();
  const active = context.generator.config;
  for (const code of ['@presets "standard"; @custom { --spacing-probe: 1px; } @teacss;', '@presets "./scales.mjs"; @custom { --density-compact: 2px; } @teacss;']) {
    const document = TextDocument.create(pathToFileURL(entryPath).href, "css", 2, code);
    expect(await service.getDiagnostics(document)).toEqual([]);
  }
  expect(context.generator.config).toBe(active);
  expect(await readFile(entryPath, "utf8")).toBe('@presets "official"; @teacss;');
});
