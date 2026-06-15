---
status: accepted
priority: P1
---
# v07 · Language Server (editor intelligence + token syntax highlighting)

> **Implemented.** `@teacss/language-server` now ships UnoCSS-style editor
> intelligence on the TeaCSS engine plus Master-CSS-style token syntax
> highlighting via LSP semantic tokens. Several open questions below were settled
> during implementation; see the "Resolved during implementation" note at the end.

## Problem

`@teacss/language-server` exists today as a near-verbatim port of the UnoCSS
language server: the source still names everything `unocss`, reads `unocss`
configuration, registers `unocss/*` requests, and resolves UnoCSS-shaped config
files (`packages/language-server/src/server.ts`). It gives us the UnoCSS feature
surface — completion, hover, color swatches, references, and matched-position
annotations — but two things are wrong for TeaCSS:

1. **It speaks UnoCSS, not TeaCSS.** The colon syntax, the unified `@` condition
   axis, the important `!` flag, and grouping (`docs/memory/language-contract.md`)
   are first-class to TeaCSS and a UnoCSS-derived server does not understand them
   as structured tokens — it treats a class as an opaque string.
2. **It has no syntax highlighting of the token itself.** The Master CSS language
   server's signature feature is *inline semantic highlighting*: inside a class
   string it colors the property, value, operator, condition/modifier, important
   flag, and arbitrary regions in distinct colors, so an atomic class reads like
   structured code rather than one undifferentiated identifier. UnoCSS does not do
   this, and neither do we.

We want TeaCSS authors to get the full editor-intelligence experience UnoCSS
users have, *plus* the structural syntax highlighting Master CSS users have —
both speaking TeaCSS's own token grammar.

## Proposed direction

Make `@teacss/language-server` a first-class TeaCSS language server that combines
two feature families:

- **UnoCSS-equivalent editor intelligence**, re-grounded on TeaCSS: completion,
  hover (showing emitted CSS for a token), color preview/swatches, rem→px preview,
  references, and matched-position annotations — driven by `@teacss/core` +
  `@teacss/preset-standard` and TeaCSS config, not `unocss` config. This means
  retiring the `unocss` naming/namespace in settings, requests, and config
  resolution in favor of TeaCSS-native equivalents.

- **Master-CSS-equivalent token syntax highlighting**: decompose each recognized
  TeaCSS token into its grammatical parts following the documented token shape
  `(property:value | keyword)[!](@cond)*` (`docs/knowledge/language-architecture.md`)
  and surface those parts to the editor as distinct highlightable segments —
  property, value, the `:` separator, `!` important, each `@cond` segment, and
  literal `()`/`[]` arbitrary regions. The highlighting reuses the *same* token
  parser the core pipeline uses for extraction, so highlighting and generation can
  never disagree about where a token's boundaries are.

The proposal is to agree that the package owns *both* families and to set the
boundaries below. It does not pick the LSP mechanism (semantic tokens vs.
client-side decorations), the editor-extension packaging, or the parser API — those
are spec/implementation concerns.

## Scope

**In scope**

- The `@teacss/language-server` package and its public LSP behavior.
- Re-grounding existing UnoCSS-derived capabilities on TeaCSS core/preset and
  TeaCSS configuration; removing `unocss` naming from settings keys, custom
  requests, and config-file resolution.
- Adding token-level syntax highlighting that decomposes TeaCSS tokens into
  grammatical segments, sharing the core token parser.
- The contract for *what* highlight categories exist (property, value, separator,
  important, condition, arbitrary region) and *what* the intelligence features
  return for TeaCSS tokens.

**Out of scope**

- The token parser itself — that lives in `@teacss/core` (mechanism); this package
  consumes it. Any parser change is a separate proposal.
- Preset vocabulary, value scales, and palette — owned by
  `@teacss/preset-standard`.
- Editor/extension packaging and marketplace publishing (VS Code extension,
  Zed/Neovim clients). The server is the unit here; clients are downstream.
- A theme/color palette for the highlight categories — we define the categories,
  not their colors (those belong to editor themes).
- Backward compatibility with the `unocss` configuration namespace — this is a
  rename, not a dual-support shim, unless a later decision says otherwise.
- Choosing semantic-tokens vs. decoration transport (a spec decision).

## Rationale

TeaCSS already draws its boundary as *core owns the mechanism, presets own the
vocabulary* (`docs/knowledge/language-architecture.md`). A language server is a
*tooling package* in that table, so it must consume the core parser and preset
vocabulary rather than reimplement them — which is exactly why both feature
families belong in one package: they share one token model.

Token syntax highlighting is the right second pillar because TeaCSS tokens are
structured by design (`docs/memory/language-contract.md`): colon-separated
`property:value`, a trailing `!`, and a chain of `@cond` segments. That structure
is *invisible* in a plain string today; surfacing it is high-value and uniquely
suited to TeaCSS's grammar — it is the feature Master CSS is known for and the one
gap a UnoCSS port can never fill, since UnoCSS classes are flat identifiers.

Re-grounding on TeaCSS (vs. keeping the UnoCSS namespace) avoids a permanent
impedance mismatch: a server that reads `unocss` config and emits `unocss/*`
requests will confuse TeaCSS users and can't be configured by TeaCSS-native
tooling. Doing the rename now, before an editor extension ships against the
current names, keeps the cost low.

We adopt UnoCSS's feature *set* (it is the proven baseline for atomic-CSS editor
intelligence) and Master CSS's highlighting *idea* (the proven differentiator),
but neither implementation's vocabulary — consistent with
`docs/memory/no-source-attribution` guidance that TeaCSS rules are its own.

## Open questions

- **Transport for highlighting.** LSP semantic tokens (theme-driven, portable
  across editors) vs. client-side decorations (full color control, VS-Code-centric)
  vs. a contributed TextMate/tree-sitter grammar. The spec must choose; each trades
  portability against fidelity.
- **Highlight category granularity.** Is the segment set above (property / value /
  separator / important / condition / arbitrary) the right resolution, or do we
  split conditions further (breakpoint vs. pseudo vs. combinator vs. arbitrary
  selector)?
- **Config namespace name.** What replaces `unocss` for settings keys and custom
  requests (`teacss`? `tea`?), and do we need a deprecation/alias window at all?
- **Where the shared token parser lives.** Confirm `@teacss/core` exposes (or will
  expose) a parser API usable for *position-accurate* highlighting, not just
  generation — and whether that needs its own proposal first.
- **Highlighting unmatched tokens.** Do we highlight structurally-valid tokens that
  match no rule (so typos still read as structured), or only generation-confirmed
  tokens (like today's matched-position annotations)?
- **Relationship to `@teacss/autocomplete`.** Completion already has a dedicated
  package; clarify the division of labor between it and the server's completion
  capability.

## Resolved during implementation

- **Transport:** LSP semantic tokens (`full`), with a legend of standard token
  types so editor themes color them out of the box. The legend order in
  `src/utils/tokenSegments.ts` (`tokenSegmentTypes`) is the source of truth for
  type indices.
- **Highlight granularity:** property / `:` separator / value (numeric vs.
  string) / `!` important (an `important` modifier) / each `@cond` as a whole
  `decorator`. Conditions are not yet split into sub-kinds.
- **Config namespace:** `teacss` (settings, `tea.config`/`teacss.config` files,
  `teacss/*` requests), with `unocss` kept only as a fallback/alias for clients
  written against the UnoCSS protocol — no separate deprecation window.
- **Parser source:** highlighting reuses `parseClassToken` from `@teacss/core`;
  segments are derived from the original source slice so offsets always align,
  even for attributify/arbitrary tokens.
- **Unmatched tokens:** highlighting is driven by generator-confirmed matched
  positions (same source as hover/color), so only confirmed tokens are colored.
- **Autocomplete:** the server's completion capability consumes
  `@teacss/autocomplete`; the package stays the suggestion engine, the server owns
  LSP wiring.
