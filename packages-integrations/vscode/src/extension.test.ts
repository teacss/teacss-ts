import { expect, it, mock } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import manifest from "../package.json";
import { DOCUMENT_LANGUAGES } from "./document-languages";

const darkPalette = manifest.contributes.configurationDefaults["editor.semanticTokenColorCustomizations"].rules;
const demoRoot = path.resolve(import.meta.dir, "../demo");
const registered: string[] = [];
const commandHandlers = new Map<string, () => void | Promise<void>>();
const requests: string[] = [];
const outputLines: string[] = [];
const informationMessages: string[] = [];
const visibleTextEditors: any[] = [];
const openDocuments: any[] = [];
const fileWatcherCreateHandlers = new Set<(uri: any) => void>();
const fileWatcherChangeHandlers = new Set<(uri: any) => void>();
const fileWatcherDeleteHandlers = new Set<(uri: any) => void>();
const workspaceFolder = { uri: { scheme: "file", fsPath: demoRoot, toString: () => `file://${workspaceFolder.uri.fsPath}` } };
let clientOptions: any;
let serverModule = "";
let starts = 0;
let stops = 0;
let startFailures: Error[] = [];
let startDelays: Promise<void>[] = [];
let stopDelays: Promise<void>[] = [];
let invalidStops = 0;
const runningClients = new Set<object>();
const notificationHandlers = new Map<string, () => void>();
let configurationHandler: ((event: { affectsConfiguration(section: string): boolean }) => void) | undefined;
let visibleEditorsHandler: (() => void) | undefined;
let openDocumentHandler: ((document: any) => void) | undefined;
let closeDocumentHandler: ((document: any) => void) | undefined;
let workspaceFoldersHandler: (() => void) | undefined;
let semanticResponses: { data: number[] }[] = [];
let configuredRoot: string | string[] | null = null;
let syntaxHighlightEnabled = true;
let decorationFailures = 0;
let projectStatusResponse: any;
let statusBar: any;
let classNameEdits: any[] = [];
let appliedWorkspaceEdits: any[] = [];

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

class RelativePattern {
  constructor(
    readonly base: string,
    readonly pattern: string,
  ) {}
}

class WorkspaceEdit {
  readonly replacements: any[] = [];
  replace(uri: any, range: any, newText: string) {
    this.replacements.push({ uri, range, newText });
  }
}

const activeFileWatchers = new Set<RelativePattern>();

function fileWatcher(pattern: RelativePattern) {
  activeFileWatchers.add(pattern);
  return {
    onDidCreate(handler: (uri: any) => void) {
      fileWatcherCreateHandlers.add(handler);
      return { dispose: () => fileWatcherCreateHandlers.delete(handler) };
    },
    onDidChange(handler: (uri: any) => void) {
      fileWatcherChangeHandlers.add(handler);
      return { dispose: () => fileWatcherChangeHandlers.delete(handler) };
    },
    onDidDelete(handler: (uri: any) => void) {
      fileWatcherDeleteHandlers.add(handler);
      return { dispose: () => fileWatcherDeleteHandlers.delete(handler) };
    },
    dispose() {
      activeFileWatchers.delete(pattern);
    },
  };
}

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
  expect(predicate()).toEqual(true);
}

mock.module("vscode", () => ({
  ColorThemeKind: { Light: 1, Dark: 2, HighContrast: 3, HighContrastLight: 4 },
  Position,
  Range,
  RelativePattern,
  WorkspaceEdit,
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
    get activeTextEditor() {
      return visibleTextEditors[0];
    },
    activeColorTheme: { kind: 2 },
    createOutputChannel: () => ({
      appendLine(line: string) {
        outputLines.push(line);
      },
      dispose() {},
    }),
    createStatusBarItem: () => (statusBar = { show() {}, dispose() {}, text: "", tooltip: "", command: undefined }),
    createTextEditorDecorationType: (options: { color: string }) => {
      if (decorationFailures) {
        decorationFailures--;
        throw new Error("decoration setup failed");
      }
      return { color: options.color, dispose() {} };
    },
    onDidChangeActiveColorTheme: () => ({ dispose() {} }),
    onDidChangeVisibleTextEditors: (handler: typeof visibleEditorsHandler) => {
      visibleEditorsHandler = handler;
      return {
        dispose() {
          if (visibleEditorsHandler === handler) visibleEditorsHandler = undefined;
        },
      };
    },
    showInformationMessage: (message: string) => informationMessages.push(message),
    visibleTextEditors,
  },
  workspace: {
    applyEdit: async (edit: WorkspaceEdit) => {
      appliedWorkspaceEdits.push(edit);
      return true;
    },
    createFileSystemWatcher: (pattern: RelativePattern) => fileWatcher(pattern),
    getConfiguration: () => ({
      get: (key: string, fallback: unknown) => {
        if (key === "root") return configuredRoot;
        if (key === "syntaxHighlight") return syntaxHighlightEnabled;
        return fallback;
      },
    }),
    onDidChangeConfiguration: (handler: typeof configurationHandler) => {
      configurationHandler = handler;
      return {
        dispose() {
          if (configurationHandler === handler) configurationHandler = undefined;
        },
      };
    },
    onDidChangeWorkspaceFolders: (handler: typeof workspaceFoldersHandler) => {
      workspaceFoldersHandler = handler;
      return {
        dispose() {
          if (workspaceFoldersHandler === handler) workspaceFoldersHandler = undefined;
        },
      };
    },
    onDidChangeTextDocument: () => ({ dispose() {} }),
    onDidCloseTextDocument: (handler: typeof closeDocumentHandler) => {
      closeDocumentHandler = handler;
      return {
        dispose() {
          if (closeDocumentHandler === handler) closeDocumentHandler = undefined;
        },
      };
    },
    onDidOpenTextDocument: (handler: typeof openDocumentHandler) => {
      openDocumentHandler = handler;
      return {
        dispose() {
          if (openDocumentHandler === handler) openDocumentHandler = undefined;
        },
      };
    },
    textDocuments: openDocuments,
    workspaceFolders: [workspaceFolder],
  },
}));

mock.module("vscode-languageclient/node", () => ({
  TransportKind: { ipc: 1 },
  LanguageClient: class {
    private state: "initial" | "starting" | "running" | "failed" | "stopping" | "stopped" = "initial";

    constructor(_id: string, _name: string, serverOptions: any, options: any) {
      serverModule = serverOptions.run.module;
      clientOptions = options;
    }
    async start() {
      starts++;
      this.state = "starting";
      await startDelays.shift();
      const failure = startFailures.shift();
      if (failure) {
        this.state = "failed";
        throw failure;
      }
      this.state = "running";
      runningClients.add(this);
    }
    async stop() {
      stops++;
      if (this.state !== "running") {
        invalidStops++;
        throw new Error(`Cannot stop a client while it is ${this.state}`);
      }
      this.state = "stopping";
      await stopDelays.shift();
      this.state = "stopped";
      runningClients.delete(this);
    }
    async sendRequest(method: string) {
      requests.push(method);
      if (method === "textDocument/semanticTokens/full") return semanticResponses.shift() ?? { data: [] };
      if (method === "teacss/projectStatus") return projectStatusResponse;
      if (method === "teacss/normalizeClasses") return classNameEdits;
    }
    onNotification(method: string, handler: () => void) {
      notificationHandlers.set(method, handler);
      return {
        dispose() {
          if (notificationHandlers.get(method) === handler) notificationHandlers.delete(method);
        },
      };
    }
  },
}));

function resetState() {
  registered.length = 0;
  commandHandlers.clear();
  requests.length = 0;
  outputLines.length = 0;
  informationMessages.length = 0;
  clientOptions = undefined;
  serverModule = "";
  starts = 0;
  stops = 0;
  notificationHandlers.clear();
  visibleTextEditors.length = 0;
  openDocuments.length = 0;
  fileWatcherCreateHandlers.clear();
  fileWatcherChangeHandlers.clear();
  fileWatcherDeleteHandlers.clear();
  activeFileWatchers.clear();
  configurationHandler = undefined;
  visibleEditorsHandler = undefined;
  openDocumentHandler = undefined;
  closeDocumentHandler = undefined;
  workspaceFoldersHandler = undefined;
  semanticResponses = [];
  configuredRoot = null;
  syntaxHighlightEnabled = true;
  decorationFailures = 0;
  projectStatusResponse = undefined;
  statusBar = undefined;
  classNameEdits = [];
  appliedWorkspaceEdits = [];
  workspaceFolder.uri.fsPath = demoRoot;
  startFailures = [];
  startDelays = [];
  stopDelays = [];
  invalidStops = 0;
  runningClients.clear();
}

it("keeps the language client idle when the workspace has no TeaCSS entry", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  workspaceFolder.uri.fsPath = "/workspace/no-teacss";

  try {
    await activate({ subscriptions } as any);

    expect(registered).toEqual(["teacss.reload", "teacss.restart", "teacss.showProjectStatus", "teacss.normalizeClasses"]);
    expect(starts).toEqual(0);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("starts for an explicit root even when automatic entry detection is empty", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  workspaceFolder.uri.fsPath = "/workspace/no-teacss";
  configuredRoot = "/workspace/configured";

  try {
    await activate({ subscriptions } as any);

    expect(starts).toEqual(1);
    expect(clientOptions.initializationOptions.root).toEqual("/workspace/configured");
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("starts once when a conventional entry is created after idle activation", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  const directory = await mkdtemp(path.join(os.tmpdir(), "teacss-vscode-lazy-"));
  await deactivate();
  resetState();
  workspaceFolder.uri.fsPath = directory;

  try {
    await activate({ subscriptions } as any);
    expect(starts).toEqual(0);

    const entry = path.join(directory, "index.css");
    await writeFile(entry, "@teacss;\n");
    for (const handler of [...fileWatcherCreateHandlers]) handler({ fsPath: entry });
    await waitFor(() => starts === 1);

    for (const handler of [...fileWatcherChangeHandlers]) handler({ fsPath: entry });
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(starts).toEqual(1);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
    await rm(directory, { recursive: true, force: true });
  }
});

it("stops watching a workspace folder after it is removed", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  const removedDirectory = await mkdtemp(path.join(os.tmpdir(), "teacss-vscode-removed-"));
  const currentDirectory = await mkdtemp(path.join(os.tmpdir(), "teacss-vscode-current-"));
  await deactivate();
  resetState();
  workspaceFolder.uri.fsPath = removedDirectory;

  try {
    await activate({ subscriptions } as any);
    workspaceFolder.uri.fsPath = currentDirectory;
    workspaceFoldersHandler?.();

    const removedEntry = path.join(removedDirectory, "index.css");
    await writeFile(removedEntry, "@teacss;\n");
    for (const handler of [...fileWatcherCreateHandlers]) handler({ fsPath: removedEntry });
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(starts).toEqual(0);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
    await rm(removedDirectory, { recursive: true, force: true });
    await rm(currentDirectory, { recursive: true, force: true });
  }
});

it("releases nested discovery watchers when their document closes", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  const directory = await mkdtemp(path.join(os.tmpdir(), "teacss-vscode-close-"));
  const file = path.join(directory, "packages", "app", "App.tsx");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, '<div className="p:4" />\n');
  const document = {
    languageId: "typescriptreact",
    uri: { scheme: "file", fsPath: file, toString: () => `file://${file}` },
  };
  await deactivate();
  resetState();
  workspaceFolder.uri.fsPath = directory;

  try {
    await activate({ subscriptions } as any);
    expect(activeFileWatchers.size).toEqual(2);

    openDocumentHandler?.(document);
    expect(activeFileWatchers.size).toEqual(6);

    closeDocumentHandler?.(document);
    expect(activeFileWatchers.size).toEqual(2);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
    await rm(directory, { recursive: true, force: true });
  }
});

it("watches a missing package override and starts when its custom entry appears", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  const directory = await mkdtemp(path.join(os.tmpdir(), "teacss-vscode-custom-"));
  const customEntry = path.join(directory, "styles", "[tea].css");
  await writeFile(path.join(directory, "package.json"), JSON.stringify({ teacss: { entry: "styles/[tea].css" } }));
  await deactivate();
  resetState();
  workspaceFolder.uri.fsPath = directory;

  try {
    await activate({ subscriptions } as any);
    expect(starts).toEqual(0);
    expect([...activeFileWatchers].some((watcher) => watcher.base === directory && watcher.pattern === "styles/[[]tea[]].css")).toEqual(true);

    await mkdir(path.dirname(customEntry), { recursive: true });
    await writeFile(customEntry, "/* package overrides do not require a directive */\n");
    for (const handler of [...fileWatcherCreateHandlers]) handler({ fsPath: customEntry });
    await waitFor(() => starts === 1);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
    await rm(directory, { recursive: true, force: true });
  }
});

it("forces a language-client start when Restart is run in an idle workspace", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  workspaceFolder.uri.fsPath = "/workspace/no-teacss";

  try {
    await activate({ subscriptions } as any);
    await commandHandlers.get("teacss.restart")?.();

    expect({ starts, stops }).toEqual({ starts: 1, stops: 0 });
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("starts one language client with overlay semantic tokens for supported documents", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();

  try {
    await activate({ subscriptions } as any);

    expect(registered).toEqual(["teacss.reload", "teacss.restart", "teacss.showProjectStatus", "teacss.normalizeClasses"]);
    expect(starts).toEqual(1);
    expect(serverModule.endsWith("server.mjs")).toEqual(true);
    expect(clientOptions.documentSelector).toEqual(DOCUMENT_LANGUAGES.map((language) => ({ scheme: "file", language })));
    expect(clientOptions.initializationOptions).toEqual({ semanticTokens: "overlay", workspaceFolderPaths: [demoRoot], root: null });
    expect([...notificationHandlers.keys()]).toEqual(["teacss/semanticTokens/refresh"]);
    expect(requests).toEqual([]);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("shows resolved project facts from the clickable status bar command", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  visibleTextEditors.push({ document: { uri: { toString: () => "file:///demo/App.tsx" } }, setDecorations() {} });
  projectStatusResponse = {
    root: "/demo",
    entry: "/demo/index.css",
    presets: ["@teacss/preset-standard"],
    sources: ["./src/**/*.tsx"],
    activeFileCovered: true,
    matchedCount: 2,
    unmatchedCount: 1,
    rules: 800,
    shortcuts: 10,
    issues: [],
  };

  try {
    await activate({ subscriptions } as any);
    expect(statusBar.command).toEqual("teacss.showProjectStatus");
    await commandHandlers.get("teacss.showProjectStatus")?.();

    expect(requests.includes("teacss/projectStatus")).toEqual(true);
    expect(informationMessages.at(-1)).toEqual("TeaCSS: project ready · 2 matched · 1 unmatched");
    expect(outputLines.some((line) => line.includes("Entry: /demo/index.css"))).toEqual(true);
    expect(statusBar.tooltip).toContain("/demo/index.css");
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("applies canonical class ordering from the language service", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  const uri = { toString: () => "file:///demo/App.tsx" };
  visibleTextEditors.push({ document: { uri }, setDecorations() {} });
  classNameEdits = [{ range: { start: { line: 0, character: 12 }, end: { line: 0, character: 25 } }, newText: "p:4 d:flex" }];

  try {
    await activate({ subscriptions } as any);
    await commandHandlers.get("teacss.normalizeClasses")?.();

    expect(requests.includes("teacss/normalizeClasses")).toEqual(true);
    expect(appliedWorkspaceEdits[0].replacements).toEqual([{ uri, range: new Range(new Position(0, 12), new Position(0, 25)), newText: "p:4 d:flex" }]);
    expect(informationMessages.at(-1)).toEqual("TeaCSS: normalized 1 class value");
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("keeps extension-owned subscriptions stable across reload and restart", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();

  try {
    await activate({ subscriptions } as any);
    const activatedSubscriptions = subscriptions.length;

    await commandHandlers.get("teacss.reload")?.();
    expect(requests).toEqual(["teacss/reloadConfig"]);
    expect(subscriptions.length).toEqual(activatedSubscriptions);

    await commandHandlers.get("teacss.restart")?.();
    expect(starts).toEqual(2);
    expect(stops).toEqual(1);
    expect(subscriptions.length).toEqual(activatedSubscriptions);
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("recovers through Restart after the initial client fails to start", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  startFailures = [new Error("start failed")];

  try {
    let activationError = "";
    try {
      await activate({ subscriptions } as any);
    } catch (error) {
      activationError = error instanceof Error ? error.message : String(error);
    }
    expect(activationError).toEqual("start failed");
    await commandHandlers.get("teacss.restart")?.();

    expect({ starts, stops }).toEqual({ starts: 2, stops: 0 });
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("stops an already-started client when highlight setup fails", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  decorationFailures = 1;

  try {
    await expect(activate({ subscriptions } as any)).rejects.toThrow("decoration setup failed");
    expect({ starts, stops, runningClients: runningClients.size }).toEqual({ starts: 1, stops: 1, runningClients: 0 });

    await commandHandlers.get("teacss.restart")?.();
    expect({ starts, stops, runningClients: runningClients.size }).toEqual({ starts: 2, stops: 1, runningClients: 1 });
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("serializes concurrent Restart commands without orphaning a client", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  const firstStop = deferred<void>();
  await deactivate();
  resetState();

  try {
    await activate({ subscriptions } as any);
    stopDelays = [firstStop.promise];
    const first = commandHandlers.get("teacss.restart")?.();
    await waitFor(() => stops === 1);
    const second = commandHandlers.get("teacss.restart")?.();
    await new Promise((resolve) => setTimeout(resolve, 10));
    firstStop.resolve();
    await Promise.all([first, second]);

    expect({ starts, stops }).toEqual({ starts: 3, stops: 2 });
  } finally {
    firstStop.resolve();
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("serializes Restart with the initial client start without orphaning a client", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  const firstStart = deferred<void>();
  await deactivate();
  resetState();
  startDelays = [firstStart.promise];
  const activation = activate({ subscriptions } as any);
  let restart = Promise.resolve();

  try {
    await waitFor(() => starts === 1 && commandHandlers.has("teacss.restart"));
    restart = Promise.resolve(commandHandlers.get("teacss.restart")?.());
    const restartResult = restart.then(
      () => undefined,
      (error) => error,
    );
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect({ starts, stops, invalidStops }).toEqual({ starts: 1, stops: 0, invalidStops: 0 });

    firstStart.resolve();
    await activation;
    expect(await restartResult).toEqual(undefined);
    await commandHandlers.get("teacss.reload")?.();
    expect(requests).toEqual(["teacss/reloadConfig"]);

    await deactivate();
    expect({ starts, stops, invalidStops, runningClients: runningClients.size }).toEqual({ starts: 2, stops: 2, invalidStops: 0, runningClients: 0 });
  } finally {
    firstStart.resolve();
    await Promise.allSettled([activation, restart]);
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("does not start a new client after deactivation begins", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  const finalStop = deferred<void>();
  await deactivate();
  resetState();

  try {
    await activate({ subscriptions } as any);
    stopDelays = [finalStop.promise];
    const deactivation = deactivate();
    await waitFor(() => stops === 1);

    await commandHandlers.get("teacss.restart")?.();
    expect({ starts, stops, invalidStops }).toEqual({ starts: 1, stops: 1, invalidStops: 0 });

    finalStop.resolve();
    await deactivation;
    expect(runningClients.size).toEqual(0);
  } finally {
    finalStop.resolve();
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
  }
});

it("retries an initial empty overlay result and refreshes it on server notification", async () => {
  const { __setSyntaxHighlightTimingsForTest } = await import("./highlight");
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();
  const decoratedColors = new Map<string, number>();
  const document = {
    languageId: "typescriptreact",
    uri: { scheme: "file", toString: () => "file:///demo/App.tsx" },
    version: 1,
  };
  visibleTextEditors.push({
    document,
    setDecorations(type: { color: string }, ranges: Range[]) {
      decoratedColors.set(type.color, ranges.length);
    },
  });
  semanticResponses = [{ data: [] }, { data: [0, 0, 3, 0, 1 << 10] }, { data: [0, 0, 3, 2, 1 << 10] }];
  __setSyntaxHighlightTimingsForTest({ debounceMs: 0, initialRetryMs: 0 });

  try {
    await activate({ subscriptions } as any);
    await waitFor(() => requests.filter((method) => method === "textDocument/semanticTokens/full").length === 2);
    expect(decoratedColors.get(darkPalette["property.teacss"])).toEqual(1);

    notificationHandlers.get("teacss/semanticTokens/refresh")?.();
    await waitFor(() => requests.filter((method) => method === "textDocument/semanticTokens/full").length === 3);
    expect({ property: decoratedColors.get(darkPalette["property.teacss"]), keyword: decoratedColors.get(darkPalette["keyword.teacss"]) }).toEqual({ property: 0, keyword: 1 });
  } finally {
    await deactivate();
    for (const subscription of subscriptions) subscription.dispose();
    __setSyntaxHighlightTimingsForTest({ debounceMs: 120, initialRetryMs: 2500 });
    resetState();
  }
});

it("maps condition and combinator operators to distinct decoration colors", async () => {
  const { __getPaletteKeyForTest } = await import("./highlight");

  expect(__getPaletteKeyForTest("operator", (1 << 9) | (1 << 10))).toEqual("operator.condition.teacss");
  expect(__getPaletteKeyForTest("operator", (1 << 6) | (1 << 10))).toEqual("operator.combinator.teacss");
});

it("does not apply stale overlay results after a configuration refresh", async () => {
  const { __setSyntaxHighlightTimingsForTest, activateSyntaxHighlightDecorations } = await import("./highlight");
  resetState();
  const firstResponse = deferred<{ data: number[] }>();
  const appliedColors: string[] = [];
  let requestCount = 0;
  const document = {
    languageId: "typescriptreact",
    uri: { scheme: "file", toString: () => "file:///demo/Stale.tsx" },
    version: 1,
  };
  visibleTextEditors.push({
    document,
    setDecorations(type: { color: string }, ranges: Range[]) {
      if (ranges.length) appliedColors.push(type.color);
    },
  });
  const client = {
    sendRequest() {
      requestCount++;
      if (requestCount === 1) return firstResponse.promise;
      return Promise.resolve({ data: [0, 0, 1, 2, 1 << 10] });
    },
    onNotification() {
      return { dispose() {} };
    },
  };
  __setSyntaxHighlightTimingsForTest({ debounceMs: 0, initialRetryMs: 60_000 });
  const disposable = activateSyntaxHighlightDecorations(client as any);

  try {
    await waitFor(() => requestCount === 1);
    configurationHandler?.({ affectsConfiguration: (section) => section === "teacss.autocomplete.maxItems" });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(requestCount).toEqual(1);

    configurationHandler?.({ affectsConfiguration: (section) => section === "teacss.syntaxHighlight" });
    await waitFor(() => requestCount === 2 && appliedColors.length === 1);

    firstResponse.resolve({ data: [0, 0, 1, 0, 1 << 10] });
    await firstResponse.promise;
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(appliedColors).toEqual([darkPalette["keyword.teacss"]]);
  } finally {
    disposable.dispose();
    __setSyntaxHighlightTimingsForTest({ debounceMs: 120, initialRetryMs: 2500 });
    resetState();
  }
});

it("clears decorations when an editor hides before its token cache refreshes", async () => {
  const { __setSyntaxHighlightTimingsForTest, activateSyntaxHighlightDecorations } = await import("./highlight");
  resetState();
  const decoratedColors = new Map<string, number>();
  const responses = [{ data: [0, 0, 1, 0, 1 << 10, 0, 2, 1, 2, 1 << 10] }, { data: [0, 0, 1, 0, 1 << 10] }];
  const document = {
    languageId: "typescriptreact",
    uri: { scheme: "file", toString: () => "file:///demo/Hidden.tsx" },
    version: 1,
  };
  const editor = {
    document,
    setDecorations(type: { color: string }, ranges: Range[]) {
      decoratedColors.set(type.color, ranges.length);
    },
  };
  let refresh: (() => void) | undefined;
  const client = {
    sendRequest() {
      return Promise.resolve(responses.shift() ?? { data: [] });
    },
    onNotification(_method: string, handler: () => void) {
      refresh = handler;
      return { dispose() {} };
    },
  };
  visibleTextEditors.push(editor);
  __setSyntaxHighlightTimingsForTest({ debounceMs: 0, initialRetryMs: 60_000 });
  const disposable = activateSyntaxHighlightDecorations(client as any);

  try {
    await waitFor(() => decoratedColors.get(darkPalette["property.teacss"]) === 1 && decoratedColors.get(darkPalette["keyword.teacss"]) === 1);
    visibleTextEditors.length = 0;
    visibleEditorsHandler?.();
    refresh?.();
    visibleTextEditors.push(editor);
    visibleEditorsHandler?.();
    await waitFor(() => decoratedColors.get(darkPalette["property.teacss"]) === 1 && decoratedColors.get(darkPalette["keyword.teacss"]) === 0);

    expect({ property: decoratedColors.get(darkPalette["property.teacss"]), keyword: decoratedColors.get(darkPalette["keyword.teacss"]) }).toEqual({ property: 1, keyword: 0 });
  } finally {
    disposable.dispose();
    __setSyntaxHighlightTimingsForTest({ debounceMs: 120, initialRetryMs: 2500 });
    resetState();
  }
});
