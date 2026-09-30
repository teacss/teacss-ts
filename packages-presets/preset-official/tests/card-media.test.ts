import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

async function declarations(input: string, property: string) {
  const { css, matched } = await generator.generate(input, { preflights: false });
  expect(matched.has(input)).toBe(true);
  const entries: string[] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      const scope = this.atrule?.prelude ? `@${this.atrule.name} ${generate(this.atrule.prelude)} ` : "";
      rule.block.children.forEach((declaration) => {
        if (declaration.type === "Declaration" && declaration.property === property) entries.push(`${scope}${generate(rule.prelude)}{${property}:${generate(declaration.value)}}`);
      });
    },
  });
  return entries;
}

describe("card media ownership", () => {
  it("sizes direct media and picture images without reaching overlay media", async () => {
    const media = ":where(.card-media)>:is(img,video,picture,svg),:where(.card-media)>picture>img";
    expect(await declarations("card-media", "width")).toEqual([`${media}{width:100%}`]);
    expect(await declarations("card-media", "height")).toEqual([`${media}{height:auto}`]);
    expect(await declarations("card-media", "object-fit")).toEqual([`${media}{object-fit:cover}`]);
  });

  it("fills only directly owned side-card images and their picture wrapper", async () => {
    const images = ":where(.card--side)>.card-media>:is(img,picture),:where(.card--side)>.card-media>picture>img";
    expect(await declarations("card--side", "width")).toEqual([`${images}{width:100%}`]);
    expect(await declarations("card--side", "height")).toEqual([`${images}{height:100%}`]);
  });

  it("keeps responsive and pseudo conditions on the owning card", async () => {
    expect(await declarations("card--side@md", "height")).toEqual(["@media (min-width:1024px) :where(.card--side\\@md)>.card-media>:is(img,picture),:where(.card--side\\@md)>.card-media>picture>img{height:100%}"]);
    expect(await declarations("card--side@hover", "height")).toEqual([":where(.card--side\\@hover:hover)>.card-media>:is(img,picture),:where(.card--side\\@hover:hover)>.card-media>picture>img{height:100%}"]);
  });
});
