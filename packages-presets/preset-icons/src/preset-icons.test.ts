import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import * as browserEntry from "./browser";
import { bundledSpellingId } from "./bundled";
import * as nodeEntry from "./index";
import presetIcons, { type IconsAPI, type IconsOptions, icons } from "./index";

const SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v16H4z"/></svg>';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

it("recognizes exactly the collections with bundled data", () => {
  expect(icons).toEqual(["carbon", "crypto", "flagpack", "logo", "lucide"]);
});

it("generates a bundled Boxicons Brands icon in mask mode", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { css, matched } = await generator.generate("icon:logo-github", { preflights: false });

  expect([...matched]).toEqual(["icon:logo-github"]);
  expect(css).toContain("icon\\:logo-github");
  expect(css).toContain("data:image/svg+xml");
  expect(css.toLowerCase()).toContain("-webkit-mask");
  expect(css).toContain("currentColor");
});

it("generates a bundled crypto icon in background mode", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { css, matched } = await generator.generate("icon:crypto-btc", { preflights: false });

  expect([...matched]).toEqual(["icon:crypto-btc"]);
  // Coins carry their brand colors, so auto mode resolves to a background image.
  expect(css).toContain("background:url(");
  expect(css).toContain("mask:none");
});

// The bundled key is `crypto` while the dataset's own prefix is
// `cryptocurrency-color`: the collection name authors write is what resolves.
it("resolves crypto ids, including ones that start with a digit", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { matched } = await generator.generate("icon:crypto-0xbtc icon:crypto-1inch", { preflights: false });

  expect([...matched].sort()).toEqual(["icon:crypto-0xbtc", "icon:crypto-1inch"]);
});

it("generates a bundled carbon icon in mask mode", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { css, matched } = await generator.generate("icon:carbon-sun", { preflights: false });

  expect([...matched]).toEqual(["icon:carbon-sun"]);
  // The set draws in currentColor, so auto mode resolves to a mask.
  expect(css.toLowerCase()).toContain("-webkit-mask");
  expect(css).toContain("currentColor");
});

it("generates a bundled flagpack icon in background mode", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { css, matched } = await generator.generate("icon:flagpack-nl", { preflights: false });

  expect([...matched]).toEqual(["icon:flagpack-nl"]);
  // Flags are multicolor, so auto mode resolves to a background image.
  expect(css).toContain("background:url(");
  expect(css).toContain("data:image/svg+xml");
  expect(css).toContain("mask:none");
});

it("resolves every bundled collection in one generation", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { matched } = await generator.generate("icon:logo-github icon:lucide-house icon:flagpack-jp icon:crypto-eth icon:carbon-sun", { preflights: false });

  expect([...matched].sort()).toEqual(["icon:carbon-sun", "icon:crypto-eth", "icon:flagpack-jp", "icon:logo-github", "icon:lucide-house"]);
});

it("resolves the camelCase spelling of every bundled id, digits included", async () => {
  // Guessing the kebab form back from the written name cannot work: once the
  // case boundary is gone `barChart3` could be `bar-chart3` or `bar-chart-3`.
  // These spellings used to fail under a guessed kebab-case conversion.
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { matched } = await generator.generate("icon:carbon-addAlt icon:carbon-db2Database icon:lucide-barChart3 icon:lucide-arrowDown01 icon:carbon-bottles01Dash", { preflights: false });

  expect([...matched].sort()).toEqual(["icon:carbon-addAlt", "icon:carbon-bottles01Dash", "icon:carbon-db2Database", "icon:lucide-arrowDown01", "icon:lucide-barChart3"]);
});

it("resolves a camelCase spelling to the same icon as its kebab id", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const kebab = (await generator.generate("icon:carbon-add-alt", { preflights: false, minify: true })).css;
  const camel = (await generator.generate("icon:carbon-addAlt", { preflights: false, minify: true })).css;

  expect(kebab).toContain("data:image/svg+xml");
  expect(camel.replace("icon\\:carbon-addAlt", "icon\\:carbon-add-alt")).toEqual(kebab);
});

it("resolves a shared camel spelling through the id with fewer separators", async () => {
  // A camel spelling joins whatever it cannot separate, so `arrowDown01` reads
  // as `arrow-down-01`, not `arrow-down-0-1`. Both render the same icon here —
  // each pair is an id and its own alias — so this pins the choice, not the SVG.
  const lucide = (await import("@iconify-json/lucide")).icons;
  const carbon = (await import("@iconify-json/carbon")).icons;

  expect(bundledSpellingId(lucide, "arrowDown01")).toEqual("arrow-down-01");
  expect(bundledSpellingId(lucide, "arrowUp10")).toEqual("arrow-up-10");
  expect(bundledSpellingId(lucide, "arrowDownAZ")).toEqual("arrow-down-az");
  expect(bundledSpellingId(carbon, "navaidVorDme")).toEqual("navaid-vordme");

  // Already joined, so the choice does not move.
  expect(bundledSpellingId(lucide, "grid2x2Check")).toEqual("grid-2x2-check");
  expect(bundledSpellingId(lucide, "rotate3d")).toEqual("rotate-3d");
});

it("accepts case and digit-joining but not an arbitrary re-hyphenation", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { matched } = await generator.generate("icon:carbon-Sun icon:carbon-rotate180 icon:carbon-add--alt icon:carbon-noSuchIcon", { preflights: false });

  expect([...matched].sort()).toEqual(["icon:carbon-Sun", "icon:carbon-rotate180"]);
});

it("generates a bundled lucide icon without any loader configuration", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { css, matched } = await generator.generate("icon:lucide-house", { preflights: false });

  expect([...matched]).toEqual(["icon:lucide-house"]);
  expect(css).toContain("icon\\:lucide-house");
  expect(css).toContain("data:image/svg+xml");
  // Lucide strokes with currentColor, so auto mode resolves to mask.
  expect(css.toLowerCase()).toContain("-webkit-mask");
  expect(css).toContain("currentColor");
});

it("resolves a bundled lucide alias to its parent icon", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const alias = await generator.generate("icon:lucide-alarm-check", { preflights: false });
  const parent = await generator.generate("icon:lucide-alarm-clock-check", { preflights: false });

  expect([...alias.matched]).toEqual(["icon:lucide-alarm-check"]);
  const aliasSvg = /url\("data:image\/svg\+xml;utf8,([^"]+)"\)/.exec(alias.css)?.[1];
  const parentSvg = /url\("data:image\/svg\+xml;utf8,([^"]+)"\)/.exec(parent.css)?.[1];
  expect(aliasSvg).toEqual(parentSvg);
});

it("emits nothing for a collection without bundled data or a collections entry", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { css, matched } = await generator.generate(["icon:tabler-sun", "icon:mdi-alarm"], { preflights: false, minify: true });

  expect([...matched]).toEqual([]);
  expect(String(css ?? "")).toEqual("");
});

it("limits bundled collections to the ones collections names, and always adds custom ones", async () => {
  const mine = { a: SVG };
  const tokens = ["icon:lucide-house", "icon:carbon-sun", "icon:logo-github", "icon:crypto-btc", "icon:mine-a", "icon:lucide-a"];
  const bundled = ["icon:lucide-house", "icon:carbon-sun", "icon:logo-github", "icon:crypto-btc"];
  const cases: [collections: IconsOptions["collections"], matched: string[]][] = [
    [undefined, bundled],
    [[], bundled],
    [{}, bundled],
    [["lucide"], ["icon:lucide-house"]],
    [{ lucide: true }, ["icon:lucide-house"]],
    [
      ["lucide", "carbon"],
      ["icon:lucide-house", "icon:carbon-sun"],
    ],
    [{ lucide: true, mine }, ["icon:lucide-house", "icon:mine-a"]],
    [{ mine }, [...bundled, "icon:mine-a"]],
    [{ lucide: mine }, ["icon:carbon-sun", "icon:logo-github", "icon:crypto-btc", "icon:lucide-a"]],
  ];
  for (const [collections, expected] of cases) {
    const preset = presetIcons({ collections });
    const generator = await createGenerator({ presets: [preset] });
    const { matched } = await generator.generate(tokens, { preflights: false });
    expect([...matched].sort()).toEqual([...expected].sort());
    for (const token of tokens) {
      const resolved = await (preset.api as IconsAPI).resolveIcon(token.slice("icon:".length));
      expect(resolved !== undefined).toEqual(expected.includes(token));
    }
  }
});

it("ignores a collections entry that is null or false", async () => {
  const collections = { my: null, lucide: false } as unknown as IconsOptions["collections"];
  const generator = await createGenerator({ presets: [presetIcons({ collections })] });
  const { matched } = await generator.generate(new Set(["icon:lucide-house", "icon:carbon-sun"]), { preflights: false });
  expect([...matched].sort()).toEqual(["icon:carbon-sun", "icon:lucide-house"]);
});

it("rejects a collections name that is no bundled collection and has no data", () => {
  const message = '[@teacss/preset-icons] collections: "tabler" is not a bundled collection (carbon, crypto, flagpack, logo, lucide); give it data or a loader';
  expect(() => presetIcons({ collections: ["lucide", "tabler"] })).toThrow(message);
  expect(() => presetIcons({ collections: { tabler: true } })).toThrow(message);
});

it("exposes the same public symbols from Node and browser entries", () => {
  expect(Object.keys(nodeEntry).sort()).toEqual(Object.keys(browserEntry).sort());
});

it("generates an icon utility with the canonical icon:name syntax", async () => {
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: { test: { tea: SVG } },
      }),
    ],
  });

  const { css, matched } = await generator.generate("icon:test-tea", { preflights: false });

  expect([...matched]).toEqual(["icon:test-tea"]);
  expect(css).toContain("icon\\:test-tea");
  // A currentColor SVG resolves in "mask" mode → mask + currentColor.
  expect(css.toLowerCase()).toContain("mask");
  expect(css).toContain("currentColor");
  expect(css).toContain("display:inline-block");
  expect(css).toContain("background-image:none");
});

it("rejects legacy, extra-colon, and malformed icon utility names", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { tea: SVG } } })],
  });

  const legacy = await generator.generate("i-test-tea", { preflights: false });
  const extraColon = await generator.generate("icon:test:tea", { preflights: false });
  const emptyValue = await generator.generate("icon:", { preflights: false });
  const missingIcon = await generator.generate("icon:test-", { preflights: false });
  const emptySegment = await generator.generate("icon:test--tea", { preflights: false });

  expect([...legacy.matched]).toEqual([]);
  expect([...extraColon.matched]).toEqual([]);
  expect([...emptyValue.matched]).toEqual([]);
  expect([...missingIcon.matched]).toEqual([]);
  expect([...emptySegment.matched]).toEqual([]);
});

it("supports collection names with more than three hyphen-separated parts", async () => {
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: { "fluent-emoji-high-contrast": { tea: SVG } },
      }),
    ],
  });

  const { matched } = await generator.generate("icon:fluent-emoji-high-contrast-tea", { preflights: false });

  expect([...matched]).toEqual(["icon:fluent-emoji-high-contrast-tea"]);
});

const BG_SVG = '<svg viewBox="0 0 24 24"><path fill="#f00" d="M4 4h16v16H4z"/></svg>'; // no currentColor

it("uses the longest known collection prefix without data-dependent fallback", async () => {
  const calls: string[] = [];
  const record = (collection: string) => async (name: string) => {
    calls.push(`${collection}:${name}`);
    return collection === "test" && name === "icons-tea" ? SVG : undefined;
  };
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: record("test"), "test-icons": record("test-icons") } })],
  });

  const { matched } = await generator.generate("icon:test-icons-tea", { preflights: false });

  // `test-icons` wins the split, so the shorter `test` collection that would
  // have resolved `icons-tea` is never consulted.
  expect([...matched]).toEqual([]);
  expect(calls).toEqual(["test-icons:tea"]);
});

it("uses background mode for a non-currentColor icon", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { box: BG_SVG } } })],
  });

  const { css } = await generator.generate("icon:test-box", { preflights: false });

  expect(css).toContain("background:");
  expect(css).toContain("data:image/svg+xml");
  expect(css).toContain("display:inline-block");
  expect(css).toContain("-webkit-mask:none");
  expect(css).toContain("mask:none");
});

it("treats currentColor case-insensitively in auto mode", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { tea: SVG.replace("currentColor", "currentcolor") } } })],
  });

  const { css } = await generator.generate("icon:test-tea", { preflights: false });

  expect(css.toLowerCase()).toContain("-webkit-mask");
  expect(css).not.toContain("background:url(");
});

it("supports explicit per-icon mask and background modes", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { box: BG_SVG, tea: SVG } } })],
  });

  const forcedBackground = await generator.generate("icon:test-tea?bg", { preflights: false });
  const forcedMask = await generator.generate("icon:test-box?mask", { preflights: false });

  expect(forcedBackground.css).toContain("background:url(");
  expect(forcedBackground.css).toContain("mask:none");
  expect(forcedMask.css).toContain("-webkit-mask:var(--tea-icon) no-repeat");
  expect(forcedMask.css).toContain("background-image:none");
});

it("passes canonical icon metadata to the CSS processor", async () => {
  let metadata: unknown;
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: { test: { tea: SVG } },
        processor: (_css, meta) => {
          metadata = meta;
        },
      }),
    ],
  });
  await generator.generate("icon:test-tea", { preflights: false });
  expect(metadata).toMatchObject({ collection: "test", name: "tea", mode: "mask", svg: expect.any(String) });
  expect(Object.keys(metadata as object).sort()).toEqual(["collection", "mode", "name", "svg"]);
});

it("awaits an asynchronous CSS processor", async () => {
  const processorStarted = deferred<void>();
  const releaseProcessor = deferred<void>();
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: { test: { tea: SVG } },
        processor: async (cssObject) => {
          processorStarted.resolve();
          await releaseProcessor.promise;
          cssObject.opacity = "0.5";
        },
      }),
    ],
  });

  let generationCompleted = false;
  const generation = generator.generate("icon:test-tea", { preflights: false }).then((result) => {
    generationCompleted = true;
    return result;
  });
  await processorStarted.promise;
  await Promise.resolve();
  const completedBeforeProcessorRelease = generationCompleted;
  releaseProcessor.resolve();

  const { css } = await generation;
  expect(completedBeforeProcessorRelease).toEqual(false);
  expect(css).toContain("opacity:0.5");
});

it("does not match noncanonical or legacy utility prefixes", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { box: BG_SVG } } })],
  });

  const custom = await generator.generate("glyph:test-box", { preflights: false });
  const legacy = await generator.generate("i-test-box", { preflights: false });

  expect([...custom.matched]).toEqual([]);
  expect([...legacy.matched]).toEqual([]);
});

it("registers the configured icon layer priority", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { tea: SVG } }, layer: "glyphs" })],
  });

  expect(generator.config.layers?.glyphs).toEqual(-30);
});

it("does not consult a collection loader for malformed icon names", async () => {
  let calls = 0;
  const preset = presetIcons({
    collections: {
      test: async () => {
        calls++;
        return SVG;
      },
    },
  });
  const api = preset.api as IconsAPI;

  const missingIcon = await api.resolveIcon("test-");
  const emptySegment = await api.resolveIcon("test--tea");
  const extraColon = await api.resolveIcon("test:tea");

  expect(missingIcon).toEqual(undefined);
  expect(emptySegment).toEqual(undefined);
  expect(extraColon).toEqual(undefined);
  expect(calls).toEqual(0);
});

it("lets a mask icon inherit the parent's forced text color, and leaves background icons alone", async () => {
  const generator = await createGenerator({ presets: [presetIcons({ collections: { test: { box: SVG } } })] });

  const mask = await generator.generate("icon:test-box?mask", { preflights: false });
  const background = await generator.generate("icon:test-box?bg", { preflights: false });

  expect(mask.css).toContain("color:inherit;forced-color-adjust:preserve-parent-color;");
  expect(background.css).not.toContain("forced-color-adjust");
});

it("applies Iconify flips and rotations from icons, aliases and the collection", async () => {
  const body = '<path d="M0 0h1v1H0z"/>';
  const wide = { body, left: 1, top: 2, width: 24, height: 16 };
  const preset = presetIcons({
    collections: {
      flipped: () => ({
        prefix: "flipped",
        icons: { wide, hf: { ...wide, hFlip: true }, r1: { ...wide, rotate: 1 }, hr: { ...wide, hFlip: true, rotate: 1 } },
        aliases: { "wide-h": { parent: "wide", hFlip: true }, "hf-h": { parent: "hf", hFlip: true } },
      }),
      spun: () => ({ prefix: "spun", rotate: 1, hFlip: true, width: 24, height: 12, icons: { a: { body } } }),
    },
  });
  const api = preset.api as IconsAPI;
  const svg = async (name: string) => (await api.resolveIcon(name))?.svg;
  const viewed = (viewBox: string, size: string, content: string) => `<svg viewBox="${viewBox}" ${size} xmlns="http://www.w3.org/2000/svg" >${content}</svg>`;
  const wideSize = 'width="1.5em" height="1em"';
  const tallSize = 'width="0.67em" height="1em"';

  expect(await svg("flipped-hf")).toBe(viewed("0 0 24 16", wideSize, `<g transform="translate(25 -2) scale(-1 1)">${body}</g>`));
  expect(await svg("flipped-r1")).toBe(viewed("2 1 16 24", tallSize, `<g transform="rotate(90 10 10)">${body}</g>`));
  expect(await svg("flipped-hr")).toBe(viewed("0 0 16 24", tallSize, `<g transform="rotate(90 8 8) translate(25 -2) scale(-1 1)">${body}</g>`));
  expect(await svg("flipped-wide-h")).toBe(viewed("0 0 24 16", wideSize, `<g transform="translate(25 -2) scale(-1 1)">${body}</g>`));
  expect(await svg("flipped-hf-h")).toBe(viewed("1 2 24 16", wideSize, body));
  expect(await svg("spun-a")).toBe(viewed("0 0 12 24", 'width="0.5em" height="1em"', `<g transform="rotate(90 6 6) translate(24 0) scale(-1 1)">${body}</g>`));
});

it("resolves a locally supplied collection alongside the bundled data", async () => {
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: {
          "future-icons": () => ({
            prefix: "future-icons",
            width: 24,
            height: 24,
            icons: { tea: { body: '<path d="M0 0h24v24H0z"/>' } },
          }),
        },
      }),
    ],
  });

  const { matched } = await generator.generate(["icon:future-icons-tea", "icon:lucide-house"], { preflights: false });

  expect([...matched].sort()).toEqual(["icon:future-icons-tea", "icon:lucide-house"]);
});

it("calls a missing custom collection loader only once in the Node entry", async () => {
  let calls = 0;
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: {
          test: async () => {
            calls++;
            return undefined;
          },
        },
      }),
    ],
  });

  const { matched } = await generator.generate("icon:test-missing", { preflights: false });

  expect([...matched]).toEqual([]);
  expect(calls).toEqual(1);
});

it("resolves concurrent icon rules from the one bundled dataset", async () => {
  const generator = await createGenerator({ presets: [presetIcons()] });

  const { matched } = await generator.generate("icon:lucide-sun icon:lucide-moon icon:lucide-house", { preflights: false });

  expect([...matched].sort()).toEqual(["icon:lucide-house", "icon:lucide-moon", "icon:lucide-sun"]);
});

it("prints nothing when a collection loader throws", async () => {
  // @iconify/utils warns with a raw stack on both throw paths and consults
  // neither its own `warn` option nor this preset's options, so the preset
  // guards the loader. Asserting silence keeps this test quiet by construction.
  const seen: unknown[][] = [];
  const restore = console.warn;
  console.warn = (...args: unknown[]) => void seen.push(args);

  try {
    const generator = await createGenerator({
      presets: [
        presetIcons({
          collections: {
            test: async () => {
              throw new Error("unreadable collection data");
            },
          },
        }),
      ],
    });

    // Silence must not come from generation dying: the bundled icon still resolves.
    const { matched } = await generator.generate(["icon:test-missing", "icon:lucide-house"], { preflights: false, minify: true });

    expect([...matched]).toEqual(["icon:lucide-house"]);
  } finally {
    console.warn = restore;
  }

  expect(seen).toEqual([]);
});

it("tags the preset with the raw factory options for engine facades", () => {
  const ICONS = Symbol.for("@teacss/preset-icons/options");
  const options = { scale: 1.2, collections: { lucide: async () => ({ prefix: "lucide", icons: {} }) } };
  const preset = presetIcons(options) as unknown as Record<symbol, unknown>;
  expect(preset[ICONS]).toBe(options);
  expect((presetIcons() as unknown as Record<symbol, unknown>)[ICONS]).toEqual({});
  expect(Object.getOwnPropertyDescriptor(preset, ICONS)?.enumerable).toBe(false);
  expect((browserEntry.presetIcons() as unknown as Record<symbol, unknown>)[ICONS]).toEqual({});
});

it("reports a missing icon as an unmatched token and accepts no warn option", async () => {
  const seen: unknown[][] = [];
  const restore = console.warn;
  console.warn = (...args: unknown[]) => void seen.push(args);
  try {
    const generator = await createGenerator({ unmatched: "warn", presets: [presetIcons()] });
    const { diagnostics } = await generator.generate(["icon:lucide-no-such-glyph", "icon:lucide-house"], { preflights: false });
    expect(diagnostics?.unmatched?.map(({ token }) => token)).toEqual(["icon:lucide-no-such-glyph"]);
  } finally {
    console.warn = restore;
  }
  expect(seen.map((args) => args.join(" "))).toEqual(['[Teacss] unmatched token "icon:lucide-no-such-glyph"']);
  // @ts-expect-error `warn` is not an icons option.
  presetIcons({ warn: true });
});
