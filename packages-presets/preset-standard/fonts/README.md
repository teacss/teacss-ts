# Bundled Geist fonts

These are variable, normal-style Latin and Latin Extended subsets of
`geist@1.7.2`, licensed under the accompanying [SIL OFL](OFL.txt).
[manifest.json](manifest.json) records the npm source, archive SHA-256,
subset SHA-256, exact supported Unicode ranges, weights, and fallback metrics.
The two subsets do not include every character in the original fonts.

The source package was published on 2026-06-01. Version 1.8.1, published on
2026-10-16, did not meet the two-week minimum age on the 2026-10-19 decision date.
Both releases contain variable WOFF2 files covering weights 100–900.

Maintainers reproduce the measurements and subsets from the root of the TeaCSS
source checkout:

```sh
python3 -m venv .cache/geist-font-venv
.cache/geist-font-venv/bin/pip install -r packages-presets/preset-standard/scripts/font-source/requirements.txt
.cache/geist-font-venv/bin/python packages-presets/preset-standard/scripts/font-source/measure.py
node packages-presets/preset-standard/scripts/generate-fonts.mjs --check
```

The Python script downloads the pinned source releases and writes into
`.cache/geist-font-source/`. It measures installed macOS fallback fonts when
available; their presence and versions can differ on another machine. It does
not copy system font files. The raw evidence, checked in to the TeaCSS source
checkout as `packages-presets/preset-standard/scripts/font-source/evidence.json`,
records the measured outlines, tables, shaping results, fallback versions, and
source digests.
Regeneration should match the four WOFF2 digests in the manifest. Review any
source or measurement change before replacing the frozen assets and manifest.
Run `generate-fonts.mjs` without `--check` after an approved asset update.

Geist Sans and Geist Mono have equal x heights at the role weights: 530/1000 at
400, 534/1000 at 600, and 536/1000 at 700. Mono therefore needs no size correction.
Both have ascent 1005/1000, descent 295/1000, and zero line gap. Fallback
`size-adjust` aligns the measured x height; ascent and descent overrides divide
Geist's em metrics by that adjustment. The generated fallback faces use measured
Arial, Arial Bold, and Menlo. Other system fonts remain ordinary stack fallbacks.

Sans supports `tabular-nums`; Mono's digits are already monospaced. Neither has
a `zero` feature. Mono's default zero is slashed; Sans's is not. FontTools,
HarfBuzz, and browser results are recorded in the raw evidence.

Standard embeds valid WOFF2 data URLs with a TeaCSS MIME parameter containing
the content digest. Runtime decodes only marked CSS URL nodes and verifies
bytes against that digest. File-output hosts materialize independent WOFF2
resources. Core strings, CLI stdout, and PostCSS without `to` remain portable
with embedded URLs. Font declarations remain when projects override the stack
variables; browsers decide which faces to request from actual text use.
