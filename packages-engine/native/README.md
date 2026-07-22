# @teacss/native

Experimental native source scanning primitives for TeaCSS, implemented with
Rust and napi-rs.

The package mirrors TeaCSS's vocabulary-neutral default extraction behavior:
colon utilities, suffix conditions, grouped declarations, arbitrary values,
and arbitrary selectors remain intact. It does not decide whether a candidate
matches a configured preset.

```js
const { Scanner, extractCandidates } = require("@teacss/native");

extractCandidates('{p:4;m:2}@hover');
// ['p:4@hover', 'm:2@hover']

const scanner = new Scanner();
scanner.updateSources([{ id: "app.tsx", content: 'class="p:4 m:2"' }]);
scanner.getAllCandidates();
```

`Scanner` tracks candidates by source and returns only global additions and
removals from each update, so changing one source does not require rebuilding
the entire candidate index.

Native inputs must be well-formed UTF-16. Malformed JavaScript strings throw
instead of being normalized, which prevents distinct source IDs from silently
colliding at the N-API boundary.

## Release status

This workspace is private because the repository currently creates a binary
only for the executing host. `@teacss/native` is not included in the public npm
release.
