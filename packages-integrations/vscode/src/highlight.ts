import { ColorThemeKind, type Disposable, type ExtensionContext, Position, Range, type TextDocument, type TextEditor, type TextEditorDecorationType, window, workspace } from "vscode";
import type { LanguageClient } from "vscode-languageclient/node";

const DOCUMENT_LANGUAGES = new Set(["html", "vue", "svelte", "astro", "javascript", "javascriptreact", "typescript", "typescriptreact", "jsx", "tsx", "php", "css", "postcss", "scss", "sass", "less", "markdown", "mdx"]);

const TOKEN_TYPES = ["property", "class", "keyword", "number", "enumMember", "string", "operator", "type"] as const;
const TOKEN_MODIFIERS = ["important", "pseudoClass", "pseudoElement", "query", "selector", "variable", "combinator", "bracket", "group", "condition", "teacss"] as const;

type TokenType = (typeof TOKEN_TYPES)[number];
type PaletteKey =
  | "property.teacss"
  | "class.teacss"
  | "keyword.teacss"
  | "number.teacss"
  | "enumMember.teacss"
  | "string.teacss"
  | "operator.teacss"
  | "operator.condition.teacss"
  | "operator.important.teacss"
  | "operator.variable.teacss"
  | "operator.combinator.teacss"
  | "operator.bracket.teacss"
  | "operator.group.teacss"
  | "keyword.pseudoClass.teacss"
  | "keyword.query.teacss"
  | "type.teacss"
  | "type.pseudoElement.teacss"
  | "type.selector.teacss";

type Palette = Record<PaletteKey, string>;

interface SemanticTokensResult {
  data?: number[];
}

interface DocumentTokenCacheEntry {
  version: number;
  request: number;
  result: SemanticTokensResult;
}

interface DocumentTokenRequest {
  version: number;
  request: number;
  promise: Promise<DocumentTokenResponse>;
}

interface DocumentTokenResponse {
  request: number;
  result: SemanticTokensResult;
}

interface SyntaxHighlightTimings {
  debounceMs: number;
  initialRefreshMs: number;
}

const syntaxHighlightTimings: SyntaxHighlightTimings = {
  debounceMs: 120,
  initialRefreshMs: 2500,
};

const importantBit = 1 << TOKEN_MODIFIERS.indexOf("important");
const pseudoClassBit = 1 << TOKEN_MODIFIERS.indexOf("pseudoClass");
const pseudoElementBit = 1 << TOKEN_MODIFIERS.indexOf("pseudoElement");
const queryBit = 1 << TOKEN_MODIFIERS.indexOf("query");
const selectorBit = 1 << TOKEN_MODIFIERS.indexOf("selector");
const variableBit = 1 << TOKEN_MODIFIERS.indexOf("variable");
const combinatorBit = 1 << TOKEN_MODIFIERS.indexOf("combinator");
const bracketBit = 1 << TOKEN_MODIFIERS.indexOf("bracket");
const groupBit = 1 << TOKEN_MODIFIERS.indexOf("group");
const conditionBit = 1 << TOKEN_MODIFIERS.indexOf("condition");
const teacssBit = 1 << TOKEN_MODIFIERS.indexOf("teacss");

const darkPalette: Palette = {
  "property.teacss": "#AFCEF6",
  "class.teacss": "#BFA3E6",
  "keyword.teacss": "#D2A3FF",
  "number.teacss": "#D2A3FF",
  "enumMember.teacss": "#D2A3FF",
  "string.teacss": "#D2A3FF",
  "operator.teacss": "#F390B3",
  "operator.condition.teacss": "#F390B3",
  "operator.important.teacss": "#DFAE5E",
  "operator.variable.teacss": "#9A93B8",
  "operator.combinator.teacss": "#BDBDC2",
  "operator.bracket.teacss": "#C5B698",
  "operator.group.teacss": "#A1A1A7",
  "keyword.pseudoClass.teacss": "#67C7C9",
  "keyword.query.teacss": "#67C7C9",
  "type.teacss": "#67C7C9",
  "type.pseudoElement.teacss": "#67C7C9",
  "type.selector.teacss": "#67C7C9",
};

const lightPalette: Palette = {
  "property.teacss": "#146de0",
  "class.teacss": "#a24eb1",
  "keyword.teacss": "#835bce",
  "number.teacss": "#835bce",
  "enumMember.teacss": "#835bce",
  "string.teacss": "#835bce",
  "operator.teacss": "#de135a",
  "operator.condition.teacss": "#de135a",
  "operator.important.teacss": "#96671a",
  "operator.variable.teacss": "#746a9d",
  "operator.combinator.teacss": "#71717b",
  "operator.bracket.teacss": "#836f47",
  "operator.group.teacss": "#6f6f77",
  "keyword.pseudoClass.teacss": "#2a7d7f",
  "keyword.query.teacss": "#2a7d7f",
  "type.teacss": "#2a7d7f",
  "type.pseudoElement.teacss": "#2a7d7f",
  "type.selector.teacss": "#2a7d7f",
};

function activePalette(): Palette {
  return window.activeColorTheme.kind === ColorThemeKind.Light || window.activeColorTheme.kind === ColorThemeKind.HighContrastLight ? lightPalette : darkPalette;
}

function isSupportedDocument(document: TextDocument): boolean {
  return document.uri.scheme === "file" && DOCUMENT_LANGUAGES.has(document.languageId);
}

function isEnabled(document: TextDocument): boolean {
  return workspace.getConfiguration("teacss", document.uri).get("syntaxHighlight", true);
}

function paletteKey(type: TokenType | undefined, modifierMask: number): PaletteKey | undefined {
  if (!type || !(modifierMask & teacssBit)) return;

  if (type === "operator") {
    if (modifierMask & importantBit) return "operator.important.teacss";
    if (modifierMask & variableBit) return "operator.variable.teacss";
    if (modifierMask & conditionBit) return "operator.condition.teacss";
    if (modifierMask & combinatorBit) return "operator.combinator.teacss";
    if (modifierMask & bracketBit) return "operator.bracket.teacss";
    if (modifierMask & groupBit) return "operator.group.teacss";
    return "operator.teacss";
  }

  if (type === "keyword") {
    if (modifierMask & pseudoClassBit) return "keyword.pseudoClass.teacss";
    if (modifierMask & queryBit) return "keyword.query.teacss";
    return "keyword.teacss";
  }

  if (type === "type") {
    if (modifierMask & pseudoElementBit) return "type.pseudoElement.teacss";
    if (modifierMask & selectorBit) return "type.selector.teacss";
    return "type.teacss";
  }

  return `${type}.teacss` as PaletteKey;
}

export function __getPaletteKeyForTest(type: TokenType | undefined, modifierMask: number): PaletteKey | undefined {
  return paletteKey(type, modifierMask);
}

export function __setSyntaxHighlightTimingsForTest(timings: Partial<SyntaxHighlightTimings>) {
  Object.assign(syntaxHighlightTimings, timings);
}

function createDecorationTypes(palette: Palette): Map<PaletteKey, TextEditorDecorationType> {
  const types = new Map<PaletteKey, TextEditorDecorationType>();
  for (const [key, color] of Object.entries(palette) as [PaletteKey, string][]) {
    types.set(key, window.createTextEditorDecorationType({ color }));
  }
  return types;
}

function disposeDecorationTypes(types: Map<PaletteKey, TextEditorDecorationType>) {
  for (const type of types.values()) type.dispose();
  types.clear();
}

function clearEditor(editor: TextEditor, types: Map<PaletteKey, TextEditorDecorationType>, appliedKeys: Map<TextEditor, Set<PaletteKey>>) {
  const keys = appliedKeys.get(editor);
  if (!keys) return;
  for (const key of keys) {
    const type = types.get(key);
    if (type) editor.setDecorations(type, []);
  }
  appliedKeys.delete(editor);
}

function applySemanticTokens(editor: TextEditor, result: SemanticTokensResult | undefined, types: Map<PaletteKey, TextEditorDecorationType>, appliedKeys: Map<TextEditor, Set<PaletteKey>>) {
  const ranges = new Map<PaletteKey, Range[]>();

  const data = result?.data ?? [];
  let line = 0;
  let character = 0;
  for (let i = 0; i + 4 < data.length; i += 5) {
    const deltaLine = data[i];
    const deltaCharacter = data[i + 1];
    const length = data[i + 2];
    const type = TOKEN_TYPES[data[i + 3]];
    const modifiers = data[i + 4];

    line += deltaLine;
    character = deltaLine === 0 ? character + deltaCharacter : deltaCharacter;
    const key = paletteKey(type, modifiers);
    if (!key) continue;
    let bucket = ranges.get(key);
    if (!bucket) {
      bucket = [];
      ranges.set(key, bucket);
    }
    bucket.push(new Range(new Position(line, character), new Position(line, character + length)));
  }

  for (const [key, bucket] of ranges) {
    const type = types.get(key);
    if (type) editor.setDecorations(type, bucket);
  }

  const previousKeys = appliedKeys.get(editor);
  if (previousKeys) {
    for (const key of previousKeys) {
      if (ranges.has(key)) continue;
      const type = types.get(key);
      if (type) editor.setDecorations(type, []);
    }
  }
  appliedKeys.set(editor, new Set(ranges.keys()));
}

export function activateSyntaxHighlightDecorations(context: ExtensionContext, client: LanguageClient): Disposable {
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const documentTokens = new Map<string, DocumentTokenCacheEntry>();
  const inFlightDocumentTokens = new Map<string, DocumentTokenRequest>();
  const latestDocumentRequests = new Map<string, number>();
  const appliedDecorationKeys = new Map<TextEditor, Set<PaletteKey>>();
  let decorationTypes = createDecorationTypes(activePalette());
  let nextDocumentRequest = 0;
  let disposed = false;

  const clearDocument = (document: TextDocument) => {
    const uri = document.uri.toString();
    clearTimeout(timers.get(uri));
    timers.delete(uri);
    documentTokens.delete(uri);
    inFlightDocumentTokens.delete(uri);
    latestDocumentRequests.delete(uri);
  };

  const clearAllDocuments = () => {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    documentTokens.clear();
    inFlightDocumentTokens.clear();
    latestDocumentRequests.clear();
  };

  const requestDocumentTokens = (document: TextDocument): DocumentTokenRequest => {
    const uri = document.uri.toString();
    const version = document.version;
    const cached = documentTokens.get(uri);
    if (cached?.version === version) {
      return {
        version,
        request: cached.request,
        promise: Promise.resolve({ request: cached.request, result: cached.result }),
      };
    }

    const pending = inFlightDocumentTokens.get(uri);
    if (pending?.version === version) return pending;

    const request = ++nextDocumentRequest;
    latestDocumentRequests.set(uri, request);
    const promise = client
      .sendRequest<SemanticTokensResult>("textDocument/semanticTokens/full", {
        textDocument: { uri },
      })
      .then((result) => {
        if (!disposed && latestDocumentRequests.get(uri) === request && document.version === version) documentTokens.set(uri, { version, request, result });
        return { request, result };
      })
      .finally(() => {
        if (inFlightDocumentTokens.get(uri)?.request === request) inFlightDocumentTokens.delete(uri);
      });

    const tokenRequest = { version, request, promise };
    inFlightDocumentTokens.set(uri, tokenRequest);
    return tokenRequest;
  };

  const updateDocument = async (document: TextDocument) => {
    const editors = window.visibleTextEditors.filter((editor) => editor.document.uri.toString() === document.uri.toString());
    if (!editors.length) return;

    if (!isSupportedDocument(document) || !isEnabled(document)) {
      clearDocument(document);
      for (const editor of editors) clearEditor(editor, decorationTypes, appliedDecorationKeys);
      return;
    }

    const version = document.version;
    const uri = document.uri.toString();
    const tokenRequest = requestDocumentTokens(document);
    try {
      const response = await tokenRequest.promise;
      if (disposed || document.version !== version || latestDocumentRequests.get(uri) !== response.request) return;
      for (const editor of editors) applySemanticTokens(editor, response.result, decorationTypes, appliedDecorationKeys);
    } catch {
      if (disposed || document.version !== version || latestDocumentRequests.get(uri) !== tokenRequest.request) return;
      clearDocument(document);
      for (const editor of editors) clearEditor(editor, decorationTypes, appliedDecorationKeys);
    }
  };

  const scheduleDocument = (document: TextDocument) => {
    const uri = document.uri.toString();
    clearTimeout(timers.get(uri));
    timers.set(
      uri,
      setTimeout(() => {
        timers.delete(uri);
        void updateDocument(document);
      }, syntaxHighlightTimings.debounceMs),
    );
  };

  const updateVisibleEditors = () => {
    const visibleEditors = new Set(window.visibleTextEditors);
    for (const editor of appliedDecorationKeys.keys()) {
      if (!visibleEditors.has(editor)) appliedDecorationKeys.delete(editor);
    }
    for (const editor of window.visibleTextEditors) scheduleDocument(editor.document);
  };

  const refreshVisibleEditors = (clearCache = false) => {
    if (clearCache) clearAllDocuments();
    updateVisibleEditors();
  };

  const subscriptions: Disposable[] = [
    window.onDidChangeVisibleTextEditors(updateVisibleEditors),
    window.onDidChangeActiveColorTheme(() => {
      disposeDecorationTypes(decorationTypes);
      decorationTypes = createDecorationTypes(activePalette());
      updateVisibleEditors();
    }),
    workspace.onDidChangeTextDocument((event) => {
      clearDocument(event.document);
      scheduleDocument(event.document);
    }),
    workspace.onDidCloseTextDocument(clearDocument),
    workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("teacss")) {
        clearAllDocuments();
        updateVisibleEditors();
      }
    }),
  ];

  updateVisibleEditors();
  const initialRefresh = setTimeout(() => refreshVisibleEditors(true), syntaxHighlightTimings.initialRefreshMs);

  const disposable = {
    dispose() {
      if (disposed) return;
      disposed = true;
      clearTimeout(initialRefresh);
      clearAllDocuments();
      appliedDecorationKeys.clear();
      for (const subscription of subscriptions) subscription.dispose();
      disposeDecorationTypes(decorationTypes);
    },
  };

  context.subscriptions.push(disposable);
  return disposable;
}
