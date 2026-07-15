import ts from "typescript";

/** Return real module references without matching import-like text in strings. */
export function importSpecifiers(code) {
  return ts.preProcessFile(code, true, true).importedFiles.map(({ fileName }) => fileName);
}
