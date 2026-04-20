# @teacss/transformer-variant-group

## Purpose

`@teacss/transformer-variant-group` expands grouped variant syntax before TeaCSS extracts utilities. `@teacss/preset-standard` uses it by default so standard preset users can write compact grouped selectors without configuring the transformer separately.

## Install

The package is installed from `packages/preset-standard`.

## Usage Notes

- It is registered through the preset `transformers` field.
- It runs with `enforce: "pre"` so grouped selectors are expanded before extraction.
- It supports `:` and `-` separators by default.

## Links

- workspace: `packages/transformer-variant-group`
