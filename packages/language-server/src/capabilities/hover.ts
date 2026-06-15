import type { TeacssLanguageService } from "@teacss/language-service";
import type { Connection, Hover, HoverParams, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";

/** Thin LSP adapter: forwards `textDocument/hover` to the language service. */
export function registerHover(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined) {
  connection.onHover(async (params: HoverParams): Promise<Hover | null> => {
    const service = getService();
    if (!service) return null;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return null;

    return service.getHover(doc, params.position);
  });
}
