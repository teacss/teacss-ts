# Conditioned Space and Divide Selector Migration

TeaCSS 0.4.4 changes the selector emitted for a `space-*` or `divide-*`
utility that carries a subject-state condition. The unconditioned forms, all
other utilities, and media conditions such as `@md` are byte-identical to
0.4.3.

These utilities style the subject's children, so the rule wraps its selector
around a child target. A subject condition used to be appended after that
wrap, which attached the state to the child:

```css
/* 0.4.3 — matches a hovered non-last child */
:where(.space-x\:2\@hover>:not(:last-child)):hover { … }

/* 0.4.4 — matches the children of the hovered subject */
:where(.space-x\:2\@hover:hover>:not(:last-child)) { … }
```

The 0.4.4 form is what the token says: hovering the container spaces its
children. The hand-written equivalent already composed this way
(`m-e:2@hover@[&>*:not(:last-child)]` puts `:hover` on the subject), so the
change aligns the packaged utilities with the composition rules.

## What changes

| Token shape | 0.4.3 | 0.4.4 |
| --- | --- | --- |
| `space-x:2@hover` | `:where(.…>:not(:last-child)):hover` | `:where(.…:hover>:not(:last-child))` |
| `divide-y-width:2@hover` | same child-attached shape | same subject-attached shape |
| `space-y:4@md` | unchanged | unchanged |
| `space-x:2`, `divide-x` | unchanged | unchanged |

Affected: `space-x/y/a/c:*`, `space-*-reverse`, `divide-x`, `divide-y`, and
the `divide-*-width/style/color` components — only when the token carries a
condition that modifies the subject's selector (`@hover`, `@focus-visible`,
`@active`, `@checked`, `@data-*`, `@.class`, and the other subject states).
Context conditions (`@dark`, `@group-*`), media conditions, and
pseudo-elements keep their previous positions.

## Checklist

1. Search sources for `space-` and `divide-` tokens carrying an `@` condition.
   Unconditioned tokens need no review.
2. If the intended reading was "children of the stated subject" — the common
   case — the new output is correct and nothing changes visually unless the
   old rule was being worked around.
3. If a layout relied on the old child-attached reading, state it explicitly
   with a target-owned condition instead: `@>*:not(:last-child):hover` keeps
   the state on the child.

To keep the previous output wholesale, pin `@teacss/preset-standard@0.4.3`
together with the other packages; the line is versioned in lockstep.
