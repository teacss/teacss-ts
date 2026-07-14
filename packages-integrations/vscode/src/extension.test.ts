import { expect, it, mock } from "bun:test";

// extension.ts imports the editor-only `vscode` module and the language client;
// mock both so we can unit-test the client wiring without a VS Code host.
const registered: string[] = [];
const commandHandlers = new Map<string, () => void | Promise<void>>();
const visibleTextEditors: any[] = [];
const decoratedColors = new Map<string, number>();
let started = false;
let serverModule = "";
let decorationTypes = 0;
let decorationApplications = 0;
let semanticRequests = 0;
let semanticResponses = [{ data: [] as number[] }];
let configurationHandler: ((event: { affectsConfiguration(section: string): boolean }) => void) | undefined;

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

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
    registerCommand: (id: string, handler: () => void | Promise<void>) => {
      registered.push(id);
      commandHandlers.set(id, handler);
      return {
        dispose() {
          if (commandHandlers.get(id) === handler) commandHandlers.delete(id);
        },
      };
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
    onDidChangeConfiguration: (handler: typeof configurationHandler) => {
      configurationHandler = handler;
      return {
        dispose() {
          if (configurationHandler === handler) configurationHandler = undefined;
        },
      };
    },
    onDidCloseTextDocument: () => ({ dispose() {} }),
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
  commandHandlers.clear();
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

it("keeps extension-owned subscriptions stable across reload and restart", async () => {
  const { __setSyntaxHighlightTimingsForTest } = await import("./highlight");
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  registered.length = 0;
  commandHandlers.clear();
  visibleTextEditors.length = 0;
  semanticRequests = 0;
  semanticResponses = [{ data: [] }, { data: [] }];

  __setSyntaxHighlightTimingsForTest({ debounceMs: 0, initialRefreshMs: 60_000 });
  await deactivate();
  try {
    await activate({ subscriptions } as any);
    const activatedSubscriptions = subscriptions.length;

    await commandHandlers.get("teacss.reload")?.();
    expect(subscriptions.length).toEqual(activatedSubscriptions);

    await commandHandlers.get("teacss.restart")?.();
    expect(subscriptions.length).toEqual(activatedSubscriptions);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
    __setSyntaxHighlightTimingsForTest({ debounceMs: 120, initialRefreshMs: 2500 });
  }
});

it("maps condition and combinator operators to distinct TeaCSS palette scopes", async () => {
  const { __getPaletteKeyForTest } = await import("./highlight");

  expect(__getPaletteKeyForTest("operator", (1 << 9) | (1 << 10))).toBe("operator.condition.teacss");
  expect(__getPaletteKeyForTest("operator", (1 << 6) | (1 << 10))).toBe("operator.combinator.teacss");
});

it("does not apply stale semantic tokens after a configuration refresh", async () => {
  const { __setSyntaxHighlightTimingsForTest, activateSyntaxHighlightDecorations } = await import("./highlight");
  const firstResponse = deferred<{ data: number[] }>();
  const thirdResponse = deferred<{ data: number[] }>();
  const appliedColors: string[] = [];
  const clearedColors: string[] = [];
  let requests = 0;
  const document = {
    languageId: "typescriptreact",
    uri: { scheme: "file", toString: () => "file:///demo/Stale.tsx" },
    version: 1,
  };
  visibleTextEditors.length = 0;
  visibleTextEditors.push({
    document,
    setDecorations(type: { color: string }, ranges: Range[]) {
      if (ranges.length) appliedColors.push(type.color);
      else clearedColors.push(type.color);
    },
  });
  const client = {
    sendRequest() {
      requests++;
      if (requests === 1) return firstResponse.promise;
      if (requests === 3) return thirdResponse.promise;
      return Promise.resolve({ data: [0, 0, 1, 2, 1 << 10] });
    },
  };
  __setSyntaxHighlightTimingsForTest({ debounceMs: 0, initialRefreshMs: 60_000 });
  const disposable = activateSyntaxHighlightDecorations(client as any);
  try {
    await waitFor(() => requests === 1);
    configurationHandler?.({ affectsConfiguration: (section) => section === "teacss" });
    await waitFor(() => requests === 2 && appliedColors.length === 1);

    firstResponse.resolve({ data: [0, 0, 1, 0, 1 << 10] });
    await firstResponse.promise;
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(appliedColors).toEqual(["#D2A3FF"]);

    configurationHandler?.({ affectsConfiguration: (section) => section === "teacss" });
    await waitFor(() => requests === 3);
    configurationHandler?.({ affectsConfiguration: (section) => section === "teacss" });
    await waitFor(() => requests === 4 && appliedColors.length === 2);

    thirdResponse.reject(new Error("stale request failed"));
    await thirdResponse.promise.catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(clearedColors).toEqual([]);
  } finally {
    disposable.dispose();
    __setSyntaxHighlightTimingsForTest({ debounceMs: 120, initialRefreshMs: 2500 });
    visibleTextEditors.length = 0;
  }
});
