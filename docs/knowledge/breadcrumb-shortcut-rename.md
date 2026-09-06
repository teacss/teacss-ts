# Breadcrumb Shortcut Rename

The Shortcuts preset now uses a singular base for the breadcrumb component
family. Replace every plural class with its singular equivalent:

| Previous | Current |
| --- | --- |
| `breadcrumbs` | `breadcrumb` |
| `breadcrumbs-list` | `breadcrumb-list` |
| `breadcrumbs-item` | `breadcrumb-item` |
| `breadcrumbs-link` | `breadcrumb-link` |
| `breadcrumbs-current` | `breadcrumb-current` |

For example:

```html
<!-- before -->
<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol class="breadcrumbs-list">
    <li class="breadcrumbs-item">
      <a class="breadcrumbs-link" href="/">Home</a>
    </li>
    <li class="breadcrumbs-item">
      <span class="breadcrumbs-current" aria-current="page">Settings</span>
    </li>
  </ol>
</nav>

<!-- after -->
<nav class="breadcrumb" aria-label="Breadcrumb">
  <ol class="breadcrumb-list">
    <li class="breadcrumb-item">
      <a class="breadcrumb-link" href="/">Home</a>
    </li>
    <li class="breadcrumb-item">
      <span class="breadcrumb-current" aria-current="page">Settings</span>
    </li>
  </ol>
</nav>
```

The plural forms no longer generate CSS. TeaCSS reserves plural component
bases for compositions that group multiple instances of the corresponding
singular component; a breadcrumb trail is one component with owned parts.
