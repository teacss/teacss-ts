import type { Disposable, LogOutputChannel } from "vscode";
import { LanguageClient, type LanguageClientOptions, type ServerOptions, TransportKind } from "vscode-languageclient/node";
import { DOCUMENT_LANGUAGES } from "./document-languages";
import { activateSyntaxHighlightDecorations } from "./highlight";

const documentSelector = DOCUMENT_LANGUAGES.map((language) => ({ scheme: "file", language }));

export interface ClientRuntimeOptions {
  output?: LogOutputChannel;
  root: string | string[] | null;
  serverModule: string;
  workspaceFolderPaths: string[];
}

export function createLanguageClient(options: ClientRuntimeOptions): LanguageClient {
  const serverOptions: ServerOptions = {
    run: { module: options.serverModule, transport: TransportKind.ipc },
    debug: {
      module: options.serverModule,
      transport: TransportKind.ipc,
      options: { execArgv: ["--nolazy", "--inspect=6009"] },
    },
  };

  const clientOptions: LanguageClientOptions = {
    documentSelector,
    outputChannel: options.output,
    synchronize: { configurationSection: "teacss" },
    initializationOptions: {
      semanticTokens: "overlay",
      workspaceFolderPaths: options.workspaceFolderPaths,
      root: options.root,
    },
  };

  return new LanguageClient("teacss", "TeaCSS", serverOptions, clientOptions);
}

export function activateClientHighlighting(client: LanguageClient): Disposable {
  return activateSyntaxHighlightDecorations(client);
}
