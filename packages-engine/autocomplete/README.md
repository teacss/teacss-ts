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

Used by `@teacss/language-service`.

## Status

Pre-1.0. Completion output follows the resolved TeaCSS config.
