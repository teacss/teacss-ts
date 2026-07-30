# TeaCSS Concepts

Use TeaCSS as a declaration-shaped language for atomic CSS:

```txt
p:4
bg-color:red-500
text-color:white
bg-color:red-600@hover
```

The primary audience is AI agents, while the output remains readable to human
reviewers.

## Design Principles

1. **Predictability over brevity.** Infer the CSS intent from the token.
2. **Clarity over cleverness.** Keep meaning visible even when the spelling is
   longer.
3. **One model over exceptions.** States, breakpoints, relations, selectors,
   and environment queries all use trailing `@` conditions.

The shared token shape is:

```txt
(property:value | keyword)[!](@condition)*
```

- `property:value` is the normal form.
- `keyword` is a finite preset-owned bare token, not an inferred shorthand.
- `!` marks generated declarations important.
- Each `@condition` adds another AND requirement.

Use `{decl;decl}@condition` only to distribute one condition chain locally:

```txt
{p:4;text-color:white;bg-color:red-500}@hover
```

The group expands into three conditioned utilities and emits no CSS itself.

## Public Terms

| Term | Meaning |
| --- | --- |
| utility | A preset or custom rule selected by a class token |
| atomic utility | A utility with one predictable declaration footprint |
| shortcut | A named reuse class, normally a bare token such as `hstack` |
| composite utility | One token that intentionally coordinates several declarations |
| condition | A trailing selector, relation, query, mode, or at-rule requirement |
| recipe | Typed runtime class composition created by `dr` |

Core and preset rules remain utilities. A multi-declaration rule is a composite
utility, not a recipe.

## Boundaries

- The optional TeaCSS skill teaches agents the language; the `teacss` package
  provides runtime and build behavior.
- The CSS entry owns presets, source globs, custom theme variables, and the
  output insertion point.
- The Standard property files are the authority for prefixes and values.
  W3C [coverage](coverage.md) proves support status, not value grammar.
- Palette names express stable semantic roles across modes; read
  [palette](palette.md) instead of memorizing generated color values.

Continue with [getting started](getting-started.md) for setup,
[syntax](syntax.md) for the language, or [runtime classes](classes.md) for
`cn` and `dr`.
