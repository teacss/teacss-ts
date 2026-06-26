import { afterEach, expect, it } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { TextDocument } from "vscode-languageserver-textdocument";
import { DiagnosticSeverity } from "vscode-languageserver-types";
import { defaultSettings, TeacssLanguageService } from "../src/index";

function noop() {}
const logger = { log: noop, warn: noop };

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

// Build the temp workspace *inside* the repo tree so the generated config can
// resolve `@teacss/preset-standard` via the hoisted node_modules (paths under
// node_modules are excluded from extraction, so the workspace can't live there).
async function createWorkspace(settings = defaultSettings) {
  const base = path.join(import.meta.dir, ".tmp");
  await mkdir(base, { recursive: true });
  const root = await mkdtemp(path.join(base, "svc-"));
  tempDirs.push(root);

  await writeFile(path.join(root, "teacss.config.ts"), 'import { defineConfig, presetStandard } from "@teacss/preset-standard";\nexport default defineConfig({ presets: [presetStandard()] });\n');

  const service = new TeacssLanguageService({ rootPath: root, logger, getSettings: () => settings });
  await service.ready;
  return { root, service };
}

function makeDoc(root: string, code: string) {
  const uri = `file://${path.join(root, "src", "App.tsx")}`;
  return TextDocument.create(uri, "typescriptreact", 1, code);
}

function makeCssDoc(root: string, code: string) {
  const uri = `file://${path.join(root, "index.css")}`;
  return TextDocument.create(uri, "css", 1, code);
}

it("matches TeaCSS tokens in a document", async () => {
  const { root, service } = await createWorkspace();
  const doc = makeDoc(root, '<div class="bg-color:red-500 p:4" />\n');

  const positions = await service.getMatchedPositions(doc);
  const texts = positions.map((p) => p.text);
  expect(texts).toContain("bg-color:red-500");
  expect(texts).toContain("p:4");
});

it("emits semantic tokens for confirmed tokens", async () => {
  const { root, service } = await createWorkspace();
  const doc = makeDoc(root, '<div class="bg-color:red-500" />\n');

  const tokens = await service.getSemanticTokens(doc);
  expect(tokens.data.length).toBeGreaterThan(0);
  expect(tokens.data.length % 5).toBe(0);
});

it("returns no semantic tokens when syntax highlighting is disabled", async () => {
  const { root, service } = await createWorkspace({ ...defaultSettings, syntaxHighlight: false });
  const doc = makeDoc(root, '<div class="bg-color:red-500" />\n');

  const tokens = await service.getSemanticTokens(doc);
  expect(tokens.data).toEqual([]);
});

it("renders hover CSS for the token under the cursor", async () => {
  const { root, service } = await createWorkspace();
  const code = '<div class="bg-color:red-500" />\n';
  const doc = makeDoc(root, code);

  const offset = code.indexOf("bg-color:red-500") + 2;
  const hover = await service.getHover(doc, doc.positionAt(offset));
  expect(hover).not.toBeNull();
  expect(String((hover?.contents as any).value)).toContain("background");
});

it("provides document colors only when color preview is enabled", async () => {
  const code = '<div class="bg-color:#3b82f6" />\n';

  const off = await createWorkspace();
  const offColors = await off.service.getDocumentColors(makeDoc(off.root, code));
  expect(offColors).toEqual([]);

  const on = await createWorkspace({ ...defaultSettings, colorPreview: true });
  const onColors = await on.service.getDocumentColors(makeDoc(on.root, code));
  expect(onColors.length).toBeGreaterThan(0);
  expect(onColors[0].color).toHaveProperty("red");
});

it("suggests completions for a partial token", async () => {
  const { root, service } = await createWorkspace();
  const code = '<div class="bg-color:red-5" />\n';
  const doc = makeDoc(root, code);

  const offset = code.indexOf("bg-color:red-5") + "bg-color:red-5".length;
  const result = await service.getCompletions(doc, doc.positionAt(offset));
  expect(result).not.toBeNull();
  expect(Array.isArray(result?.items)).toBe(true);
  expect(result?.items.length).toBeGreaterThan(0);
});

it("flags an unregistered @custom var in a CSS entry", async () => {
  const { root, service } = await createWorkspace();
  const doc = makeCssDoc(root, "@custom {\n  --color-brand-500: #7c3aed;\n  --totally-random: 1;\n}\n@teacss;\n");

  const diags = await service.getDiagnostics(doc);
  expect(diags).toHaveLength(1);
  expect(diags[0].severity).toBe(DiagnosticSeverity.Warning);
  expect(diags[0].message).toContain("--totally-random");
  // range points at the property name
  const { start, end } = diags[0].range;
  expect(doc.getText().slice(doc.offsetAt(start), doc.offsetAt(end))).toBe("--totally-random");
});

it("no diagnostics for valid @custom, or for a non-CSS document", async () => {
  const { root, service } = await createWorkspace();
  expect(await service.getDiagnostics(makeCssDoc(root, "@custom { --color-brand-500: #fff; }\n"))).toEqual([]);
  expect(await service.getDiagnostics(makeDoc(root, '<div class="p:4" />\n'))).toEqual([]);
});
