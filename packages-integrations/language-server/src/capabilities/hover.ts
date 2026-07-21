import type { TeacssLanguageService } from "@teacss/language-service";
import type { Connection, Hover, HoverParams, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { alreadyInitialized, type WaitUntilInitialized } from "./initialization";

/** Thin LSP adapter: forwards `textDocument/hover` to the language service. */
export function registerHover(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined, waitUntilInitialized: WaitUntilInitialized = alreadyInitialized) {
  connection.onHover(async (params: HoverParams): Promise<Hover | null> => {
    await waitUntilInitialized();
    const service = getService();
    if (!service) return null;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return null;

    return service.getHover(doc, params.position);
  });
}
