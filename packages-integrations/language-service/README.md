# @teacss/language-service

**Transport-neutral editor intelligence for TeaCSS.**

## Purpose

The service accepts documents and positions, then returns
`vscode-languageserver-types` data without owning an LSP connection.

Use this package when building an editor integration, playground, or other tool
that needs TeaCSS completion, hover, color, reference, diagnostic, Quick Fix,
or semantic token data in-process. It owns project-context resolution and feature
calculation; `@teacss/language-server` adds LSP transport and workspace
watchers, and `@teacss/vscode` provides the VS Code extension lifecycle.

## Usage

```ts
import { TeacssLanguageService } from "@teacss/language-service";

const service = new TeacssLanguageService({ rootPath: process.cwd() });
await service.ready;

await service.getHover(document, { line: 0, character: 13 });
await service.getSemanticTokens(document);
await service.getClassNameEdits(document);

// Hosts should release context lookup state when a document closes.
service.contextManager.releaseDocument(filePath);
```

Dynamic hosts can replace the active workspace roots with
`service.contextManager.setRoots(roots)`. Passing `[]` unloads every context
and cancels in-flight root loads; it does not restore the constructor roots.

It powers completion, hover previews, document colors, workspace-wide
references, canonical class-value edits, diagnostics, Quick Fixes, and
semantic tokens. References search the active entry's `@source` graph.
Class-value edits use generated CSS order for confirmed TeaCSS utilities and
preserve unknown classes in their original slots. With `colorPreview` enabled, completion color metadata is
derived from ordered matched rules without running full CSS generation for
every candidate; one invalid color candidate falls back to an ordinary item
without dropping the rest of the list. When disabled, completion skips
candidate color resolution entirely. The nearest CSS entry wins in nested
workspaces. Before resolving an already-cached document again, a host can switch
it to an entry created after a parent context loaded by calling
`service.contextManager.releaseDocument(filePath)` or
`service.contextManager.reload()`. Multiline `@custom` values emit valid
single-line semantic-token segments. The LSP adapter lives in
`@teacss/language-server`.

## Status

Pre-1.0. Results are resolved from the active TeaCSS CSS entry.
