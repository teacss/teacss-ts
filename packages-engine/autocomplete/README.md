# @teacss/autocomplete

Suggestion engine for TeaCSS. Given a generator, it produces utility-class
completions for a partial token or a position in a file — the engine behind
editor autocomplete in [`@teacss/language-service`](../../packages-integrations/language-service).

```ts
import { createAutocomplete } from "@teacss/autocomplete";

const ac = createAutocomplete(generator, { matchType: "prefix" });
const suggestions = await ac.suggest("bg:re"); // -> ["bg:red-500", ...]
const inFile = await ac.suggestInFile(code, offset);
```
