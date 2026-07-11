# Timeline shorthand boundary

TeaCSS does not provide the CSS `scroll-timeline` or `view-timeline` shorthands. Timeline definition stays explicit through fully spelled longhand utilities:

```txt
scroll-timeline-name:--reveal
scroll-timeline-axis:block
view-timeline-name:--reveal
view-timeline-axis:inline
view-timeline-inset:[10%]
```

The removed forms generate no CSS:

```txt
scroll-timeline:--reveal
view-timeline:--reveal
```

This boundary keeps name, axis, and inset state independently visible and mergeable. The longhand prefixes retain their full CSS property names; no abbreviated timeline aliases are provided.
