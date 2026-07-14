import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { commands, type Disposable, type ExtensionContext, type LogOutputChannel, StatusBarAlignment, type StatusBarItem, window, workspace } from "vscode";
import { LanguageClient, type LanguageClientOptions, type ServerOptions, TransportKind } from "vscode-languageclient/node";
import { activateSyntaxHighlightDecorations } from "./highlight";

/**
 * Languages where TeaCSS utilities can appear. The server decides per file
 * whether it actually has anything to offer; this only scopes which documents
 * the client forwards.
 */
const DOCUMENT_SELECTOR = ["html", "vue", "svelte", "astro", "javascript", "javascriptreact", "typescript", "typescriptreact", "jsx", "tsx", "php", "css", "postcss", "scss", "sass", "less", "markdown", "mdx"].map((language) => ({ scheme: "file", language }));

let client: LanguageClient | undefined;
let syntaxHighlightDecorations: Disposable | undefined;
let output: LogOutputChannel | undefined;
let status: StatusBarItem | undefined;

function disposeSyntaxHighlightDecorations(): void {
  syntaxHighlightDecorations?.dispose();
  syntaxHighlightDecorations = undefined;
}

export async function activate(context: ExtensionContext): Promise<void> {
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
      disposeSyntaxHighlightDecorations();
      syntaxHighlightDecorations = activateSyntaxHighlightDecorations(client);
      window.showInformationMessage("TeaCSS: configuration reloaded");
    }),
    commands.registerCommand("teacss.restart", async () => {
      output?.appendLine("Restarting TeaCSS language server…");
      await stopClient();
      await startClient();
    }),
  );

  await startClient();
}

async function startClient(): Promise<void> {
  // The server is bundled next to this file as `dist/server.mjs`, so the packaged
  // extension is self-contained — nothing needs to be installed in the project.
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
      workspaceFolderPaths: workspace.workspaceFolders?.map((folder) => folder.uri.fsPath) ?? [],
    },
  };

  client = new LanguageClient("teacss", "TeaCSS", serverOptions, clientOptions);

  try {
    await client.start();
    disposeSyntaxHighlightDecorations();
    syntaxHighlightDecorations = activateSyntaxHighlightDecorations(client);
    if (status) {
      status.text = "$(check) TeaCSS";
      status.tooltip = "TeaCSS language server (running)";
    }
    output?.appendLine("✅ TeaCSS language server started");
  } catch (error) {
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
  await client?.stop();
  client = undefined;
}

export async function deactivate(): Promise<void> {
  await stopClient();
}
