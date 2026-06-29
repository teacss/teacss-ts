import type { TeacssGenerator } from "@teacss/core";
import { defaultIdeMatchExclude, defaultIdeMatchInclude, getIdeCommentRanges } from "../defaults-ide";
import type { GetMatchedPositionsOptions } from "../match-positions";
import { getMatchedPositionsFromCode } from "../match-positions";

interface MatchedPositionsCacheEntry {
  code: string;
  generator: TeacssGenerator;
  strictAnnotationMatch: boolean;
  result: ReturnType<typeof getMatchedPositionsFromCode>;
}

const cache = new Map<string, MatchedPositionsCacheEntry>();

export function clearDocumentCache(uri: string) {
  cache.delete(uri);
}

export function clearAllCache() {
  cache.clear();
}

export function getMatchedPositionsFromDoc(uno: TeacssGenerator, code: string, id: string, strictAnnotationMatch = false, force = false) {
  if (force) cache.delete(id);

  const cached = cache.get(id);
  if (cached && cached.code === code && cached.generator === uno && cached.strictAnnotationMatch === strictAnnotationMatch) {
    return cached.result;
  }

  const options: GetMatchedPositionsOptions = {
    excludeRanges: getIdeCommentRanges(code),
    excludeRegex: defaultIdeMatchExclude,
    ...(strictAnnotationMatch ? { includeRegex: defaultIdeMatchInclude } : null),
  };

  const result = getMatchedPositionsFromCode(uno, code, id, options);

  cache.set(id, { code, generator: uno, strictAnnotationMatch, result });
  return result;
}
