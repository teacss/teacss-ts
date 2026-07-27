import { describe, expect, test } from "bun:test";
import type { ConditionResolver } from "./condition";
import { createConditionVariant } from "./condition-variant";
import { createGenerator } from "./generator";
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

  test("structural conditions that cannot be negated leave the token unmatched", async () => {
    expect(await css("p:4@!::after", [])).toEqual("");
    expect(await css("p:4@!>li", [])).toEqual("");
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
});
