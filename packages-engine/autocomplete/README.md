# @teacss/autocomplete

Suggestion engine for TeaCSS editor integrations. Given a generator, it returns
utility completions for partial tokens or positions inside a source file.

```ts
import { createAutocomplete } from "@teacss/autocomplete";

const autocomplete = createAutocomplete(generator, { matchType: "prefix" });

await autocomplete.suggest("bg-color:r");
await autocomplete.suggestInFile(code, offset);
```

Used by `@teacss/language-service`.
