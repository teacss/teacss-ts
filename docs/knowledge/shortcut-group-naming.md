# Shortcut collection naming

Avatar and stat collections retain `avatars` and `stats`, including
`avatars--ring`, `stats--vertical` and `stats--horizontal`. The proposed
`avatar-group` / `stat-group` names were withdrawn and are not registered.

Keyboard chords now use `kbds` instead of `kbd-group`. Replace that class in
markup, application shortcuts, selector conditions and safelists. No legacy
alias is provided. The individual `kbd` class, inline layout and gap are
unchanged; the Storybook ID remains `shortcuts-components--kbd`.

```html
<span class="kbds">
  <kbd class="kbd">⌘</kbd>
  <kbd class="kbd">K</kbd>
</span>
```

Other component and part names are unchanged. Historical review records retain
the names present at their recorded revisions.
