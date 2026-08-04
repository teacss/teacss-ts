import { describe, expect, it } from "bun:test";
import { decodeRenderedHtml } from "./rendered-html.mjs";

describe("decodeRenderedHtml", () => {
  it("decodes numeric and named entities emitted by server rendering", () => {
    expect(decodeRenderedHtml("&#x1F375; &#58; &quot;tea&quot; &apos;css&apos; &amp; &lt;code&gt;")).toEqual("🍵 : \"tea\" 'css' & <code>");
  });

  it("decodes each entity exactly once, never re-reading decoded output", () => {
    expect(decodeRenderedHtml("&amp;lt;")).toEqual("&lt;");
    expect(decodeRenderedHtml("&amp;gt;")).toEqual("&gt;");
    expect(decodeRenderedHtml("&amp;amp;")).toEqual("&amp;");
    expect(decodeRenderedHtml("&amp;#x27;")).toEqual("&#x27;");
    expect(decodeRenderedHtml("&amp;#39;")).toEqual("&#39;");
    expect(decodeRenderedHtml("&amp;quot;")).toEqual("&quot;");
  });

  it("leaves unrecognized entity-like text untouched", () => {
    expect(decodeRenderedHtml("&unknown; &amp")).toEqual("&unknown; &amp");
  });
});
