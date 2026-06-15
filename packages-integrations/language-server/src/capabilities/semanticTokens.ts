import type { TeacssLanguageService } from "@teacss/language-service";
import type { Connection, SemanticTokens, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";

const empty: SemanticTokens = { data: [] };

/**
 * Thin LSP adapter: forwards a `textDocument/semanticTokens/full` request to the
 * language service, which produces Master-CSS-style token highlighting.
 */
export function registerSemanticTokens(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined) {
  connection.languages.semanticTokens.on(async (params): Promise<SemanticTokens> => {
    const service = getService();
    if (!service) return empty;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return empty;

    return service.getSemanticTokens(doc);
  });
}
