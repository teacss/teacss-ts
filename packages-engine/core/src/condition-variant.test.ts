import { describe, expect, test } from "bun:test";
import type { ConditionResolver } from "./condition";
import { createConditionVariant } from "./condition-variant";
import { createGenerator, toEscapedSelector } from "./generator";
import type { Rule } from "./types";

/**
 * The `@` condition-axis bridge lives in core and carries no vocabulary. These
 * tests feed it a tiny hand-written resolver set (no preset) to prove the
 * mechanism — strip `@cond`, resolve to selector parts, wire into the generator —
 * works on its own.
 */

// A minimal vocabulary: `@hi` → `:hover` suffix, `@big` → a media parent.
const fakeResolvers: ConditionResolver[] = [(cond) => (cond.kind === "named" && cond.value === "hi" ? { suffix: ":hover" } : undefined), (cond) => (cond.kind === "named" && cond.value === "big" ? { parent: "@media (min-width: 60rem)" } : undefined)];

async function css(input: string, resolvers: ConditionResolver[] = fakeResolvers) {
  const gen = await createGenerator({
    variants: [createConditionVariant(resolvers)],
    rules: [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]],
  });
  return (await gen.generate(input, { preflights: false, minify: true })).css;
}

describe("createConditionVariant (core, vocabulary-free skeleton)", () => {
  test("retained old contexts cannot populate the active configuration's condition cache", async () => {
    const condition = createConditionVariant<{ bp: string }>([(cond, ctx) => (cond.value === "bp" ? { parent: `@media (min-width: ${(ctx.theme as { bp: string }).bp})` } : undefined)]);
    const rules: Rule<{ bp: string }>[] = [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]];
    const gen = await createGenerator({ theme: { bp: "10px" }, variants: [condition], rules });
    const context = gen.makeContext("outer", (await gen.matchVariants("outer"))[0]);
    await gen.setConfig({ theme: { bp: "20px" }, variants: [condition], rules });

    await gen.parseUtil("p:4@bp", context);
    const result = await gen.generate("p:4@bp", { preflights: false, minify: true });
    expect(result.css).toEqual("@media (min-width: 20px){.p\\:4\\@bp{padding:4px;}}");
  });

  test("retained old contexts cannot consume the active configuration's cached conditions", async () => {
    const condition = createConditionVariant<{ bp: string }>([(cond, ctx) => (cond.value === "bp" ? { parent: `@media (min-width: ${(ctx.theme as { bp: string }).bp})` } : undefined)]);
    const rules: Rule<{ bp: string }>[] = [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]];
    const gen = await createGenerator({ theme: { bp: "10px" }, variants: [condition], rules });
    const context = gen.makeContext("outer", (await gen.matchVariants("outer"))[0]);
    await gen.setConfig({ theme: { bp: "20px" }, variants: [condition], rules });
    await gen.generate("p:4@bp", { preflights: false });

    const parsed = await gen.parseUtil("p:4@bp", context);
    expect(gen.stringifyUtil(parsed?.[0], context)?.map((utility) => utility[3])).toEqual(["@media (min-width: 10px)"]);
  });

  test("unresolved old conditions cannot hide conditions enabled by a new configuration", async () => {
    const condition = createConditionVariant<{ enabled: boolean }>([(cond, ctx) => (cond.value === "ready" && (ctx.theme as { enabled: boolean }).enabled ? { suffix: ":hover" } : undefined)]);
    const rules: Rule<{ enabled: boolean }>[] = [["p:4", { padding: "4px" }]];
    const gen = await createGenerator({ theme: { enabled: false }, variants: [condition], rules });
    const context = gen.makeContext("outer", (await gen.matchVariants("outer"))[0]);
    await gen.setConfig({ theme: { enabled: true }, variants: [condition], rules });

    expect(await gen.parseUtil("p:4@ready", context)).toEqual(undefined);
    const result = await gen.generate("p:4@ready", { preflights: false, minify: true });
    expect(result.css).toEqual(".p\\:4\\@ready:hover{padding:4px;}");
  });
  test("suffix condition: p:4@hi → :hover appended to the subject", async () => {
    expect(await css("p:4@hi")).toBe(".p\\:4\\@hi:hover{padding:4px;}");
  });

  test("parent condition: p:4@big → wrapped in the at-rule", async () => {
    expect(await css("p:4@big")).toBe("@media (min-width: 60rem){.p\\:4\\@big{padding:4px;}}");
  });

  test("stacked conditions AND together: p:4@hi@big", async () => {
    expect(await css("p:4@hi@big")).toBe("@media (min-width: 60rem){.p\\:4\\@hi\\@big:hover{padding:4px;}}");
  });

  test("no @cond → variant does not claim the token", async () => {
    expect(await css("p:4")).toBe(".p\\:4{padding:4px;}");
  });

  test("unknown condition leaves the token unclaimed (no CSS)", async () => {
    expect(await css("p:4@nope")).toBe("");
  });

  test("structural conditions need no resolver: p:4@::after / @>li (core-owned kinds)", async () => {
    // Pass an empty vocabulary: self/pseudo-element/combinator are resolved by core itself.
    expect(await css("p:4@::after", [])).toBe(".p\\:4\\@\\:\\:after::after{padding:4px;}");
    expect(await css("p:4@>li", [])).toBe(".p\\:4\\@\\>li > li{padding:4px;}");
  });

  test("target comments survive extraction, condition resolution, and generation", async () => {
    const functional = "p:4@>li:is(/*)*/.active)";
    const attribute = "p:4@>input[type=/*]*/text]";
    expect(await css(functional, [])).toEqual(`${toEscapedSelector(functional)} > li:is(/*)*/.active){padding:4px;}`);
    expect(await css(attribute, [])).toEqual(`${toEscapedSelector(attribute)} > input[type=/*]*/text]{padding:4px;}`);
  });

  test("structural conditions that cannot be negated leave the token unmatched", async () => {
    expect(await css("p:4@!::after", [])).toEqual("");
    expect(await css("p:4@!>li", [])).toEqual("");
    expect(await css("p:4@!.item::before", [])).toEqual("");
  });

  test("structural conditions cannot escape into a selector list or CSS rule", async () => {
    expect(await css("p:4@.item,body", [])).toEqual("");
    expect(await css("p:4@>li,body", [])).toEqual("");
    expect(await css("p:4@::before,body", [])).toEqual("");
  });

  test("shortcut composition leaves a member unmatched when pseudo-elements add up to more than one", async () => {
    const gen = await createGenerator({
      variants: [createConditionVariant([])],
      shortcuts: { decorated: "p:4@>span::before", sd: "p:1 p:4@::before" },
      rules: [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]],
    });

    expect((await gen.generate("decorated@::after", { preflights: false, minify: true })).css).toEqual("");
    expect((await gen.generate("sd@::part(tab)", { preflights: false, minify: true })).css).toEqual(".sd\\@\\:\\:part\\(tab\\)::part(tab){padding:1px;}");
  });

  test("shortcut composition recognizes legacy target pseudo-elements", async () => {
    const gen = await createGenerator({
      variants: [createConditionVariant([])],
      shortcuts: { decorated: "p:4@>span:before" },
      rules: [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]],
    });

    expect((await gen.generate("decorated@::after", { preflights: false, minify: true })).css).toEqual("");
  });

  test("shortcut composition keeps a validated pseudo-element chain as one contribution", async () => {
    const chainResolvers: ConditionResolver[] = [(condition) => (condition.kind === "named" && condition.value === "chain" ? { suffix: "::slotted(*)::before" } : undefined), (condition) => (condition.kind === "named" && condition.value === "hi" ? { suffix: ":hover" } : undefined)];
    const gen = await createGenerator({
      variants: [createConditionVariant(chainResolvers)],
      shortcuts: { decorated: "p:4@chain" },
      rules: [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]],
    });

    expect((await gen.generate("decorated@hi", { preflights: false, minify: true })).css).toEqual(".decorated\\@hi:hover::slotted(*)::before{padding:4px;}");
  });

  test("shortcut composition joins a functional pseudo-element chain across handlers", async () => {
    const gen = await createGenerator({
      variants: [createConditionVariant([])],
      shortcuts: { decorated: "p:4@::part(tab)" },
      rules: [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]],
    });

    expect((await gen.generate("decorated@::before", { preflights: false, minify: true })).css).toEqual(".decorated\\@\\:\\:before::part(tab)::before{padding:4px;}");
  });

  test("reuses the resolved descriptor for the same condition stack across base tokens", async () => {
    let calls = 0;
    const resolvers: ConditionResolver[] = [
      (cond) => {
        calls++;
        return cond.kind === "named" && cond.value === "hi" ? { suffix: ":hover" } : undefined;
      },
    ];
    expect(await css("p:4@hi p:8@hi", resolvers)).toBe(".p\\:4\\@hi:hover{padding:4px;}.p\\:8\\@hi:hover{padding:8px;}");
    expect(calls).toBe(1);
  });

  test("descriptor cache distinguishes condition stacks containing NUL", async () => {
    const resolvers: ConditionResolver[] = [
      (condition) => {
        if (condition.kind !== "named") return undefined;
        if (condition.value === "left\0right") return { suffix: ".joined-left" };
        if (condition.value === "tail") return { suffix: ".joined-tail" };
        if (condition.value === "left") return { suffix: ".split-left" };
        if (condition.value === "right\0tail") return { suffix: ".split-tail" };
        return undefined;
      },
    ];
    const gen = await createGenerator({
      variants: [createConditionVariant(resolvers)],
      rules: [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]],
    });

    const joined = (await gen.generate(["p:4@left\0right@tail"], { preflights: false, minify: true })).css;
    const split = (await gen.generate(["p:4@left@right\0tail"], { preflights: false, minify: true })).css;

    expect(joined.includes(".joined-left.joined-tail{padding:4px;}")).toEqual(true);
    expect(split.includes(".split-left.split-tail{padding:4px;}")).toEqual(true);
  });

  test("does not reuse a theme-driven descriptor after setConfig", async () => {
    const variant = createConditionVariant<{ bp: string }>([
      (cond, ctx) => {
        if (cond.kind !== "named" || cond.value !== "bp") return undefined;
        return { parent: `@media (min-width: ${(ctx.theme as { bp: string }).bp})` };
      },
    ]);
    const rules: Rule<{ bp: string }>[] = [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]];
    const gen = await createGenerator<{ bp: string }>({
      theme: { bp: "10px" },
      variants: [variant],
      rules: [...rules],
    });

    expect((await gen.generate("p:4@bp", { preflights: false, minify: true })).css).toBe("@media (min-width: 10px){.p\\:4\\@bp{padding:4px;}}");

    await gen.setConfig({
      theme: { bp: "20px" },
      variants: [variant],
      rules: [...rules],
    });

    expect((await gen.generate("p:4@bp", { preflights: false, minify: true })).css).toBe("@media (min-width: 20px){.p\\:4\\@bp{padding:4px;}}");
  });

  test("does not reuse a descriptor when setConfig retains the same extended theme object", async () => {
    const theme = { bp: "10px" };
    const variant = createConditionVariant<typeof theme>([
      (cond, ctx) => {
        if (cond.kind !== "named" || cond.value !== "bp") return undefined;
        return { parent: `@media (min-width: ${(ctx.theme as typeof theme).bp})` };
      },
    ]);
    const rules: Rule<typeof theme>[] = [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]];
    const config = () => ({
      theme,
      extendTheme: () => theme,
      variants: [variant],
      rules: [...rules],
    });
    const gen = await createGenerator(config());

    expect((await gen.generate("p:4@bp", { preflights: false, minify: true })).css).toBe("@media (min-width: 10px){.p\\:4\\@bp{padding:4px;}}");

    theme.bp = "20px";
    await gen.setConfig(config());

    expect((await gen.generate("p:4@bp", { preflights: false, minify: true })).css).toBe("@media (min-width: 20px){.p\\:4\\@bp{padding:4px;}}");
  });

  test("an old async variant cannot poison the condition cache for a newer config", async () => {
    let releaseOldMatch!: () => void;
    let reportOldMatchStarted!: () => void;
    const oldMatchStarted = new Promise<void>((resolve) => {
      reportOldMatchStarted = resolve;
    });
    const oldMatchBlocked = new Promise<void>((resolve) => {
      releaseOldMatch = resolve;
    });
    let blockNextMatch = true;
    const blocker = {
      name: "async-blocker",
      async match(matcher: string) {
        if (!blockNextMatch || !matcher.endsWith("@bp")) return undefined;
        blockNextMatch = false;
        reportOldMatchStarted();
        await oldMatchBlocked;
        return undefined;
      },
    };
    const condition = createConditionVariant<{ bp: string }>([
      (cond, ctx) => {
        if (cond.kind !== "named" || cond.value !== "bp") return;
        return { parent: `@media (min-width: ${(ctx.theme as { bp: string }).bp})` };
      },
    ]);
    const rules: Rule<{ bp: string }>[] = [[/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })]];
    const config = (bp: string) => ({
      theme: { bp },
      variants: [blocker, condition],
      rules: [...rules],
    });
    const gen = await createGenerator(config("10px"));

    const pending = gen.generate("p:4@bp", { preflights: false, minify: true });
    await oldMatchStarted;
    await gen.setConfig(config("20px"));
    releaseOldMatch();

    expect((await pending).css).toBe("@media (min-width: 20px){.p\\:4\\@bp{padding:4px;}}");
    expect((await gen.generate("p:4@bp", { preflights: false, minify: true })).css).toBe("@media (min-width: 20px){.p\\:4\\@bp{padding:4px;}}");
  });
});
