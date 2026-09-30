import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("native select moves its downward indicator to inline-end without reversing its two halves", async () => {
  const { css } = await generator.generate("select", { preflights: false });
  const positions: Record<string, string> = {};

  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      rule.block.children.forEach((declaration) => {
        if (declaration.type === "Declaration" && declaration.property === "background-position") positions[generate(rule.prelude)] = generate(declaration.value);
      });
    },
  });

  expect(positions).toEqual({
    ".select": "calc(100% - 1.125rem) 50%,calc(100% - 0.875rem) 50%",
    ".select:where(:dir(rtl))": "0.875rem 50%,1.125rem 50%",
  });
});
