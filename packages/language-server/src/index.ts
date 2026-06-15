// LSP capability registrars — the thin adapter layer over @teacss/language-service.
export { registerSemanticTokens, semanticTokensLegend, TEACSS_MODIFIER } from "./capabilities/semanticTokens";
export { registerColorProvider } from "./capabilities/colorProvider";
export { registerCompletion, resetAutoCompleteCache } from "./capabilities/completion";
export { registerHover } from "./capabilities/hover";
export { registerReferences } from "./capabilities/references";

// Re-export the transport-agnostic core from @teacss/language-service for
// back-compat with consumers that imported these from @teacss/language-server.
export {
  addRemToPxComment,
  clearAllCache,
  clearDocumentCache,
  ContextManager,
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
  shouldProvideAutocomplete,
  tokenSegmentModifiers,
  tokenSegmentTypes,
} from "@teacss/language-service";
export type {
  ContextLogger,
  MatchedPosition,
  SegmentClassifier,
  ServerSettings,
  TokenSegment,
  TokenSegmentModifier,
  TokenSegmentType,
  UnoContext,
} from "@teacss/language-service";
