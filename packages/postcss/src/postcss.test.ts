import { presetStandard } from "@teacss/preset-standard";
import { expect, it } from "bun:test";
import postcss from "postcss";
import teacss from "./index";

// Inline config (object, not a file) so the test needs no on-disk teacss.config
// and no filesystem scanning — classes come from `content.inline`.
function run(css: string) {
  return postcss([
    teacss({
      configOrPath: { presets: [presetStandard()], content: { inline: ["bg:red-06"] } } as any,
    }),
  ]).process(css, { from: "input.css" });
}

it("injects generated utilities at the @teacss at-rule", async () => {
  const result = await run("a{color:red}\n@teacss;");

  expect(result.css).toContain("background-color"); // bg:red-06 from content.inline
  expect(result.css).not.toContain("@teacss");
  expect(result.css).toContain("color:red"); // original CSS preserved
});

it("expands @apply inside a rule", async () => {
  const result = await run(".btn{ @apply p:4 bg:red-06; }");

  expect(result.css).toContain("padding:");
  expect(result.css).toContain("background-color:");
  expect(result.css).not.toContain("@apply");
});
