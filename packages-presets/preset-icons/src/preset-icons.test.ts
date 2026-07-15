import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import presetIcons, { createCDNFetchLoader, createPresetIcons, icons } from "./index";

const SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h16v16H4z"/></svg>';

it("recognizes current Iconify collections without dropping legacy names", () => {
  expect(icons.includes("at-icons")).toEqual(true);
  expect(icons.includes("ginetex")).toEqual(true);
  expect(icons.includes("osmic")).toEqual(true);
  expect(icons.includes("pinhead")).toEqual(true);
  expect(icons.includes("selfhst")).toEqual(true);
  expect(icons.includes("bubbles")).toEqual(true);
});

it("generates an icon utility from an inline custom collection (offline)", async () => {
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: { test: { tea: SVG } },
      }),
    ],
  });

  const { css } = await generator.generate("i-test-tea", { preflights: false });

  expect(css).toContain("i-test-tea");
  // A currentColor SVG resolves in "mask" mode → mask + currentColor.
  expect(css.toLowerCase()).toContain("mask");
  expect(css).toContain("currentColor");
});

it("requires exactly one colon between a non-empty collection and icon name", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { tea: SVG } } })],
  });

  const valid = await generator.generate("i-test:tea", { preflights: false });
  const extraColon = await generator.generate("i-test:tea:extra", { preflights: false });
  const emptyCollection = await generator.generate("i-:tea", { preflights: false });
  const emptyName = await generator.generate("i-test:", { preflights: false });

  expect([...valid.matched]).toEqual(["i-test:tea"]);
  expect([...extraColon.matched]).toEqual([]);
  expect([...emptyCollection.matched]).toEqual([]);
  expect([...emptyName.matched]).toEqual([]);
});

it("supports collection names with more than three hyphen-separated parts", async () => {
  const generator = await createGenerator({
    presets: [
      presetIcons({
        collections: { "fluent-emoji-high-contrast": { tea: SVG } },
      }),
    ],
  });

  const { matched } = await generator.generate("i-fluent-emoji-high-contrast-tea", { preflights: false });

  expect([...matched]).toEqual(["i-fluent-emoji-high-contrast-tea"]);
});

const BG_SVG = '<svg viewBox="0 0 24 24"><path fill="#f00" d="M4 4h16v16H4z"/></svg>'; // no currentColor

it("uses background mode for a non-currentColor icon", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ collections: { test: { box: BG_SVG } } })],
  });

  const { css } = await generator.generate("i-test-box", { preflights: false });

  expect(css).toContain("background:");
  expect(css).toContain("data:image/svg+xml");
  expect(css.toLowerCase()).not.toContain("-webkit-mask");
});

it("honors a custom prefix option", async () => {
  const generator = await createGenerator({
    presets: [presetIcons({ prefix: "icon-", collections: { test: { box: BG_SVG } } })],
  });

  const { css, matched } = await generator.generate("icon-test-box", { preflights: false });

  expect([...matched]).toContain("icon-test-box");
  expect(css).toContain("icon-test-box");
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

  const { matched } = await generator.generate("i-future-icons-tea", { preflights: false });

  expect([...matched]).toEqual(["i-future-icons-tea"]);
  expect(requestedUrl).toEqual("invalid:///@iconify-json/future-icons/icons.json");
});

it("initializes one icon loader for concurrent icon rules", async () => {
  let initializations = 0;
  const factory = createPresetIcons(async () => {
    initializations++;
    await new Promise((resolve) => setTimeout(resolve, 20));
    return async () => SVG;
  });
  const generator = await createGenerator({
    presets: [factory({ collections: { test: { one: SVG, two: SVG } } })],
  });

  const { matched } = await generator.generate("i-test-one i-test-two", { preflights: false });

  expect([...matched].sort()).toEqual(["i-test-one", "i-test-two"]);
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
    await generator.generate("i-test-one", { preflights: false });
  } catch {
    rejected = true;
  }
  expect(rejected).toEqual(true);

  const { matched } = await generator.generate("i-test-two", { preflights: false });
  expect([...matched]).toEqual(["i-test-two"]);
  expect(initializations).toEqual(2);
});
