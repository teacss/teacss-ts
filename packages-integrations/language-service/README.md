# @teacss/language-service

**Transport-neutral editor intelligence for TeaCSS.**

The service accepts documents and positions, then returns
`vscode-languageserver-types` data without owning an LSP connection.

## Usage

```ts
import { TeacssLanguageService } from "@teacss/language-service";

const service = new TeacssLanguageService({ rootPath: process.cwd() });
await service.ready;

await service.getHover(document, { line: 0, character: 13 });
await service.getSemanticTokens(document);

// Hosts should release context lookup state when a document closes.
service.contextManager.releaseDocument(filePath);
```

It powers completion, hover previews, document colors, references, diagnostics,
and semantic tokens. Completion color metadata is derived from the ordered
matched rules without running full CSS generation for every candidate. The LSP
adapter lives in `@teacss/language-server`.

## Status

Pre-1.0. Results are resolved from the active TeaCSS CSS entry.
