import { expect, test } from "bun:test";
import { createGenerator, hasScopePlaceholder } from "./generator";
import type { Rule } from "./types";

test("reports cached equivalent tokens without exposing parse cache tuples", async () => {
  const generator = await createGenerator({
    rules: [
      ["alias-a", { color: "red" }],
      ["alias-b", { color: "red" }],
      ["other", { color: "blue" }],
    ],
  });

  await generator.generate(["alias-a", "alias-b", "other"], { preflights: false });
  await generator.parseToken("alias-a", "-");

  expect(generator.getCachedEquivalentTokens("alias-a").sort()).toEqual(["alias-a", "alias-b"]);
  expect(generator.getCachedEquivalentTokens("other")).toEqual(["other"]);
  expect(generator.getCachedEquivalentTokens("missing")).toEqual(["missing"]);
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
