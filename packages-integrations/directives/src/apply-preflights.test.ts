import { expect, it } from "bun:test";
import { createGenerator, type PreflightContext, type StringifiedUtil } from "@teacss/core";
import { generateApplyPreflights } from "./apply-preflights";

it("does not evaluate preflights for an empty apply payload", async () => {
  let calls = 0;
  const generator = await createGenerator({
    preflights: [
      {
        getCSS() {
          calls++;
          return ":root{--static:1}";
        },
      },
    ],
  });
  expect(await generateApplyPreflights(generator, [])).toEqual("");
  expect(calls).toEqual(0);
});

it("preserves asynchronous preflight receivers without changing the original generator", async () => {
  const preflight = {
    value: "red",
    async getCSS({ generated }: PreflightContext) {
      await Promise.resolve();
      return generated?.length ? `:root{--used:${this.value}}` : undefined;
    },
  };
  const generator = await createGenerator({ rules: [["test:used", { color: "var(--used)" }]], safelist: ["test:used"], preflights: [preflight] });
  const config = generator.config;
  const generated = await generator.parseToken("test:used", "-");
  const css = await generateApplyPreflights(generator, generated!);
  expect(css.includes(":root{--used:red}")).toEqual(true);
  expect(css.includes(".test\\:used{")).toEqual(false);
  expect(generator.config).toEqual(config);
  expect(generator.config === config).toEqual(true);
  expect((await generator.generate([], { safelist: false })).css).toEqual("");
});

it("keeps output layer aliases, disabled layer wrapping and custom ordering", async () => {
  const generator = await createGenerator({
    rules: [["test:used", { color: "var(--used)" }]],
    outputToCssLayers: { cssLayerName: (layer) => (layer === "first" ? null : `tea-${layer}`) },
    sortLayers: (layers) => layers.reverse(),
    preflights: [
      { layer: "first", getCSS: ({ generated }) => (generated?.length ? ":root{--first:1}" : undefined) },
      { layer: "second", getCSS: ({ generated }) => (generated?.length ? ":root{--second:2}" : undefined) },
    ],
  });
  const generated = await generator.parseToken("test:used", "-");
  const css = await generateApplyPreflights(generator, generated!);
  expect(css.indexOf(":root{--second:2}") < css.indexOf(":root{--first:1}")).toEqual(true);
  expect(css.includes("@layer tea-second{")).toEqual(true);
  expect(css.includes("@layer first{")).toEqual(false);
  expect(css.includes("@layer tea-first{")).toEqual(false);
});

it("rejects dependencies resolved across an asynchronous config replacement", async () => {
  let release!: () => void;
  let started!: () => void;
  const blocked = new Promise<void>((resolve) => {
    release = resolve;
  });
  const entered = new Promise<void>((resolve) => {
    started = resolve;
  });
  const generator = await createGenerator({
    rules: [["test:used", { color: "var(--used)" }]],
    preflights: [
      {
        async getCSS({ generated }) {
          started();
          await blocked;
          return generated?.length ? ":root{--used:red}" : undefined;
        },
      },
    ],
  });
  const generated = await generator.parseToken("test:used", "-");
  const pending = generateApplyPreflights(generator, generated!);
  await entered;
  await generator.setConfig({ rules: [["test:used", { color: "blue" }]] });
  release();
  await expect(pending).rejects.toThrow("Configuration changed while generating @apply dependencies");
});

it("skips absent preflight hooks instead of rejecting a configuration Core accepts", async () => {
  const generator = await createGenerator({ rules: [["test:used", { color: "red" }]], preflights: [{}] as never });
  expect((await generator.generate(["test:used"])).css.includes("color:red")).toEqual(true);
  expect(await generateApplyPreflights(generator, (await generator.parseToken("test:used", "-"))!)).toEqual("");
});

it("ignores ambient preflight fields while preserving class prototype hooks", async () => {
  class DependencyPreflight {
    getCSS({ generated }: PreflightContext) {
      return generated?.length ? ":root{--used:red}" : undefined;
    }
  }
  const generator = await createGenerator({
    rules: [["test:used", { color: "var(--used)" }]],
    preflights: [{} as never, new DependencyPreflight()],
    outputToCssLayers: true,
  });
  const generated = (await generator.parseToken("test:used", "-"))!;
  const hookDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "getCSS");
  const layerDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "layer");
  Object.defineProperty(Object.prototype, "getCSS", {
    configurable: true,
    value: () => {
      throw new Error("ambient hook");
    },
  });
  Object.defineProperty(Object.prototype, "layer", { configurable: true, value: "inherited" });
  try {
    const css = await generateApplyPreflights(generator, generated);
    expect(css.includes("@layer preflights{")).toEqual(true);
    expect(css.includes("inherited")).toEqual(false);
  } finally {
    if (hookDescriptor) Object.defineProperty(Object.prototype, "getCSS", hookDescriptor);
    else Reflect.deleteProperty(Object.prototype, "getCSS");
    if (layerDescriptor) Object.defineProperty(Object.prototype, "layer", layerDescriptor);
    else Reflect.deleteProperty(Object.prototype, "layer");
  }
});

it("isolates hook mutations from the applied tuples and nested dependency metadata", async () => {
  const generated: StringifiedUtil[] = [[0, ".\\-", "color:var(--used);", undefined, { custom: { preflightKeys: ["--used"] } }, undefined, undefined]];
  const generator = await createGenerator({
    preflights: [
      {
        getCSS({ generated }) {
          if (!generated?.length) return;
          (generated[0] as unknown as string[])[2] = "color:blue;";
          generated[0][4]!.custom!.preflightKeys.push("--unexpected");
          return ":root{--used:red}";
        },
      },
    ],
  });
  expect((await generateApplyPreflights(generator, generated)).includes("--used:red")).toEqual(true);
  expect(generated[0][2]).toEqual("color:var(--used);");
  expect(generated[0][4]!.custom!.preflightKeys).toEqual(["--used"]);
});

it("only globalizes dependency selectors for conventional CSS Modules filenames", async () => {
  const generator = await createGenerator({
    rules: [["test:used", { color: "var(--used)" }]],
    preflights: [{ getCSS: ({ generated }) => (generated?.length ? ".dark{--used:red}" : undefined) }],
  });
  const generated = (await generator.parseToken("test:used", "-"))!;
  expect((await generateApplyPreflights(generator, generated, "styles.module.css?direct#id")).includes(":global(.dark)")).toEqual(true);
  expect((await generateApplyPreflights(generator, generated, "styles.module.postcss")).includes(":global(.dark)")).toEqual(true);
  expect((await generateApplyPreflights(generator, generated, "styles.module.scss")).includes(":global(.dark)")).toEqual(true);
  expect((await generateApplyPreflights(generator, generated, "styles.module.sass")).includes(":global(.dark)")).toEqual(true);
  expect((await generateApplyPreflights(generator, generated, "styles.module.less")).includes(":global(.dark)")).toEqual(true);
  expect((await generateApplyPreflights(generator, generated, "styles.module.styl")).includes(":global(.dark)")).toEqual(true);
  expect((await generateApplyPreflights(generator, generated, "styles.module.stylus#id")).includes(":global(.dark)")).toEqual(true);
  expect((await generateApplyPreflights(generator, generated, "styles.css")).includes(":global(")).toEqual(false);
  expect((await generateApplyPreflights(generator, generated, "styles.module.css.map")).includes(":global(")).toEqual(false);
  expect((await generateApplyPreflights(generator, generated, "styles.css?source=styles.module.css")).includes(":global(")).toEqual(false);
  expect((await generateApplyPreflights(generator, generated)).includes(":global(")).toEqual(false);
});

it("globalizes complete selectors inside layers and media without changing keyframe offsets", async () => {
  const generator = await createGenerator({
    rules: [["test:used", { color: "var(--used)" }]],
    outputToCssLayers: true,
    preflights: [
      {
        layer: "theme",
        getCSS: ({ generated }) => (generated?.length ? "@media (prefers-color-scheme:dark){:where(.dark),.theme-ocean>.child{--used:red}}@keyframes pulse{from{opacity:0}50%,to{opacity:1}}@-webkit-keyframes pulse{0%{opacity:0}100%{opacity:1}}@font-face{font-family:example;src:url(example.woff2)}" : undefined),
      },
    ],
  });
  const css = await generateApplyPreflights(generator, (await generator.parseToken("test:used", "-"))!, "styles.module.css");
  expect(css.includes("@layer theme{")).toEqual(true);
  expect(css.includes("@media (prefers-color-scheme:dark){:global(:where(.dark)),:global(.theme-ocean>.child){--used:red}")).toEqual(true);
  expect(css.includes("@keyframes pulse{from{opacity:0}50%,to{opacity:1}}")).toEqual(true);
  expect(css.includes("@-webkit-keyframes pulse{0%{opacity:0}100%{opacity:1}}")).toEqual(true);
  expect(css.includes("@font-face{font-family:example;src:url(example.woff2)}")).toEqual(true);
});

it("globalizes scope roots and limits together with dependency declarations", async () => {
  const generator = await createGenerator({
    rules: [["test:used", { color: "var(--used)" }]],
    preflights: [{ getCSS: ({ generated }) => (generated?.length ? '@scope (:where(html.night,[data-css-appearance="dark"])) to (:scope :where([data-css-primary],.day)){:where(:scope){--used:red}}' : undefined) }],
  });
  const generated = (await generator.parseToken("test:used", "-"))!;
  const css = await generateApplyPreflights(generator, generated, "styles.module.css");
  expect(css).toContain('@scope (:global(:where(html.night,[data-css-appearance="dark"]))) to (:global(:scope :where([data-css-primary],.day)))');
  expect(css).toContain(":global(:where(:scope)){--used:red}");
  expect(await generateApplyPreflights(generator, generated, "styles.css")).not.toContain(":global(");
});
