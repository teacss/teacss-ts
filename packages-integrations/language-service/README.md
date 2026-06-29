# @teacss/language-service

Transport-agnostic editor intelligence for TeaCSS. It accepts documents and
positions, then returns `vscode-languageserver-types` data without owning an LSP
connection.

```ts
import { TeacssLanguageService } from "@teacss/language-service";
import { TextDocument } from "vscode-languageserver-textdocument";

const service = new TeacssLanguageService({ rootPath: process.cwd() });
await service.ready;

const document = TextDocument.create(
  "file:///App.tsx",
  "typescriptreact",
  1,
  '<div class="bg-color:red-500 p:4" />',
);

await service.getSemanticTokens(document);
await service.getHover(document, { line: 0, character: 13 });
```

## Features

- Semantic tokens for TeaCSS token parts.
- Completion and completion resolution.
- Hover CSS preview.
- Document colors and color presentations.
- Matched-token positions and references.
- Diagnostics for supported CSS-entry checks.

The LSP adapter lives in `@teacss/language-server`.
