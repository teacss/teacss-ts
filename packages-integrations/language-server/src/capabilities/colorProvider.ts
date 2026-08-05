import type { TeacssLanguageService } from "@teacss/language-service";
import type { ColorInformation, ColorPresentation, ColorPresentationParams, Connection, DocumentColorParams, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { alreadyInitialized, type WaitUntilInitialized } from "./initialization";

/** Thin LSP adapter: forwards document-color requests to the language service. */
export function registerColorProvider(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined, waitUntilInitialized: WaitUntilInitialized = alreadyInitialized) {
  connection.onDocumentColor(async (params: DocumentColorParams): Promise<ColorInformation[]> => {
    await waitUntilInitialized();
    const service = getService();
    if (!service) return [];

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return [];

    return service.getDocumentColors(doc);
  });

  connection.onColorPresentation(async (params: ColorPresentationParams): Promise<ColorPresentation[]> => {
    await waitUntilInitialized();
    const service = getService();
    if (!service) return [];

    const doc = documents.get(params.textDocument.uri);
    // The presentation range covers the whole matched token, so the service
    // needs its text to build a token-preserving edit.
    const tokenText = doc ? doc.getText(params.range) : undefined;
    return service.getColorPresentations(params.color, params.range, tokenText);
  });
}
