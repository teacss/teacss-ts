import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { commands, type Disposable, type ExtensionContext, type LogOutputChannel, StatusBarAlignment, type StatusBarItem, window, workspace } from "vscode";
import { LanguageClient, type LanguageClientOptions, type ServerOptions, TransportKind } from "vscode-languageclient/node";
import { DOCUMENT_LANGUAGES } from "./document-languages";
import { activateSyntaxHighlightDecorations } from "./highlight";

/**
 * Languages where TeaCSS utilities can appear. The server decides per file
 * whether it actually has anything to offer; this only scopes which documents
 * the client forwards.
 */
const DOCUMENT_SELECTOR = DOCUMENT_LANGUAGES.map((language) => ({ scheme: "file", language }));

let client: LanguageClient | undefined;
let syntaxHighlightDecorations: Disposable | undefined;
let output: LogOutputChannel | undefined;
let status: StatusBarItem | undefined;
let clientLifecycle: Promise<void> = Promise.resolve();
let deactivating = false;

function disposeSyntaxHighlightDecorations(): void {
  syntaxHighlightDecorations?.dispose();
  syntaxHighlightDecorations = undefined;
}

function enqueueClientLifecycle(operation: () => Promise<void>): Promise<void> {
  const result = clientLifecycle.then(operation);
  clientLifecycle = result.catch(() => {});
  return result;
}

export async function activate(context: ExtensionContext): Promise<void> {
  deactivating = false;
  output = window.createOutputChannel("TeaCSS", { log: true });
  context.subscriptions.push(output);

  status = window.createStatusBarItem(StatusBarAlignment.Right, 200);
  status.text = "$(loading~spin) TeaCSS";
  status.tooltip = "TeaCSS language server";
  status.show();
  context.subscriptions.push(status);
  context.subscriptions.push({ dispose: disposeSyntaxHighlightDecorations });

  context.subscriptions.push(
    commands.registerCommand("teacss.reload", async () => {
      if (!client) return;
      output?.appendLine("Reloading TeaCSS configuration…");
      await client.sendRequest("teacss/reloadConfig");
      window.showInformationMessage("TeaCSS: configuration reloaded");
    }),
    commands.registerCommand("teacss.restart", async () => {
      if (deactivating) return;
      output?.appendLine("Restarting TeaCSS language server…");
      await enqueueClientLifecycle(async () => {
        await stopClient();
        await startClient();
      });
    }),
  );

  await enqueueClientLifecycle(startClient);
}

async function startClient(): Promise<void> {
  // The build emits `server.mjs` beside `extension.js` in `dist`, so the
  // packaged extension is self-contained.
  const serverModule = join(dirname(fileURLToPath(import.meta.url)), "server.mjs");

  const serverOptions: ServerOptions = {
    run: { module: serverModule, transport: TransportKind.ipc },
    debug: {
      module: serverModule,
      transport: TransportKind.ipc,
      options: { execArgv: ["--nolazy", "--inspect=6009"] },
    },
  };

  const clientOptions: LanguageClientOptions = {
    documentSelector: DOCUMENT_SELECTOR,
    outputChannel: output,
    // Server reads its config from the `teacss` section.
    synchronize: { configurationSection: "teacss" },
    initializationOptions: {
      semanticTokens: "overlay",
      workspaceFolderPaths: workspace.workspaceFolders?.map((folder) => folder.uri.fsPath) ?? [],
    },
  };

  const startingClient = new LanguageClient("teacss", "TeaCSS", serverOptions, clientOptions);
  client = startingClient;

  try {
    await startingClient.start();
    disposeSyntaxHighlightDecorations();
    syntaxHighlightDecorations = activateSyntaxHighlightDecorations(startingClient);
    if (status) {
      status.text = "$(check) TeaCSS";
      status.tooltip = "TeaCSS language server (running)";
    }
    output?.appendLine("✅ TeaCSS language server started");
  } catch (error) {
    if (client === startingClient) client = undefined;
    if (status) {
      status.text = "$(error) TeaCSS";
      status.tooltip = "TeaCSS language server failed to start";
    }
    output?.appendLine(`⚠️ Failed to start TeaCSS language server: ${String(error)}`);
    throw error;
  }
}

async function stopClient(): Promise<void> {
  disposeSyntaxHighlightDecorations();
  const runningClient = client;
  client = undefined;
  await runningClient?.stop();
}

export async function deactivate(): Promise<void> {
  deactivating = true;
  await enqueueClientLifecycle(stopClient);
}
