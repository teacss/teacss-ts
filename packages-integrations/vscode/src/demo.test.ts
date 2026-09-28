import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { defaultSettings, semanticTokensLegend, TeacssLanguageService } from "@teacss/language-service";

const demoRoot = join(import.meta.dir, "..", "demo");

// One shared service rooted at the demo workspace. Both semantic-token tests
// only read from the service, and constructing a second service (previously
// rooted at the whole repo) dominated this file's runtime.
const service = new TeacssLanguageService({
  rootPath: demoRoot,
  logger: { log() {}, warn() {} },
  getSettings: () => defaultSettings,
});

const presetDemoPaletteScopes = [
  "property.teacss",
  "keyword.teacss",
  "number.teacss",
  "enumMember.teacss",
  "string.teacss",
  "operator.teacss",
  "operator.condition.teacss",
  "operator.important.teacss",
  "operator.variable.teacss",
  "operator.combinator.teacss",
  "operator.bracket.teacss",
  "operator.group.teacss",
  "keyword.pseudoClass.teacss",
  "keyword.query.teacss",
  "type.pseudoElement.teacss",
  "type.selector.teacss",
].sort();

function createDocument(uri: string, languageId: string, code: string) {
  const lineOffsets = [0];
  for (let i = 0; i < code.length; i++) {
    if (code.charCodeAt(i) === 10) lineOffsets.push(i + 1);
  }

  return {
    uri,
    languageId,
    version: 1,
    getText: () => code,
    positionAt(offset: number) {
      const clamped = Math.max(0, Math.min(offset, code.length));
      let low = 0;
      let high = lineOffsets.length;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (lineOffsets[mid] > clamped) high = mid;
        else low = mid + 1;
      }
      const line = Math.max(0, low - 1);
      return { line, character: clamped - lineOffsets[line] };
    },
    offsetAt(position: { line: number; character: number }) {
      const line = Math.max(0, Math.min(position.line, lineOffsets.length - 1));
      const next = line + 1 < lineOffsets.length ? lineOffsets[line + 1] : code.length;
      return Math.max(lineOffsets[line], Math.min(lineOffsets[line] + position.character, next));
    },
  };
}

function demoDoc(file: string, languageId: string) {
  const filePath = join(demoRoot, file);
  const code = readFileSync(filePath, "utf8");
  return createDocument(pathToFileURL(filePath).href, languageId, code);
}

function paletteScope(type: string | undefined, modifiers: string[]) {
  if (!type || !modifiers.includes("teacss")) return;

  if (type === "operator") {
    if (modifiers.includes("important")) return "operator.important.teacss";
    if (modifiers.includes("variable")) return "operator.variable.teacss";
    if (modifiers.includes("condition")) return "operator.condition.teacss";
    if (modifiers.includes("combinator")) return "operator.combinator.teacss";
    if (modifiers.includes("bracket")) return "operator.bracket.teacss";
    if (modifiers.includes("group")) return "operator.group.teacss";
    return "operator.teacss";
  }

  if (type === "keyword") {
    if (modifiers.includes("pseudoClass")) return "keyword.pseudoClass.teacss";
    if (modifiers.includes("query")) return "keyword.query.teacss";
    return "keyword.teacss";
  }

  if (type === "type") {
    if (modifiers.includes("pseudoElement")) return "type.pseudoElement.teacss";
    if (modifiers.includes("selector")) return "type.selector.teacss";
    return "type.teacss";
  }

  return `${type}.teacss`;
}

async function collectScopes(service: TeacssLanguageService, doc: ReturnType<typeof createDocument>) {
  const tokens = await service.getSemanticTokens(doc as any);
  const scopes = new Set<string>();

  for (let i = 0; i + 4 < tokens.data.length; i += 5) {
    const type = semanticTokensLegend.tokenTypes[tokens.data[i + 3]];
    const modifierMask = tokens.data[i + 4];
    const modifiers = semanticTokensLegend.tokenModifiers.filter((_, modifierIndex) => modifierMask & (1 << modifierIndex));
    const scope = paletteScope(type, modifiers);
    if (scope) scopes.add(scope);
  }

  return scopes;
}

async function collectSegments(service: TeacssLanguageService, doc: ReturnType<typeof createDocument>) {
  const tokens = await service.getSemanticTokens(doc as any);
  const code = doc.getText();
  const segments: Array<{ text: string; start: number; type: string | undefined; modifiers: string[] }> = [];
  let line = 0;
  let character = 0;

  for (let i = 0; i + 4 < tokens.data.length; i += 5) {
    const deltaLine = tokens.data[i];
    const deltaCharacter = tokens.data[i + 1];
    const length = tokens.data[i + 2];
    line += deltaLine;
    character = deltaLine === 0 ? character + deltaCharacter : deltaCharacter;
    const start = doc.offsetAt({ line, character });
    const modifierMask = tokens.data[i + 4];
    segments.push({
      text: code.slice(start, start + length),
      start,
      type: semanticTokensLegend.tokenTypes[tokens.data[i + 3]],
      modifiers: semanticTokensLegend.tokenModifiers.filter((_, modifierIndex) => modifierMask & (1 << modifierIndex)),
    });
  }

  return segments;
}

test("demo color cases cover every active preset-standard palette scope", async () => {
  await service.ready;

  const scopes = new Set<string>();
  for (const [file, languageId] of [
    ["ColorCases.tsx", "typescriptreact"],
    ["index.html", "html"],
    ["color-cases.css", "css"],
  ] as const) {
    for (const scope of await collectScopes(service, demoDoc(file, languageId))) scopes.add(scope);
  }

  expect([...scopes].filter((scope) => presetDemoPaletteScopes.includes(scope)).sort()).toEqual(presetDemoPaletteScopes);
});

test("monokai preview covers descendant universal selector condition markers", async () => {
  await service.ready;

  // Read the real example file, but resolve it through the shared demo-root
  // service (a document uri inside the demo workspace) instead of building a
  // second service over the entire repository. Tokenize only the line carrying
  // the target utility — coloring the whole 38 KB preview added seconds
  // without adding assertions.
  const filePath = join(import.meta.dir, "..", "examples", "monokai-preview.html");
  const code = readFileSync(filePath, "utf8");
  const target = "bg-color:red-500@_*";
  const previewTokenStart = code.indexOf(target);
  expect(previewTokenStart).toBeGreaterThan(0);

  const lineStart = code.lastIndexOf("\n", previewTokenStart) + 1;
  const lineEnd = code.indexOf("\n", previewTokenStart);
  const line = code.slice(lineStart, lineEnd < 0 ? code.length : lineEnd);
  const doc = createDocument(pathToFileURL(join(demoRoot, "monokai-preview.html")).href, "html", line);
  const tokenStart = previewTokenStart - lineStart;

  expect((await collectSegments(service, doc)).filter((segment) => segment.start >= tokenStart && segment.start < tokenStart + target.length)).toEqual([
    { text: "bg-color", start: tokenStart, type: "property", modifiers: ["teacss"] },
    { text: ":", start: tokenStart + 8, type: "operator", modifiers: ["teacss"] },
    { text: "red-500", start: tokenStart + 9, type: "enumMember", modifiers: ["teacss"] },
    { text: "@", start: tokenStart + 16, type: "operator", modifiers: ["condition", "teacss"] },
    { text: "_", start: tokenStart + 17, type: "operator", modifiers: ["combinator", "teacss"] },
    { text: "*", start: tokenStart + 18, type: "type", modifiers: ["selector", "teacss"] },
  ]);
});

test("monokai preview uses current preset-standard utility syntax", () => {
  const filePath = join(import.meta.dir, "..", "examples", "monokai-preview.html");
  const code = readFileSync(filePath, "utf8");

  expect(code.includes('class="max-w:none"')).toEqual(true);
  expect(code.includes('class="max-h:none"')).toEqual(true);
  expect(code.includes('class="max-inline-size:none"')).toEqual(true);
  expect(code.includes('class="max-block-size:none"')).toEqual(true);
  expect(code.includes('class="rd:none"')).toEqual(true);
  expect(code.includes('class="{gap:2;d:flex}@container-sm"')).toEqual(true);
  expect(code.includes('class="i:auto"')).toEqual(true);
  expect(code.includes('class="animation:none"')).toEqual(true);
  expect(code.includes("max-w:auto")).toEqual(false);
  expect(code.includes("max-h:auto")).toEqual(false);
  expect(code.includes("a-size:auto")).toEqual(false);
  expect(code.includes("c-size:auto")).toEqual(false);
  expect(code.includes("{gap:2;flex}")).toEqual(false);
  expect(code.includes('class="inset:auto"')).toEqual(false);
  expect(code.includes('class="animate:none"')).toEqual(false);
  expect(code.includes('class="scroll-timeline:none"')).toEqual(false);
  expect(code.includes('class="view-timeline:none"')).toEqual(false);
  expect(code.includes('class="relative border-box text-truncate italic"')).toEqual(false);
});
