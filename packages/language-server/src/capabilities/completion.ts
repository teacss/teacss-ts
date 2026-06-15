import type { TeacssLanguageService } from "@teacss/language-service";
import type { CompletionItem, CompletionParams, Connection, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";

/**
 * Thin LSP adapter: forwards completion + completion-resolve requests to the
 * language service. The service owns the autocomplete instances and their cache.
 */
export function registerCompletion(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined) {
  connection.onCompletion(async (params: CompletionParams) => {
    const service = getService();
    if (!service) return null;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return null;

    return service.getCompletions(doc, params.position);
  });

  connection.onCompletionResolve(async (item: CompletionItem) => {
    const service = getService();
    if (!service) return item;

    const doc = item.data?.uri ? documents.get(item.data.uri) : undefined;
    return service.resolveCompletion(item, doc);
  });
}
