import type { TeacssLanguageService } from "@teacss/language-service";
import type { Connection, SemanticTokens, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { alreadyInitialized, type WaitUntilInitialized } from "./initialization";

const empty: SemanticTokens = { data: [] };

/**
 * Thin LSP adapter: forwards a `textDocument/semanticTokens/full` request to the
 * language service, which produces TeaCSS token-part highlighting.
 */
export function registerSemanticTokens(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined, waitUntilInitialized: WaitUntilInitialized = alreadyInitialized) {
  connection.languages.semanticTokens.on(async (params): Promise<SemanticTokens> => {
    await waitUntilInitialized();
    const service = getService();
    if (!service) return empty;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return empty;

    return service.getSemanticTokens(doc);
  });
}
