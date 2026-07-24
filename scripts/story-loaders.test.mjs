import { describe, expect, it } from "bun:test";
import { htmlBeforeGeneratedTokenReference } from "./story-loaders.mjs";

describe("htmlBeforeGeneratedTokenReference", () => {
  it("keeps a story without a generated Token reference unchanged", () => {
    const html = '<section><article class="demo">example</article></section>';

    expect(htmlBeforeGeneratedTokenReference(html)).toEqual(html);
  });

  it("keeps demo markup and excludes the trailing generated Token reference", () => {
    const html = '<section><article class="demo">example</article><details data-collapsible-reference="" data-token-reference="collapsed"><span data-token="p:4">p:4</span></details></section>';

    expect(htmlBeforeGeneratedTokenReference(html)).toEqual('<section><article class="demo">example</article>');
  });
});
