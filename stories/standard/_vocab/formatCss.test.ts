import { describe, expect, it } from "bun:test";
import { formatCss } from "./formatCss";

describe("formatCss", () => {
  it("omits a leading comment before the first declaration property", () => {
    expect(formatCss("color:red", "/* lead */color:red;")).toEqual(".color\\:red {\n  color: red;\n}");
  });

  it("omits a comment between declaration properties", () => {
    expect(formatCss("surface:demo", "color:red;/* gap: x */background:blue;")).toEqual(".surface\\:demo {\n  color: red;\n  background: blue;\n}");
  });

  it("keeps semicolons inside data URLs within their declaration value", () => {
    expect(formatCss("bg-image:asset", 'background-image:url("data:image/svg+xml;base64,abc");color:red;')).toEqual('.bg-image\\:asset {\n  background-image: url("data:image/svg+xml;base64,abc");\n  color: red;\n}');
  });

  it("keeps escaped semicolons within their declaration value", () => {
    expect(formatCss("content:escaped", String.raw`content:foo\;bar;color:red;`)).toEqual(".content\\:escaped {\n  content: foo\\;bar;\n  color: red;\n}");
  });

  it("keeps semicolons inside comments within their declaration value", () => {
    expect(formatCss("content:comment", "content:foo/*;*/bar;color:red;")).toEqual(".content\\:comment {\n  content: foo/*;*/bar;\n  color: red;\n}");
  });

  it("keeps semicolons inside nested CSS simple blocks within their declaration value", () => {
    expect(formatCss("custom:block", "--payload:{content:foo;items:[one;two]};display:block;")).toEqual(".custom\\:block {\n  --payload: {content:foo;items:[one;two]};\n  display: block;\n}");
  });

  it("omits comments while locating the property delimiter", () => {
    expect(formatCss("color:annotated", "color/* annotation:x */:red;")).toEqual(".color\\:annotated {\n  color: red;\n}");
  });

  it("keeps escaped colons in declaration properties", () => {
    expect(formatCss("custom:escaped", String.raw`--foo\:bar:red;`)).toEqual(".custom\\:escaped {\n  --foo\\:bar: red;\n}");
  });
});
