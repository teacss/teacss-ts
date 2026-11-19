import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial, shortcuts } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

const TOKEN_STARTS = ['[class^="icon:"]', '[class*="\\20icon:"]', '[class*="\\9icon:"]', '[class*="\\aicon:"]', '[class*="\\cicon:"]', '[class*="\\dicon:"]'];

interface Entry {
  scope: string;
  selector: string;
  declarations: Map<string, string>;
}

async function rules(name: string) {
  const { css } = await generator.generate(name, { preflights: false });
  const entries: Entry[] = [];
  walk(parse(css, { positions: true }), {
    visit: "Rule",
    enter(rule) {
      const declarations = new Map<string, string>();
      rule.block.children.forEach((declaration) => {
        if (declaration.type === "Declaration") declarations.set(declaration.property, generate(declaration.value));
      });
      // Sliced from the source: css-tree decodes the escapes in attribute strings.
      const { start, end } = rule.prelude.loc ?? { start: { offset: 0 }, end: { offset: 0 } };
      entries.push({ scope: this.atrule?.prelude ? `@${this.atrule.name} ${generate(this.atrule.prelude)}` : "", selector: css.slice(start.offset, end.offset), declarations });
    },
  });
  return entries;
}

// An Icons glyph is an element with an `icon:` class token whose own rule sets
// `width` and `height` to `1em`, so a slot that lays out or sizes `svg` children
// takes those glyphs too and sizes them through `font-size`. `card-media` and
// the `article` family size media, not icons.
test("every svg slot also takes Icons glyphs, sized through font-size", async () => {
  let slots = 0;
  for (const [name] of shortcuts) {
    if (typeof name !== "string" || name === "card-media" || name.startsWith("article")) continue;
    const entries = await rules(name);
    for (const { scope, selector, declarations } of entries.filter((entry) => entry.selector.replaceAll(":has(>svg)", "").includes("svg"))) {
      slots++;
      const width = declarations.get("width");
      if (width === undefined) {
        for (const start of TOKEN_STARTS) expect({ name, selector, covered: selector.includes(start) }).toEqual({ name, selector, covered: true });
        continue;
      }
      const glyph = entries.find((entry) => entry.scope === scope && !entry.selector.includes("svg") && TOKEN_STARTS.every((start) => entry.selector.includes(start)) && entry.declarations.get("font-size") === width);
      expect({ name, selector, width, sized: glyph !== undefined }).toEqual({ name, selector, width, sized: true });
    }
  }
  expect(slots).toBeGreaterThanOrEqual(8);
});
