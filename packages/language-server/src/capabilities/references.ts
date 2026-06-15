import type { TeacssLanguageService } from "@teacss/language-service";
import type { Connection, Location, ReferenceParams, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";

/** Thin LSP adapter: forwards `textDocument/references` to the language service. */
export function registerReferences(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined) {
  connection.onReferences(async (params: ReferenceParams): Promise<Location[] | null> => {
    const service = getService();
    if (!service) return null;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return null;

    return service.getReferences(doc, params.position);
  });
}
