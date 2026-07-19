import type { TeacssLanguageService } from "@teacss/language-service";
import type { ColorInformation, ColorPresentation, ColorPresentationParams, Connection, DocumentColorParams, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";

/** Thin LSP adapter: forwards document-color requests to the language service. */
export function registerColorProvider(connection: Connection, documents: TextDocuments<TextDocument>, getService: () => TeacssLanguageService | undefined) {
  connection.onDocumentColor(async (params: DocumentColorParams): Promise<ColorInformation[]> => {
    const service = getService();
    if (!service) return [];

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return [];

    return service.getDocumentColors(doc);
  });

  connection.onColorPresentation((params: ColorPresentationParams): ColorPresentation[] => {
    const service = getService();
    if (!service) return [];

    return service.getColorPresentations(params.color);
  });
}
