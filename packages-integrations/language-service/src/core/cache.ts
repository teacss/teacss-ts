import type { TeacssGenerator } from "@teacss/core";
import type { GetMatchedPositionsOptions } from "../match-positions";
import { getMatchedPositionsFromCode } from "../match-positions";
import { defaultIdeMatchExclude, defaultIdeMatchInclude } from "../defaults-ide";

const cache = new Map<string, ReturnType<typeof getMatchedPositionsFromCode>>();

export function clearDocumentCache(uri: string) {
  cache.delete(uri);
}

export function clearAllCache() {
  cache.clear();
}

export function getMatchedPositionsFromDoc(uno: TeacssGenerator, code: string, id: string, strictAnnotationMatch = false, force = false) {
  if (force) cache.delete(id);

  if (cache.has(id)) return cache.get(id)!;

  const options: GetMatchedPositionsOptions | undefined = strictAnnotationMatch
    ? {
        includeRegex: defaultIdeMatchInclude,
        excludeRegex: defaultIdeMatchExclude,
      }
    : undefined;

  const result = getMatchedPositionsFromCode(uno, code, id, options);

  cache.set(id, result);
  return result;
}
