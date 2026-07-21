import { expect, it, mock } from "bun:test";
import { DOCUMENT_LANGUAGES } from "./document-languages";

const registered: string[] = [];
const commandHandlers = new Map<string, () => void | Promise<void>>();
const requests: string[] = [];
let clientOptions: any;
let serverModule = "";
let starts = 0;
let stops = 0;

mock.module("vscode", () => ({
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
    createOutputChannel: () => ({ appendLine() {}, dispose() {} }),
    createStatusBarItem: () => ({ show() {}, dispose() {}, text: "", tooltip: "" }),
    showInformationMessage: () => {},
  },
  workspace: {
    workspaceFolders: [{ uri: { fsPath: "/workspace/app" } }],
  },
}));

mock.module("vscode-languageclient/node", () => ({
  TransportKind: { ipc: 1 },
  LanguageClient: class {
    constructor(_id: string, _name: string, serverOptions: any, options: any) {
      serverModule = serverOptions.run.module;
      clientOptions = options;
    }
    async start() {
      starts++;
    }
    async stop() {
      stops++;
    }
    async sendRequest(method: string) {
      requests.push(method);
    }
  },
}));

function resetState() {
  registered.length = 0;
  commandHandlers.clear();
  requests.length = 0;
  clientOptions = undefined;
  serverModule = "";
  starts = 0;
  stops = 0;
}

it("starts one native language client for the supported document languages", async () => {
  const { activate, deactivate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];
  await deactivate();
  resetState();

  try {
    await activate({ subscriptions } as any);

    expect(registered).toEqual(["teacss.reload", "teacss.restart"]);
    expect(starts).toEqual(1);
    expect(serverModule.endsWith("server.mjs")).toEqual(true);
    expect(clientOptions.documentSelector).toEqual(DOCUMENT_LANGUAGES.map((language) => ({ scheme: "file", language })));
    expect(clientOptions.initializationOptions).toEqual({ workspaceFolderPaths: ["/workspace/app"] });
    expect(requests).toEqual([]);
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
