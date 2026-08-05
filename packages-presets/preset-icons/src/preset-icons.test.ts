import { expect, it } from "bun:test";
import type { IconifyJSON } from "@iconify/types";
import { createGenerator } from "@teacss/core";
import * as browserEntry from "./browser";
import * as nodeEntry from "./index";
import presetIcons, { createCDNFetchLoader, createPresetIcons, type IconsAPI, icons } from "./index";

const SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v16H4z"/></svg>';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

it("recognizes current Iconify collections without dropping legacy names", () => {
  expect(icons.includes("at-icons")).toEqual(true);
  expect(icons.includes("ginetex")).toEqual(true);
  expect(icons.includes("griddy-icons")).toEqual(true);
  expect(icons.includes("osmic")).toEqual(true);
  expect(icons.includes("pinhead")).toEqual(true);
  expect(icons.includes("selfhst")).toEqual(true);
  expect(icons.includes("bubbles")).toEqual(true);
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
  const factory = createPresetIcons(async () => async (collection, name) => {
    calls.push(`${collection}:${name}`);
    return collection === "test" && name === "icons-tea" ? SVG : undefined;
  });
  const generator = await createGenerator({
    presets: [factory({ iconifyCollectionsNames: ["test", "test-icons"] })],
  });

  const { matched } = await generator.generate("icon:test-icons-tea", { preflights: false });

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

it("does not initialize a loader for malformed icon names", async () => {
  let initializations = 0;
  const factory = createPresetIcons(async () => {
    initializations++;
    return async () => SVG;
  });
  const preset = factory({ collections: { test: { tea: SVG } } });
  const api = preset.api as IconsAPI;

  const missingIcon = await api.resolveIcon("test-");
  const emptySegment = await api.resolveIcon("test--tea");
  const extraColon = await api.resolveIcon("test:tea");

  expect(missingIcon).toEqual(undefined);
  expect(emptySegment).toEqual(undefined);
  expect(extraColon).toEqual(undefined);
  expect(initializations).toEqual(0);
});

it("retries a CDN collection after a transient fetch failure", async () => {
  let calls = 0;
  const loader = createCDNFetchLoader(async () => {
    calls++;
    if (calls === 1) throw new Error("temporary failure");
    return {
      prefix: "academicons",
      width: 24,
      height: 24,
      icons: { tea: { body: '<path d="M0 0h24v24H0z"/>' } },
    };
  }, "https://cdn.example/");

  let rejected = false;
  try {
    await loader("academicons", "tea", {});
  } catch {
    rejected = true;
  }
  expect(rejected).toEqual(true);

  const svg = await loader("academicons", "tea", {});
  expect(calls).toEqual(2);
  expect(svg?.includes("<svg")).toEqual(true);
});

it("rejects malformed CDN collection data with a clear error", async () => {
  const loader = createCDNFetchLoader(async () => ({}) as unknown as IconifyJSON, "https://cdn.example/");
  let message = "";

  try {
    await loader("academicons", "tea", {});
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }

  expect(message).toEqual('Invalid Iconify collection data for "academicons"');
});

it("uses a custom CDN fetcher from the Node entry", async () => {
  let requestedUrl = "";
  const generator = await createGenerator({
    presets: [
      presetIcons({
        cdn: "invalid:///",
        iconifyCollectionsNames: ["future-icons"],
        customFetch: async (url) => {
          requestedUrl = url;
          return {
            prefix: "future-icons",
            width: 24,
            height: 24,
            icons: { tea: { body: '<path d="M0 0h24v24H0z"/>' } },
          };
        },
      }),
    ],
  });

  const { matched } = await generator.generate("icon:future-icons-tea", { preflights: false });

  expect([...matched]).toEqual(["icon:future-icons-tea"]);
  expect(requestedUrl).toEqual("invalid:///@iconify-json/future-icons/icons.json");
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

it("initializes one icon loader for concurrent icon rules", async () => {
  const loaderStarted = deferred<void>();
  const releaseLoader = deferred<void>();
  let initializations = 0;
  const factory = createPresetIcons(async () => {
    initializations++;
    loaderStarted.resolve();
    await releaseLoader.promise;
    return async () => SVG;
  });
  const generator = await createGenerator({
    presets: [factory({ collections: { test: { one: SVG, two: SVG } } })],
  });

  const generation = generator.generate("icon:test-one icon:test-two", { preflights: false });
  await loaderStarted.promise;
  await Promise.resolve();
  const concurrentInitializations = initializations;
  releaseLoader.resolve();

  const { matched } = await generation;
  expect([...matched].sort()).toEqual(["icon:test-one", "icon:test-two"]);
  expect(concurrentInitializations).toEqual(1);
  expect(initializations).toEqual(1);
});

it("retries icon loader initialization after a failure", async () => {
  let initializations = 0;
  const factory = createPresetIcons(async () => {
    initializations++;
    if (initializations === 1) throw new Error("temporary loader failure");
    return async () => SVG;
  });
  const generator = await createGenerator({
    presets: [factory({ collections: { test: { one: SVG, two: SVG } } })],
  });

  let rejected = false;
  try {
    await generator.generate("icon:test-one", { preflights: false });
  } catch {
    rejected = true;
  }
  expect(rejected).toEqual(true);

  const { matched } = await generator.generate("icon:test-two", { preflights: false });
  expect([...matched]).toEqual(["icon:test-two"]);
  expect(initializations).toEqual(2);
});

it("degrades a failing CDN fetch to a warning instead of aborting generation", async () => {
  const generator = await createGenerator({
    presets: [
      presetIcons({
        warn: true,
        cdn: "https://cdn.example/",
        customFetch: async (url: string) => {
          throw new Error(`404 ${url}`);
        },
      }),
    ],
  });

  const result = await generator.generate(["icon:mdi-alarm", "icon:test-missing"], { preflights: false, minify: true });
  expect([...result.matched]).toEqual([]);
  expect(String(result.css ?? "")).toEqual("");
});
