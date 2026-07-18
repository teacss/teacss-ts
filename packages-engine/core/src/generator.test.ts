import { expect, test } from "bun:test";
import { createGenerator, hasScopePlaceholder, symbols } from "./generator";
import type { CSSObjectInput, Rule } from "./types";
import { CountableSet } from "./utils";

test("does not merge an extractor accumulator into itself", async () => {
  const generator = await createGenerator({
    extractorDefault: false,
    extractors: [
      {
        name: "return-accumulator",
        extract({ code, extracted }) {
          extracted.add(code);
          return extracted;
        },
      },
    ],
  });
  const extracted = new CountableSet<string>();

  await generator.applyExtractors("token", undefined, extracted);

  expect(extracted.getCount("token")).toEqual(1);
});

test("reports cached equivalent tokens without exposing parse cache tuples", async () => {
  const generator = await createGenerator({
    rules: [
      ["alias-a", { color: "red" }],
      ["alias-b", { color: "red" }],
      ["other", { color: "blue" }],
    ],
    variants: [
      (matcher) =>
        matcher.startsWith("hover:")
          ? {
              matcher: matcher.slice("hover:".length),
              selector: (selector) => `${selector}:hover`,
            }
          : undefined,
    ],
  });

  await generator.generate(["alias-a", "alias-b", "other", "hover:alias-a"], { preflights: false });
  await generator.parseToken("alias-a", "-");

  expect(generator.getCachedEquivalentTokens("alias-a").sort()).toEqual(["alias-a", "alias-b"]);
  expect(generator.getCachedEquivalentTokens("other")).toEqual(["other"]);
  expect(generator.getCachedEquivalentTokens("missing")).toEqual(["missing"]);
});

test("generator runtime caches keep Map and Set behavior while bounding storage", async () => {
  const generator = await createGenerator();

  for (let index = 0; index <= 10_000; index++) {
    generator.cache.set(String(index), null);
    generator.blocked.add(String(index));
  }

  expect(generator.cache instanceof Map).toEqual(true);
  expect(generator.blocked instanceof Set).toEqual(true);
  expect(generator.cache.size).toEqual(10_000);
  expect(generator.blocked.size).toEqual(10_000);
  expect(generator.cache.has("0")).toEqual(false);
  expect(generator.blocked.has("0")).toEqual(false);
});

test("generation does not mutate rule result entries", async () => {
  let bodyKey = "";
  let entries: [string, string][] = [];
  const generator = await createGenerator({
    rules: [
      [
        /^raw-body$/,
        (_match, context) => {
          bodyKey = context.symbols.body as unknown as string;
          entries = [[bodyKey, "color:red;"]];
          return entries;
        },
      ],
    ],
  });

  const result = await generator.generate("raw-body", { preflights: false, minify: true });

  expect(result.css).toEqual(".raw-body{color:red;}");
  expect(entries).toEqual([[bodyKey, "color:red;"]]);
});

test("shortcut details keep rule order stable across async completion", async () => {
  let resumeSlow!: () => void;
  const slowReady = new Promise<void>((resolve) => {
    resumeSlow = resolve;
  });
  const generator = await createGenerator({
    envMode: "dev",
    rules: [
      [
        /^slow$/,
        async () => {
          await slowReady;
          return { color: "red" };
        },
      ],
      [
        /^fast$/,
        () => {
          resumeSlow();
          return { display: "block" };
        },
      ],
    ],
    shortcuts: { combined: "slow fast" },
  });

  const result = await generator.generate("combined", { extendedInfo: true, preflights: false });
  const rules = result.matched.get("combined")?.data[0][5]?.rules;

  expect(rules?.map((rule) => rule[2]?.__index)).toEqual([0, 1]);
});

test("top-level shortcut misses do not rematch an already normalized token", async () => {
  let variantCalls = 0;
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    shortcuts: { alias: "plain" },
    variants: [
      {
        match() {
          variantCalls++;
          return undefined;
        },
      },
    ],
  });

  const parsed = await generator.parseToken("plain");

  expect(parsed?.map((item) => item[2])).toEqual(["color:red;"]);
  expect(variantCalls).toEqual(1);
});

test("recursive shortcuts still match variants inside an expansion", async () => {
  const generator = await createGenerator({
    rules: [["plain", { color: "red" }]],
    shortcuts: { inner: "plain", outer: "hover:inner" },
    variants: [
      (matcher) =>
        matcher.startsWith("hover:")
          ? {
              matcher: matcher.slice("hover:".length),
              selector: (selector) => `${selector}:hover`,
            }
          : undefined,
    ],
  });

  const result = await generator.generate("outer", { minify: true, preflights: false });

  expect(result.css).toEqual(".outer:hover{color:red;}");
});

test("generation keeps input order across async token completion", async () => {
  let generatedBodies: string[] = [];
  let resumeSlow!: () => void;
  const slowReady = new Promise<void>((resolve) => {
    resumeSlow = resolve;
  });
  const generator = await createGenerator({
    preflights: [
      {
        getCSS: ({ generated }) => {
          generatedBodies = generated?.map((item) => item[2]) ?? [];
          return "";
        },
      },
    ],
    rules: [
      [
        /^slow$/,
        async () => {
          await slowReady;
          return { color: "red" };
        },
      ],
      [
        /^fast$/,
        () => {
          resumeSlow();
          return { color: "blue" };
        },
      ],
    ],
  });

  const result = await generator.generate(["slow", "fast"], { extendedInfo: true });

  expect([...result.matched.keys()]).toEqual(["slow", "fast"]);
  expect(generatedBodies).toEqual(["color:red;", "color:blue;"]);
});

test("token concurrency can be bounded without changing matched order", async () => {
  const generator = await createGenerator({
    rules: [
      ["first", { color: "red" }],
      ["second", { color: "green" }],
      ["third", { color: "blue" }],
    ],
  });
  const parseToken = generator.parseToken.bind(generator);
  const started: string[] = [];
  const releases = new Map<string, () => void>();
  let notifySecond!: () => void;
  let notifyThird!: () => void;
  const secondStarted = new Promise<void>((resolve) => {
    notifySecond = resolve;
  });
  const thirdStarted = new Promise<void>((resolve) => {
    notifyThird = resolve;
  });

  generator.parseToken = async (raw, alias) => {
    started.push(raw);
    if (started.length === 2) notifySecond();
    if (started.length === 3) notifyThird();
    await new Promise<void>((resolve) => releases.set(raw, resolve));
    return await parseToken(raw, alias);
  };

  const pending = generator.generate(["first", "second", "third"], {
    extendedInfo: true,
    preflights: false,
    tokenConcurrency: 2,
  });
  await secondStarted;
  const initialWave = [...started];

  releases.get("first")?.();
  if (initialWave.length === 2) await thirdStarted;
  releases.get("second")?.();
  releases.get("third")?.();

  const result = await pending;
  expect(initialWave).toEqual(["first", "second"]);
  expect([...result.matched.keys()]).toEqual(["first", "second", "third"]);
});

test("token concurrency rejects non-positive and fractional limits", async () => {
  let extractorCalls = 0;
  const generator = await createGenerator({
    extractors: [
      {
        name: "count-extractor",
        extract() {
          extractorCalls++;
        },
      },
    ],
  });

  await expect(generator.generate("source", { tokenConcurrency: 0 })).rejects.toThrow("tokenConcurrency must be a positive integer");
  await expect(generator.generate("source", { tokenConcurrency: 1.5 })).rejects.toThrow("tokenConcurrency must be a positive integer");
  await expect(generator.generate("source", { tokenConcurrency: Number.POSITIVE_INFINITY })).rejects.toThrow("tokenConcurrency must be a positive integer");
  expect(extractorCalls).toEqual(0);
});

test("bounded token concurrency stops scheduling after a parse failure", async () => {
  const generator = await createGenerator({
    rules: [
      ["failed", { color: "red" }],
      ["slow", { color: "green" }],
      ["after", { color: "blue" }],
    ],
  });
  const parseToken = generator.parseToken.bind(generator);
  const started: string[] = [];
  let releaseSlow!: () => void;
  const slow = new Promise<void>((resolve) => {
    releaseSlow = resolve;
  });

  generator.parseToken = async (raw, alias) => {
    started.push(raw);
    if (raw === "failed") throw new Error("parse failed");
    if (raw === "slow") await slow;
    return await parseToken(raw, alias);
  };

  await expect(generator.generate(["failed", "slow", "after"], { tokenConcurrency: 2 })).rejects.toThrow("parse failed");
  expect(started).toEqual(["failed", "slow"]);

  releaseSlow();
  await Bun.sleep(0);
  expect(started).toEqual(["failed", "slow"]);
});

test("scope placeholder detection is stable across repeated calls", () => {
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
  expect(hasScopePlaceholder(".parent $$ .child")).toEqual(true);
});

test("global blocklist regexes match every token independently", async () => {
  const generator = await createGenerator({ blocklist: [/^blocked:/g] });

  expect(generator.isBlocked("blocked:first")).toEqual(true);
  expect(generator.isBlocked("blocked:second")).toEqual(true);
  expect(generator.getBlocked("blocked:third")?.[0]).toEqual(/^blocked:/g);
});

test("zero sort and parent order values override earlier variant handlers", async () => {
  const generator = await createGenerator({
    rules: [["value", { color: "red" }]],
    variants: [
      (matcher) =>
        matcher.startsWith("first:")
          ? {
              matcher: matcher.slice("first:".length),
              order: 0,
              parent: ["@media first", 5],
              sort: 5,
            }
          : undefined,
      (matcher) =>
        matcher.startsWith("second:")
          ? {
              matcher: matcher.slice("second:".length),
              order: 1,
              parent: ["@media second", 0],
              sort: 0,
            }
          : undefined,
    ],
  });

  const parsed = await generator.parseToken("first:second:value");

  expect(parsed?.[0][4]?.sort).toEqual(0);
  expect(generator.parentOrders.get("@media second")).toEqual(0);
});

test("in-flight token parsing cannot restore results from an older config", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const oldRule: Rule = [
    /^state:value$/,
    async () => {
      markStarted();
      await paused;
      return { color: "red" };
    },
  ];
  const newRule: Rule = ["queued:state:value", { color: "blue" }];
  const generator = await createGenerator({
    rules: [oldRule],
    variants: [
      (matcher) =>
        matcher.startsWith("queued:")
          ? {
              matcher: matcher.slice("queued:".length),
              parent: ["@media old", 99],
            }
          : undefined,
    ],
  });

  const staleParse = generator.parseToken("queued:state:value");
  await started;
  await generator.setConfig({ rules: [newRule] });
  resume();
  await staleParse;

  const current = await generator.parseToken("queued:state:value");

  expect(current?.map((utility) => utility[2])).toEqual(["color:blue;"]);
  expect(generator.activatedRules.size).toEqual(1);
  expect(generator.activatedRules.values().next().value?.[0]).toEqual("queued:state:value");
  expect(generator.parentOrders.size).toEqual(0);
});

test("generated results retain the config used to create them", async () => {
  const firstRule: Rule = ["stable-a", { color: "red" }];
  const secondRule: Rule = ["stable-b", { color: "red" }];
  const generator = await createGenerator({ rules: [firstRule, secondRule] });
  const expected = (await generator.generate(["stable-a", "stable-b"], { preflights: false })).css;
  const delayed = await generator.generate(["stable-a", "stable-b"], { preflights: false });

  await generator.setConfig({
    mergeSelectors: false,
    rules: [firstRule, secondRule],
  });

  expect(delayed.css).toEqual(expected);
});

test("selector merging keeps the earliest rule position and excludes no-merge rules", async () => {
  const noMergeBody: CSSObjectInput = { color: "red", [symbols.noMerge]: true };
  const generator = await createGenerator({
    rules: [
      ["first", { color: "red" }],
      ["no-merge", noMergeBody],
      ["second", { color: "red" }],
      ["third", { color: "red" }],
    ],
  });

  const result = await generator.generate(["third", "no-merge", "first", "second"], { preflights: false });

  expect(result.css).toEqual("/* layer: utilities */\n.first,\n.second,\n.third{color:red;}\n.no-merge{color:red;}");
});

test("selector merging does not consume raw CSS with an identical body", async () => {
  const generator = await createGenerator({
    rules: [
      ["normal", { color: "red" }],
      [/^raw$/, () => "color:red;"],
    ],
  });

  const result = await generator.generate(["normal", "raw"], { preflights: false, minify: true });

  expect(result.css).toEqual(".normal{color:red;}color:red;");
});

test("generated results retain their resolved parent ordering", async () => {
  const rule: Rule = ["stable", { color: "red" }];
  const generator = await createGenerator({
    rules: [rule],
    variants: [
      (matcher) =>
        matcher.startsWith("first:")
          ? {
              matcher: matcher.slice("first:".length),
              parent: ["@media z", 0],
            }
          : undefined,
      (matcher) =>
        matcher.startsWith("second:")
          ? {
              matcher: matcher.slice("second:".length),
              parent: ["@media a", 1],
            }
          : undefined,
    ],
  });
  const expected = (await generator.generate(["first:stable", "second:stable"], { preflights: false })).css;
  const delayed = await generator.generate(["first:stable", "second:stable"], { preflights: false });

  await generator.setConfig({ rules: [rule] });

  expect(delayed.css).toEqual(expected);
});

test("parent blocks keep explicit, numeric media-width, and lexical ordering", async () => {
  const parents: Record<string, string | [string, number]> = {
    "max-wide": "@media (max-width: 1200px)",
    "max-narrow": "@media (max-width: 800px)",
    "min-rem": "@media (min-width: 100rem)",
    "min-px": "@media (min-width: 900px)",
    "supports-b": "@supports (display: b)",
    "supports-a": "@supports (display: a)",
    "ordered-last": ["@media (min-width: 1px)", 100],
  };
  const generator = await createGenerator({
    rules: [["stable", { color: "red" }]],
    variants: [
      (matcher) => {
        const separator = matcher.indexOf(":");
        const parent = parents[matcher.slice(0, separator)];
        return parent ? { matcher: matcher.slice(separator + 1), parent } : undefined;
      },
    ],
  });

  const result = await generator.generate(["supports-b:stable", "min-rem:stable", "max-narrow:stable", "ordered-last:stable", "min-px:stable", "max-wide:stable", "supports-a:stable"], {
    preflights: false,
    minify: true,
  });
  const css = result.css;

  expect(css.indexOf("@media (max-width: 1200px)") < css.indexOf("@media (max-width: 800px)")).toEqual(true);
  expect(css.indexOf("@media (min-width: 900px)") < css.indexOf("@media (min-width: 100rem)")).toEqual(true);
  expect(css.indexOf("@supports (display: a)") < css.indexOf("@supports (display: b)")).toEqual(true);
  expect(css.indexOf("@media (min-width: 100rem)") < css.indexOf("@media (min-width: 1px)")).toEqual(true);
});

test("generation retries when the config changes during an async phase", async () => {
  let markStarted!: () => void;
  let resume!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  const generator = await createGenerator({
    preflights: [
      {
        getCSS: async () => {
          markStarted();
          await paused;
          return "";
        },
      },
    ],
    rules: [["changing", { color: "red" }]],
  });

  const pending = generator.generate(["changing"]);
  await started;
  await generator.setConfig({ rules: [["changing", { color: "blue" }]] });
  resume();

  const result = await pending;

  expect(result.css.includes("color:blue;")).toEqual(true);
  expect(result.css.includes("color:red;")).toEqual(false);
});
