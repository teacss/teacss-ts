import type { Connection, Location, ReferenceParams, TextDocuments } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { getMatchedPositionsFromDoc } from "@teacss/language-service";
import type { ContextManager } from "@teacss/language-service";
import type { ServerSettings } from "@teacss/language-service";

export function registerReferences(connection: Connection, documents: TextDocuments<TextDocument>, getContextManager: () => ContextManager | undefined, _getSettings: () => ServerSettings) {
  connection.onReferences(async (params: ReferenceParams): Promise<Location[] | null> => {
    const contextManager = getContextManager();
    if (!contextManager) return null;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return null;

    const id = uriToFsPath(params.textDocument.uri);
    const code = doc.getText();
    const ctx = await contextManager.resolveClosestContext(code, id);
    if (!ctx?.filter(code, id)) return null;

    const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id);
    const offset = doc.offsetAt(params.position);
    const matched = positions.find((i) => i[0] <= offset && i[1] >= offset);

    if (!matched?.[2]) return null;

    const name = matched[2];

    // The generator may expose a parse cache used here for alias resolution; its
    // exact shape is internal, so treat entries loosely.
    // @ts-expect-error optional generator cache
    const cacheMap = (ctx.generator.cache || ctx.generator._cache || new Map()) as Map<string, any[] | undefined>;
    const target = cacheMap.get(name);

    if (!target) {
      return positions
        .filter((i) => i[2] === name)
        .map((i) => ({
          uri: params.textDocument.uri,
          range: {
            start: doc.positionAt(i[0]),
            end: doc.positionAt(i[1]),
          },
        }));
    }

    // Find all names that match the record (alias)
    const names = new Set([
      name,
      ...[...cacheMap.entries()]
        .filter(([_, utils]) => {
          if (!utils) return false;
          if (utils.length !== target.length) return false;
          return utils.every((item, index) => item[2] === target[index][2]);
        })
        .map((i) => i[0]),
    ]);

    return positions
      .filter((i) => names.has(i[2]))
      .map((i) => ({
        uri: params.textDocument.uri,
        range: {
          start: doc.positionAt(i[0]),
          end: doc.positionAt(i[1]),
        },
      }));
  });
}

function uriToFsPath(uri: string): string {
  try {
    const url = new URL(uri);
    return decodeURIComponent(url.pathname.replace(/^\/([a-z]:)/i, "$1"));
  } catch {
    return uri;
  }
}
