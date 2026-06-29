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
let semanticResponse = { data: [] as number[] };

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
      return semanticResponse;
    }
  },
}));

it("activate registers commands, starts the client, points at the bundled server, and decorates TeaCSS tokens with one request per document", async () => {
  const { activate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  semanticResponse = { data: [0, 0, 3, 0, 1 << 9] };
  const document = {
    languageId: "postcss",
    uri: { scheme: "file", toString: () => "file:///demo/index.css" },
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
      uri: { scheme: "file", toString: () => "file:///demo/index.css" },
    },
  });

  await activate({ subscriptions } as any);
  await new Promise((resolve) => setTimeout(resolve, 150));

  expect(registered).toContain("teacss.reload");
  expect(registered).toContain("teacss.restart");
  expect(started).toBe(true);
  expect(serverModule.endsWith("server.mjs")).toBe(true);
  expect(decorationTypes).toBeGreaterThan(0);
  expect(semanticRequests).toBe(1);
  expect(decorationApplications).toBe(2);
  expect(decoratedColors.get("#AFCEF6")).toBe(1);
});
