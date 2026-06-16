// LSP capability registrars — the thin adapter layer over @teacss/language-service.
// Everything else (the service, ContextManager, utilities, types) lives in and is
// imported directly from @teacss/language-service.
export { registerColorProvider } from "./capabilities/colorProvider";
export { registerCompletion } from "./capabilities/completion";
export { registerHover } from "./capabilities/hover";
export { registerReferences } from "./capabilities/references";
export { registerSemanticTokens } from "./capabilities/semanticTokens";
