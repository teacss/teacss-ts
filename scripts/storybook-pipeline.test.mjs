import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import config from "../vite.config.ts";

const context = config.plugins
  .flat()
  .find((plugin) => plugin.name === "teacss:api")
  .api.getContext();

describe("Storybook Vite source pipeline", () => {
  it("emits shared form colors, palette typography and dynamic specimens", async () => {
    await context.ready;
    for (const name of ["packages-integrations/storybooks/src/tone.ts", "stories/concepts/colors/ColorsPalette.tsx", "stories/standard/animations/AnimationTheme.source.ts", "stories/standard/typography/typographyExampleSource.generated.ts"]) {
      const path = resolve(name);
      const source = readFileSync(path, "utf8");
      expect(context.filter(source, path)).toEqual(true);
      await context.extract(source, path);
    }
    const { css } = await context.generator.generate(context.tokens, { preflights: false });
    const neutralTextRules = css
      .split("}")
      .filter((rule) => rule.endsWith("{color:var(--color-neutral-900);"))
      .join("}");
    expect(neutralTextRules).toContain(".text-color\\:neutral-900\\@\\:\\:placeholder::placeholder");
    expect(neutralTextRules).toContain(".text-color\\:neutral-900\\@\\[\\&\\>\\:is\\(input\\,textarea\\)\\]\\@\\:\\:placeholder>:is(input,textarea)::placeholder");
    expect(css).toContain(".prose-2x{font-size:var(--font-size-2x);");
    expect(css).toContain(".label-1x-mono{");
    expect(css).toContain(".animation\\:bounce-alt{");
    expect(css).toContain(".letter-spacing\\:1x{letter-spacing:var(--letter-spacing-1x);}");
    expect(css).toContain(".word-spacing\\:8x{word-spacing:var(--word-spacing-8x);}");
  });

  it("emits finite-candidate theme dependencies from preview imports", async () => {
    await context.ready;
    const previewPath = resolve(".storybook/preview.tsx");
    const imports = new Bun.Transpiler({ loader: "tsx" }).scanImports(readFileSync(previewPath, "utf8"));
    for (const { path } of imports) {
      if (!path.startsWith(".") || path.endsWith(".css")) continue;
      const sourcePath = resolve(dirname(previewPath), `${path}.ts`);
      if (!sourcePath.includes("/stories/")) continue;
      const source = readFileSync(sourcePath, "utf8");
      expect(context.filter(source, sourcePath)).toEqual(true);
      await context.extract(source, sourcePath);
    }
    const { css } = await context.generator.generate(context.tokens, { minify: true });
    expect(css.match(/--spacing-9x:[^;]+/)?.[0]).toEqual("--spacing-9x:calc(var(--spacing) * 16)");
    expect(css).toContain("--spacing:0.25rem");
    expect(css).toContain("inset:calc(var(--spacing-9x) * -1)");
  });

  it("preserves the CSS entry's teaching and test exclusions", async () => {
    await context.ready;
    for (const name of ["packages-integrations/storybooks/src/tone.test.ts", "stories/concepts/syntax/syntax.examples.ts", "stories/standard/conditions/ConditionsReference.tsx", "stories/standard/_vocab/categories.ts", "stories/standard/scrolling/scrolling.stories.tsx"]) {
      expect(context.filter('<div class="p:4" />', resolve(name))).toEqual(false);
    }
    expect(context.filter('<div class="p:4" />', resolve("examples/react-vite/src/App.tsx"))).toEqual(false);
  });
});
