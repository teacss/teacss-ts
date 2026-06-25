# @teacss/language-service

Transport-agnostic editor intelligence for TeaCSS. It computes every editor
feature from a plain `TextDocument` + `Position` and returns
`vscode-languageserver-types` data — with no dependency on an LSP connection — so
an LSP server, a web playground, or a test can all drive the same logic.

```ts
import { TeacssLanguageService } from "@teacss/language-service";
import { TextDocument } from "vscode-languageserver-textdocument";

const service = new TeacssLanguageService({ rootPath: process.cwd() });
await service.ready;

const doc = TextDocument.create("file:///App.tsx", "typescriptreact", 1, '<div class="bg:red-500 p:4" />');
const tokens = await service.getSemanticTokens(doc);
const hover = await service.getHover(doc, { line: 0, character: 13 });
```

Features: `getSemanticTokens`, `getCompletions` (+ `resolveCompletion`),
`getHover`, `getDocumentColors`, `getColorPresentations`, `getMatchedPositions`,
`getReferences`, plus the exported `semanticTokensLegend`.

The LSP adapter that wires this to an editor is [`@teacss/language-server`](../language-server).
