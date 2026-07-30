# @teacss/autocomplete

**Completion suggestions for TeaCSS tooling.**

## Purpose

`@teacss/autocomplete` turns the autocomplete metadata from a configured
TeaCSS generator into bounded utility suggestions for partial tokens and cursor
positions. It is intended for language-service and editor-tooling authors.

It does not discover CSS-entry configuration, define a utility vocabulary,
generate CSS, or implement an editor protocol. Callers supply the configured
generator and decide how suggestions are transported and presented.

## Usage

```ts
import { createAutocomplete } from "@teacss/autocomplete";

const autocomplete = createAutocomplete(generator, { matchType: "prefix" });

await autocomplete.suggest("bg-color:r");
await autocomplete.suggestInFile(code, offset);
```

File-aware suggestions recognize both quoted class attributes and valid
unquoted values such as `class=p:`.

Used by `@teacss/language-service`.

## Status

Pre-1.0. Completion output follows the resolved TeaCSS config. Each public
completion request is intentionally bounded to at most 1,000 suggestions and
600,000 suggestion characters, so very large candidate spaces return a
query-directed result set instead of an exhaustive list. Candidate scanning,
async template concurrency, and the shared completion cache are bounded
independently as well.
