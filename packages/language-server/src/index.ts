// LSP capability registrars — the thin adapter layer over @teacss/language-service.

export type {
  ContextLogger,
  MatchedPosition,
  SegmentClassifier,
  ServerSettings,
  TeacssLanguageServiceOptions,
  TokenSegment,
  TokenSegmentModifier,
  TokenSegmentType,
  UnoContext,
} from "@teacss/language-service";
// Re-export the transport-agnostic core from @teacss/language-service for
// back-compat with consumers that imported these from @teacss/language-server.
export {
  addRemToPxComment,
  ContextManager,
  clearAllCache,
  clearDocumentCache,
  defaultSettings,
  getColorString,
  getCSS,
  getMatchedPositionsFromCode,
  getMatchedPositionsFromDoc,
  getPrettiedCSS,
  getPrettiedMarkdown,
  getTokenSegments,
  isSubdir,
  isVueWithPug,
  parseColorToRGBA,
  resolveWorkspaceRoots,
  semanticTokensLegend,
  shouldProvideAutocomplete,
  TEACSS_MODIFIER,
  TeacssLanguageService,
  tokenSegmentModifiers,
  tokenSegmentTypes,
} from "@teacss/language-service";
export { registerColorProvider } from "./capabilities/colorProvider";
export { registerCompletion } from "./capabilities/completion";
export { registerHover } from "./capabilities/hover";
export { registerReferences } from "./capabilities/references";
export { registerSemanticTokens } from "./capabilities/semanticTokens";
