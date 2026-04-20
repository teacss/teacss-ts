# @teacss/core

Core package for TeaCSS.

## Core Flow

The current core package is organized around config resolution, token extraction, rule matching, and CSS generation.

```mermaid
flowchart TD
	A[index.ts<br/>public exports] --> B[config.ts<br/>resolveConfig / definePreset]
	A --> C[generator.ts<br/>TeacssGenerator]
	A --> D[types.ts<br/>shared contracts]
	A --> E[constants.ts<br/>default layers]
	A --> F[extractors/<br/>token extraction]
	A --> G[utils/<br/>shared helpers]

	B --> B1[presets]
	B --> B2[rules]
	B --> B3[variants]
	B --> B4[shortcuts]
	B --> B5[extractors]
	B --> B6[theme and layers]

	E --> B
	F --> B
	G --> B

	B --> C
	D --> C
	G --> C

	H[input code or token set] --> C1[applyExtractors]
	F --> C1
	C1 --> C2[match variants]
	C2 --> C3[expand shortcuts]
	C3 --> C4[match static and dynamic rules]
	C4 --> C5[apply preprocess and postprocess]
	C5 --> C6[group by parent and layer]
	B --> C6
	E --> C6
	C6 --> C7[generate final CSS]
```

Read it from left to right:

- `config.ts` turns user config and presets into one resolved runtime config.
- `extractors/` turns source text into candidate tokens.
- `generator.ts` is the execution core: it extracts, matches, expands, sorts, and renders.
- `types.ts`, `constants.ts`, and `utils/` support both config resolution and generation.

## Attribution

This package incorporates material derived from the teaCSS core package and has been further modified, adapted, and optimized for use within TeaCSS.

All rights in the upstream source material remain with their respective copyright holders. Use, reproduction, and distribution of the upstream-derived portions of this package are subject to the terms of the applicable upstream license.