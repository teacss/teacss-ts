import type { TeacssGenerator } from "@teacss/core";
import { defaultIdeMatchExclude, defaultIdeMatchInclude, getIdeCommentRanges } from "../defaults-ide";
import type { GetMatchedPositionsOptions } from "../match-positions";
import { getMatchedPositionsFromCode } from "../match-positions";
import { setBoundedMapValue } from "../utils/bounded-map";

interface MatchedPositionsCacheEntry {
  code: string;
  config: TeacssGenerator["config"];
  generator: TeacssGenerator;
  strictAnnotationMatch: boolean;
  result: ReturnType<typeof getMatchedPositionsFromCode>;
}

const cache = new Map<string, MatchedPositionsCacheEntry>();
const MATCHED_POSITIONS_CACHE_LIMIT = 100;

export function clearDocumentCache(uri: string) {
  cache.delete(uri);
}

export function clearAllCache() {
  cache.clear();
}

export function getMatchedPositionsFromDoc(uno: TeacssGenerator, code: string, id: string, strictAnnotationMatch = false, force = false) {
  if (force) cache.delete(id);

  const cached = cache.get(id);
  if (cached && cached.code === code && cached.config === uno.config && cached.generator === uno && cached.strictAnnotationMatch === strictAnnotationMatch) {
    setBoundedMapValue(cache, id, cached, MATCHED_POSITIONS_CACHE_LIMIT);
    return cached.result;
  }

  const options: GetMatchedPositionsOptions = {
    excludeRanges: getIdeCommentRanges(code, id),
    excludeRegex: defaultIdeMatchExclude,
    ...(strictAnnotationMatch ? { includeRegex: defaultIdeMatchInclude } : null),
  };

  const result = getMatchedPositionsFromCode(uno, code, id, options);

  setBoundedMapValue(cache, id, { code, config: uno.config, generator: uno, strictAnnotationMatch, result }, MATCHED_POSITIONS_CACHE_LIMIT);
  return result;
}
