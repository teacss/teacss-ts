import { ColorThemeKind, type Disposable, Position, Range, type TextDocument, type TextEditor, type TextEditorDecorationType, window, workspace } from "vscode";
import type { LanguageClient } from "vscode-languageclient/node";
import { DOCUMENT_LANGUAGES } from "./document-languages";

const documentLanguageSet = new Set<string>(DOCUMENT_LANGUAGES);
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

interface DocumentTokenRequest {
  version: number;
  request: number;
  promise: Promise<SemanticTokensResult>;
}

interface SyntaxHighlightTimings {
  debounceMs: number;
  initialRetryMs: number;
}

const syntaxHighlightTimings: SyntaxHighlightTimings = {
  debounceMs: 120,
  initialRetryMs: 2500,
};

const modifierBit = (modifier: (typeof TOKEN_MODIFIERS)[number]) => 1 << TOKEN_MODIFIERS.indexOf(modifier);
const importantBit = modifierBit("important");
const pseudoClassBit = modifierBit("pseudoClass");
const pseudoElementBit = modifierBit("pseudoElement");
const queryBit = modifierBit("query");
const selectorBit = modifierBit("selector");
const variableBit = modifierBit("variable");
const combinatorBit = modifierBit("combinator");
const bracketBit = modifierBit("bracket");
const groupBit = modifierBit("group");
const conditionBit = modifierBit("condition");
const teacssBit = modifierBit("teacss");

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
  return document.uri.scheme === "file" && documentLanguageSet.has(document.languageId);
}

function isEnabled(document: TextDocument): boolean {
  return workspace.getConfiguration("teacss", document.uri).get("syntaxHighlight", true);
}

function paletteKey(type: TokenType | undefined, modifiers: number): PaletteKey | undefined {
  if (!type || !(modifiers & teacssBit)) return;

  if (type === "operator") {
    if (modifiers & importantBit) return "operator.important.teacss";
    if (modifiers & variableBit) return "operator.variable.teacss";
    if (modifiers & conditionBit) return "operator.condition.teacss";
    if (modifiers & combinatorBit) return "operator.combinator.teacss";
    if (modifiers & bracketBit) return "operator.bracket.teacss";
    if (modifiers & groupBit) return "operator.group.teacss";
    return "operator.teacss";
  }
  if (type === "keyword") {
    if (modifiers & pseudoClassBit) return "keyword.pseudoClass.teacss";
    if (modifiers & queryBit) return "keyword.query.teacss";
    return "keyword.teacss";
  }
  if (type === "type") {
    if (modifiers & pseudoElementBit) return "type.pseudoElement.teacss";
    if (modifiers & selectorBit) return "type.selector.teacss";
    return "type.teacss";
  }
  return `${type}.teacss` as PaletteKey;
}

export function __getPaletteKeyForTest(type: TokenType | undefined, modifiers: number): PaletteKey | undefined {
  return paletteKey(type, modifiers);
}

export function __setSyntaxHighlightTimingsForTest(timings: Partial<SyntaxHighlightTimings>) {
  Object.assign(syntaxHighlightTimings, timings);
}

function createDecorationTypes(palette: Palette): Map<PaletteKey, TextEditorDecorationType> {
  return new Map((Object.entries(palette) as [PaletteKey, string][]).map(([key, color]) => [key, window.createTextEditorDecorationType({ color })]));
}

function disposeDecorationTypes(types: Map<PaletteKey, TextEditorDecorationType>) {
  for (const type of types.values()) type.dispose();
  types.clear();
}

function clearEditor(editor: TextEditor, types: Map<PaletteKey, TextEditorDecorationType>, appliedKeys: Map<TextEditor, Set<PaletteKey>>) {
  for (const key of appliedKeys.get(editor) ?? []) {
    const type = types.get(key);
    if (type) editor.setDecorations(type, []);
  }
  appliedKeys.delete(editor);
}

function applySemanticTokens(editor: TextEditor, result: SemanticTokensResult, types: Map<PaletteKey, TextEditorDecorationType>, appliedKeys: Map<TextEditor, Set<PaletteKey>>) {
  const ranges = new Map<PaletteKey, Range[]>();
  let line = 0;
  let character = 0;

  for (let index = 0; index + 4 < (result.data?.length ?? 0); index += 5) {
    const data = result.data!;
    line += data[index];
    character = data[index] === 0 ? character + data[index + 1] : data[index + 1];
    const key = paletteKey(TOKEN_TYPES[data[index + 3]], data[index + 4]);
    if (!key) continue;

    const range = new Range(new Position(line, character), new Position(line, character + data[index + 2]));
    const bucket = ranges.get(key);
    if (bucket) bucket.push(range);
    else ranges.set(key, [range]);
  }

  const previousKeys = appliedKeys.get(editor) ?? new Set<PaletteKey>();
  for (const key of new Set([...previousKeys, ...ranges.keys()])) {
    const type = types.get(key);
    if (type) editor.setDecorations(type, ranges.get(key) ?? []);
  }
  appliedKeys.set(editor, new Set(ranges.keys()));
}

/**
 * Paint TeaCSS ranges as decorations so they layer over, rather than replace,
 * the host language's semantic-token provider.
 */
export function activateSyntaxHighlightDecorations(client: LanguageClient): Disposable {
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const documentTokens = new Map<string, { version: number; request: number; result: SemanticTokensResult }>();
  const inFlightRequests = new Map<string, DocumentTokenRequest>();
  const latestRequests = new Map<string, number>();
  const initialRetries = new Map<string, number>();
  const appliedKeys = new Map<TextEditor, Set<PaletteKey>>();
  let decorationTypes = createDecorationTypes(activePalette());
  let nextRequest = 0;
  let disposed = false;

  const clearDocument = (document: TextDocument) => {
    const uri = document.uri.toString();
    clearTimeout(timers.get(uri));
    timers.delete(uri);
    documentTokens.delete(uri);
    inFlightRequests.delete(uri);
    latestRequests.delete(uri);
    initialRetries.delete(uri);
  };

  const clearAllDocuments = () => {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    documentTokens.clear();
    inFlightRequests.clear();
    latestRequests.clear();
    initialRetries.clear();
  };

  const requestTokens = (document: TextDocument): DocumentTokenRequest => {
    const uri = document.uri.toString();
    const cached = documentTokens.get(uri);
    if (cached?.version === document.version) return { version: cached.version, request: cached.request, promise: Promise.resolve(cached.result) };

    const pending = inFlightRequests.get(uri);
    if (pending?.version === document.version) return pending;

    const version = document.version;
    const request = ++nextRequest;
    latestRequests.set(uri, request);
    const promise = client
      .sendRequest<SemanticTokensResult>("textDocument/semanticTokens/full", { textDocument: { uri } })
      .then((result) => {
        if (!disposed && latestRequests.get(uri) === request && document.version === version) documentTokens.set(uri, { version, request, result });
        return result;
      })
      .finally(() => {
        if (inFlightRequests.get(uri)?.request === request) inFlightRequests.delete(uri);
      });
    const tokenRequest = { version, request, promise };
    inFlightRequests.set(uri, tokenRequest);
    return tokenRequest;
  };

  const scheduleDocument = (document: TextDocument, delay = syntaxHighlightTimings.debounceMs) => {
    const uri = document.uri.toString();
    clearTimeout(timers.get(uri));
    timers.set(
      uri,
      setTimeout(() => {
        timers.delete(uri);
        void updateDocument(document);
      }, delay),
    );
  };

  const updateDocument = async (document: TextDocument) => {
    const uri = document.uri.toString();
    const editors = () => window.visibleTextEditors.filter((editor) => editor.document.uri.toString() === uri);
    if (!editors().length) return;

    if (!isSupportedDocument(document) || !isEnabled(document)) {
      clearDocument(document);
      for (const editor of editors()) clearEditor(editor, decorationTypes, appliedKeys);
      return;
    }

    const tokenRequest = requestTokens(document);
    try {
      const result = await tokenRequest.promise;
      if (disposed || document.version !== tokenRequest.version || latestRequests.get(uri) !== tokenRequest.request) return;
      for (const editor of editors()) applySemanticTokens(editor, result, decorationTypes, appliedKeys);

      if (!result.data?.length && initialRetries.get(uri) !== document.version) {
        initialRetries.set(uri, document.version);
        documentTokens.delete(uri);
        scheduleDocument(document, syntaxHighlightTimings.initialRetryMs);
      }
    } catch {
      if (disposed || document.version !== tokenRequest.version || latestRequests.get(uri) !== tokenRequest.request) return;
      clearDocument(document);
      for (const editor of editors()) clearEditor(editor, decorationTypes, appliedKeys);
    }
  };

  const updateVisibleEditors = () => {
    const visibleEditors = new Set(window.visibleTextEditors);
    for (const editor of appliedKeys.keys()) {
      if (!visibleEditors.has(editor)) clearEditor(editor, decorationTypes, appliedKeys);
    }
    for (const editor of visibleEditors) scheduleDocument(editor.document);
  };

  const refreshVisibleEditors = () => {
    clearAllDocuments();
    updateVisibleEditors();
  };

  const subscriptions: Disposable[] = [
    client.onNotification("teacss/semanticTokens/refresh", refreshVisibleEditors),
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
    workspace.onDidCloseTextDocument((document) => {
      clearDocument(document);
    }),
    workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("teacss")) refreshVisibleEditors();
    }),
  ];

  updateVisibleEditors();
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      clearAllDocuments();
      appliedKeys.clear();
      for (const subscription of subscriptions) subscription.dispose();
      disposeDecorationTypes(decorationTypes);
    },
  };
}
