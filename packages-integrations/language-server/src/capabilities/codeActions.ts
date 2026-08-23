import type { TeacssLanguageService } from "@teacss/language-service";
import type { CodeAction, CodeActionParams, Connection, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { alreadyInitialized, type WaitUntilInitialized } from "./initialization";

/** Thin LSP adapter for TeaCSS diagnostic quick fixes. */
export function registerCodeActions(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined, waitUntilInitialized: WaitUntilInitialized = alreadyInitialized) {
  connection.onCodeAction(async (params: CodeActionParams): Promise<CodeAction[]> => {
    await waitUntilInitialized();
    const service = getService();
    const doc = documents.get(params.textDocument.uri);
    if (!service || !doc) return [];
    return service.getCodeActions(doc, params.context.diagnostics);
  });
}
