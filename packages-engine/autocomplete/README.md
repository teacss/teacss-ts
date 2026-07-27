# @teacss/autocomplete

**Completion suggestions for TeaCSS tooling.**

Given a configured generator, this package returns utility completions for
partial tokens or positions inside a source file.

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
