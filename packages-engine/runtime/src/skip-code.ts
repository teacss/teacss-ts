import { SKIP_COMMENT_RE, SKIP_END_COMMENT, SKIP_START_COMMENT, transformSkipCode } from "@teacss/core";

function hasCompleteSkipMarkers(code: string) {
  return code.includes(SKIP_START_COMMENT) && code.includes(SKIP_END_COMMENT);
}

export function maskSkippedCode(code: string, skipMap: Map<string, string>) {
  if (!hasCompleteSkipMarkers(code)) return code;
  return transformSkipCode(code, skipMap, SKIP_COMMENT_RE, "@teacss-skip-placeholder-");
}

export function stripSkippedCode(code: string) {
  if (!hasCompleteSkipMarkers(code)) return code;
  return code.replace(SKIP_COMMENT_RE, "");
}
