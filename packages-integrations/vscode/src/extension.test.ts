import { expect, it, mock } from "bun:test";

// extension.ts imports the editor-only `vscode` module and the language client;
// mock both so we can unit-test the client wiring without a VS Code host.
const registered: string[] = [];
let started = false;
let serverModule = "";

mock.module("vscode", () => ({
  StatusBarAlignment: { Right: 2 },
  commands: {
    registerCommand: (id: string) => {
      registered.push(id);
      return { dispose() {} };
    },
  },
  window: {
    createOutputChannel: () => ({ appendLine() {}, dispose() {} }),
    createStatusBarItem: () => ({ show() {}, dispose() {}, text: "", tooltip: "" }),
    showInformationMessage: () => {},
  },
  workspace: { workspaceFolders: [] },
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
    async sendRequest() {}
  },
}));

it("activate registers commands, starts the client, and points at the bundled server", async () => {
  const { activate } = await import("./extension");
  const subscriptions: Array<{ dispose(): void }> = [];

  await activate({ subscriptions } as any);

  expect(registered).toContain("teacss.reload");
  expect(registered).toContain("teacss.restart");
  expect(started).toBe(true);
  expect(serverModule.endsWith("server.mjs")).toBe(true);
});
