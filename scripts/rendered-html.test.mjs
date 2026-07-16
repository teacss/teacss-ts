import { describe, expect, it } from "bun:test";
import { decodeRenderedHtml } from "./rendered-html.mjs";

describe("decodeRenderedHtml", () => {
  it("decodes numeric and named entities emitted by server rendering", () => {
    expect(decodeRenderedHtml("&#x1F375; &#58; &quot;tea&quot; &apos;css&apos; &amp; &lt;code&gt;")).toEqual("🍵 : \"tea\" 'css' & <code>");
  });
});
