import { expect, it, mock } from "bun:test";

// extension.ts imports the editor-only `vscode` module and the language client;
// mock both so we can unit-test the client wiring without a VS Code host.
const registered: string[] = [];
const visibleTextEditors: any[] = [];
const decoratedColors = new Map<string, number>();
let started = false;
let serverModule = "";
let decorationTypes = 0;
let decorationApplications = 0;
let semanticRequests = 0;
let semanticResponses = [{ data: [] as number[] }];

async function waitFor(predicate: () => boolean, timeoutMs = 750) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  expect(predicate()).toBe(true);
}

class Position {
  constructor(
    readonly line: number,
    readonly character: number,
  ) {}
}

class Range {
  constructor(
    readonly start: Position,
    readonly end: Position,
  ) {}
}

mock.module("vscode", () => ({
  ColorThemeKind: { Light: 1, Dark: 2, HighContrast: 3, HighContrastLight: 4 },
  Position,
  Range,
  StatusBarAlignment: { Right: 2 },
  commands: {
    registerCommand: (id: string) => {
      registered.push(id);
      return { dispose() {} };
    },
  },
  window: {
    activeColorTheme: { kind: 2 },
    createOutputChannel: () => ({ appendLine() {}, dispose() {} }),
    createStatusBarItem: () => ({ show() {}, dispose() {}, text: "", tooltip: "" }),
    createTextEditorDecorationType: (options: { color: string }) => {
      decorationTypes += 1;
      return { color: options.color, dispose() {} };
    },
    onDidChangeActiveColorTheme: () => ({ dispose() {} }),
    onDidChangeVisibleTextEditors: () => ({ dispose() {} }),
    showInformationMessage: () => {},
    visibleTextEditors,
  },
  workspace: {
    getConfiguration: () => ({ get: (_key: string, fallback: unknown) => fallback }),
    onDidChangeConfiguration: () => ({ dispose() {} }),
    onDidChangeTextDocument: () => ({ dispose() {} }),
    workspaceFolders: [],
  },
}));

mock.module("vscode-languageclient/node", () => ({
  TransportKind: { ipc: 1 },
  LanguageClient: class {
    constructor(_id: string, _name: string, serverOptions: any) {
      serverModule = serverOptions.run.module;
    }
    async start() {
      started = true;
    }
    async stop() {}
    async sendRequest() {
      semanticRequests += 1;
      return semanticResponses.shift() ?? { data: [] };
    }
  },
}));

it("activate registers commands, starts the client, points at the bundled server, and refreshes startup token misses", async () => {
  const { __setSyntaxHighlightTimingsForTest } = await import("./highlight");
  const { activate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  registered.length = 0;
  visibleTextEditors.length = 0;
  decoratedColors.clear();
  started = false;
  serverModule = "";
  decorationTypes = 0;
  decorationApplications = 0;
  semanticRequests = 0;
  semanticResponses = [
    { data: [] },
    {
      data: [0, 0, 7, 0, 1 << 10, 0, 7, 1, 6, 1 << 10, 0, 1, 1, 6, (1 << 7) | (1 << 10), 0, 1, 2, 5, 1 << 10, 0, 2, 1, 6, (1 << 7) | (1 << 10), 0, 1, 1, 6, (1 << 9) | (1 << 10), 0, 1, 8, 7, (1 << 2) | (1 << 10)],
    },
  ];
  const document = {
    languageId: "typescriptreact",
    uri: { scheme: "file", toString: () => "file:///demo/ColorCases.tsx" },
    version: 1,
  };
  const editor = {
    document,
    setDecorations(type: { color: string }, ranges: Range[]) {
      decorationApplications += 1;
      decoratedColors.set(type.color, ranges.length);
    },
  };
  visibleTextEditors.push(editor, {
    ...editor,
    document: {
      ...document,
      uri: { scheme: "file", toString: () => "file:///demo/ColorCases.tsx" },
    },
  });

  __setSyntaxHighlightTimingsForTest({ debounceMs: 0, initialRefreshMs: 0 });
  try {
    await activate({ subscriptions } as any);
    await waitFor(() => semanticRequests === 2 && decorationApplications === 12);

    expect(registered).toContain("teacss.reload");
    expect(registered).toContain("teacss.restart");
    expect(started).toBe(true);
    expect(serverModule.endsWith("server.mjs")).toBe(true);
    expect(decorationTypes).toBeGreaterThan(0);
    expect(semanticRequests).toBe(2);
    expect(decorationApplications).toBe(12);
    expect(decoratedColors.get("#AFCEF6")).toBe(1);
    expect(decoratedColors.get("#F390B3")).toBe(1);
    expect(decoratedColors.get("#C5B698")).toBe(2);
    expect(decoratedColors.get("#D2A3FF")).toBe(1);
    expect(decoratedColors.get("#67C7C9")).toBe(1);
  } finally {
    for (const subscription of subscriptions) subscription.dispose();
    __setSyntaxHighlightTimingsForTest({ debounceMs: 120, initialRefreshMs: 2500 });
  }
});

it("maps condition and combinator operators to distinct TeaCSS palette scopes", async () => {
  const { __getPaletteKeyForTest } = await import("./highlight");

  expect(__getPaletteKeyForTest("operator", (1 << 9) | (1 << 10))).toBe("operator.condition.teacss");
  expect(__getPaletteKeyForTest("operator", (1 << 6) | (1 << 10))).toBe("operator.combinator.teacss");
});
